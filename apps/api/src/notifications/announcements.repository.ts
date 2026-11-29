import { Inject, Injectable } from '@nestjs/common'
import type { Pool } from 'pg'
import { DATABASE_POOL } from '../database/database.module'

export interface AnnouncementRecipient { id: string; email: string; name: string | null }
export interface AnnouncementCounts { accounts: number; withApp: number; sent: number; pending: number }

// Test accounts never get announcements.
const REAL_USER = `u.email not ilike '%@example.com'`
// Someone with an active push token already has the app installed.
const HAS_APP = `exists (select 1 from push_tokens p where p.user_id = u.id and p.disabled_at is null)`
const SENT = `exists (select 1 from email_announcements_sent s where s.user_id = u.id and s.campaign = $1)`

@Injectable()
export class AnnouncementsRepository {
  constructor(@Inject(DATABASE_POOL) private readonly pool: Pool) {}

  async counts(campaign: string): Promise<AnnouncementCounts> {
    const { rows } = await this.pool.query<{ accounts: string; with_app: string; sent: string; pending: string }>(
      `select count(*) accounts,
        count(*) filter (where ${HAS_APP}) with_app,
        count(*) filter (where ${SENT}) sent,
        count(*) filter (where not ${HAS_APP} and not ${SENT}) pending
      from users u where ${REAL_USER}`,
      [campaign],
    )
    const r = rows[0]!
    return { accounts: Number(r.accounts), withApp: Number(r.with_app), sent: Number(r.sent), pending: Number(r.pending) }
  }

  async pending(campaign: string): Promise<AnnouncementRecipient[]> {
    const { rows } = await this.pool.query<AnnouncementRecipient>(
      `select u.id::text, u.email, u.name from users u
      where ${REAL_USER} and not ${HAS_APP} and not ${SENT}
      order by u.created_at`,
      [campaign],
    )
    return rows
  }

  async markSent(userId: string, campaign: string): Promise<void> {
    await this.pool.query(
      'insert into email_announcements_sent (user_id, campaign) values ($1, $2) on conflict do nothing',
      [userId, campaign],
    )
  }
}
