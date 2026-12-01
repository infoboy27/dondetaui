import { Inject, Injectable } from '@nestjs/common'
import type { Pool } from 'pg'
import { DATABASE_POOL } from '../database/database.module'
import type { LeadStatus, StoreLeadInput } from './store-lead'

export interface StoreLeadRow {
  id: string
  storeName: string
  contactName: string
  email: string
  whatsapp: string | null
  website: string | null
  message: string | null
  status: LeadStatus
  createdAt: string
  updatedAt: string
}

const COLUMNS = `id, store_name as "storeName", contact_name as "contactName", email, whatsapp, website, message,
  status, created_at as "createdAt", updated_at as "updatedAt"`

@Injectable()
export class StoreLeadsRepository {
  constructor(@Inject(DATABASE_POOL) private readonly pool: Pool) {}

  async create(lead: StoreLeadInput): Promise<void> {
    await this.pool.query(
      `insert into store_leads (store_name, contact_name, email, whatsapp, website, message)
      values ($1, $2, $3, $4, $5, $6)`,
      [lead.storeName, lead.contactName, lead.email, lead.whatsapp ?? null, lead.website ?? null, lead.message ?? null],
    )
  }

  async list(): Promise<StoreLeadRow[]> {
    const result = await this.pool.query<StoreLeadRow>(`select ${COLUMNS} from store_leads order by created_at desc limit 500`)
    return result.rows
  }

  async setStatus(id: string, status: LeadStatus): Promise<StoreLeadRow | null> {
    const result = await this.pool.query<StoreLeadRow>(
      `update store_leads set status = $2, updated_at = now() where id = $1 returning ${COLUMNS}`,
      [id, status],
    )
    return result.rows[0] ?? null
  }
}
