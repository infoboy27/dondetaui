import { BadRequestException, Body, ConflictException, Controller, Get, Logger, Post, UseGuards } from '@nestjs/common'
import { AdminGuard } from '../admin/admin.guard'
import { APP_LAUNCH_CAMPAIGN, appLaunchEmail } from './app-launch-email'
import { AnnouncementsRepository } from './announcements.repository'
import { EmailProvider } from './email.provider'

// Resend allows 2 requests per second by default; stay under it.
const SEND_GAP_MS = 600
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

interface Run { total: number; sent: number; failed: number; startedAt: string; finishedAt: string | null }

// /admin/correos: the "DóndeTa ya está en tu celular" announcement. Goes to
// accounts that don't have the app yet and never got it before, so it can be
// pressed again later and only reaches new sign-ups. Sends in the background
// (one every SEND_GAP_MS) and reports progress through GET.
@Controller('admin/announcements/app-launch')
@UseGuards(AdminGuard)
export class AnnouncementsController {
  private readonly logger = new Logger('Announcements')
  private run: Run | null = null

  constructor(
    private readonly repo: AnnouncementsRepository,
    private readonly email: EmailProvider,
  ) {}

  @Get()
  async status() {
    return { ...(await this.repo.counts(APP_LAUNCH_CAMPAIGN)), run: this.run }
  }

  @Get('preview')
  preview() {
    const { subject, html } = appLaunchEmail(null)
    return { subject, html }
  }

  @Post('test')
  async test(@Body() raw: { to?: unknown }) {
    const to = typeof raw?.to === 'string' ? raw.to.trim() : ''
    if (!EMAIL_RE.test(to)) throw new BadRequestException('Escribe un correo válido')
    const content = appLaunchEmail(null)
    await this.email.send(to, content.subject, content.text, content.html)
    return { sentTo: to }
  }

  @Post('send')
  async send() {
    if (this.run && !this.run.finishedAt) throw new ConflictException('Ya se está enviando')
    const recipients = await this.repo.pending(APP_LAUNCH_CAMPAIGN)
    if (!recipients.length) throw new BadRequestException('No hay nadie pendiente por recibirlo')
    const run: Run = { total: recipients.length, sent: 0, failed: 0, startedAt: new Date().toISOString(), finishedAt: null }
    this.run = run
    void (async () => {
      for (const user of recipients) {
        try {
          const content = appLaunchEmail(user.name)
          await this.email.send(user.email, content.subject, content.text, content.html)
          await this.repo.markSent(user.id, APP_LAUNCH_CAMPAIGN)
          run.sent++
        } catch (error) {
          run.failed++
          this.logger.warn(`app launch email failed for user ${user.id}: ${String(error)}`)
        }
        await new Promise(resolve => setTimeout(resolve, SEND_GAP_MS))
      }
      run.finishedAt = new Date().toISOString()
      this.logger.log(`app launch email: ${run.sent} sent, ${run.failed} failed`)
    })()
    return run
  }
}
