import { Module } from '@nestjs/common'
import { AdminGuard, AdminIdentityGuard } from '../admin/admin.guard'
import { AuthModule } from '../auth/auth.module'
import { EmailProvider } from './email.provider'
import { SmsProvider } from './sms.provider'
import { PushProvider } from './push.provider'
import { NotificationsService } from './notifications.service'
import { AnnouncementsController } from './announcements.controller'
import { AnnouncementsRepository } from './announcements.repository'
import { PromoPushController } from './promo-push.controller'
import { PushBroadcastController } from './push-broadcast.controller'
import { PushTokensController } from './push-tokens.controller'
import { PushTokensRepository } from './push-tokens.repository'
import { NotificationPrefsController } from './notification-prefs.controller'
import { NotificationPrefsRepository } from './notification-prefs.repository'

@Module({
  imports: [AuthModule],
  controllers: [PushTokensController, PushBroadcastController, PromoPushController, AnnouncementsController, NotificationPrefsController],
  providers: [EmailProvider, SmsProvider, PushProvider, NotificationsService, PushTokensRepository, AnnouncementsRepository, NotificationPrefsRepository, AdminGuard, AdminIdentityGuard],
  exports: [NotificationsService],
})
export class NotificationsModule {}
