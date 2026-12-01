import { BadRequestException, Body, Controller, Get, HttpCode, Logger, NotFoundException, Param, Patch, Post, UseGuards } from '@nestjs/common'
import { Throttle } from '@nestjs/throttler'
import { AdminGuard, adminEmails } from '../admin/admin.guard'
import { sendDiscordAlert, signupsWebhook } from '../common/discord-webhook'
import { EmailProvider } from '../notifications/email.provider'
import { leadDiscordMessage, leadOwnerEmail, normalizeLead } from './store-lead'
import { CreateStoreLeadDto, UpdateStoreLeadDto } from './store-leads.types'
import { StoreLeadsRepository } from './store-leads.repository'

// Store alerts go to DISCORD_WEBHOOK_LEADS, or the sign-ups channel if unset.
const leadsWebhook = () => process.env.DISCORD_WEBHOOK_LEADS?.trim() || signupsWebhook()

// Public form on /para-tiendas: "Pide tu informe de muestra".
@Controller('store-leads')
export class StoreLeadsController {
  private readonly logger = new Logger(StoreLeadsController.name)

  constructor(
    private readonly leads: StoreLeadsRepository,
    private readonly email: EmailProvider,
  ) {}

  @Post()
  @HttpCode(201)
  @Throttle({ default: { limit: 3, ttl: 10 * 60_000 } })
  async create(@Body() body: CreateStoreLeadDto) {
    // Bots that fill the hidden field get the same answer, but nothing is saved.
    if (body.company?.trim()) return { received: true }
    const lead = normalizeLead(body)
    if (lead.storeName.length < 2 || lead.contactName.length < 2) throw new BadRequestException('Escribe el nombre de la tienda y tu nombre.')
    await this.leads.create(lead)
    sendDiscordAlert(leadsWebhook(), leadDiscordMessage(lead))
    const { subject, text } = leadOwnerEmail(lead)
    for (const to of adminEmails()) {
      // The request is already saved: a mail failure must not fail the form.
      this.email.send(to, subject, text).catch(error => this.logger.error(`lead email failed: ${String(error)}`))
    }
    return { received: true }
  }
}

// /admin/solicitudes
@Controller('admin/store-leads')
@UseGuards(AdminGuard)
export class AdminStoreLeadsController {
  constructor(private readonly leads: StoreLeadsRepository) {}

  @Get()
  async list() {
    return { leads: await this.leads.list() }
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() body: UpdateStoreLeadDto) {
    if (!/^[0-9a-f-]{36}$/i.test(id)) throw new BadRequestException('Invalid id')
    const lead = await this.leads.setStatus(id, body.status)
    if (!lead) throw new NotFoundException('Lead not found')
    return lead
  }
}
