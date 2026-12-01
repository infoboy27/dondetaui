import { Module } from '@nestjs/common'
import { AdminGuard, AdminIdentityGuard } from '../admin/admin.guard'
import { AuthModule } from '../auth/auth.module'
import { EmailProvider } from '../notifications/email.provider'
import { AdminStoreLeadsController, StoreLeadsController } from './store-leads.controller'
import { StoreLeadsRepository } from './store-leads.repository'

@Module({
  imports: [AuthModule],
  controllers: [StoreLeadsController, AdminStoreLeadsController],
  providers: [StoreLeadsRepository, EmailProvider, AdminGuard, AdminIdentityGuard],
})
export class StoreLeadsModule {}
