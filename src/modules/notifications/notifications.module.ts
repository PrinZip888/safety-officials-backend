import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EmailService } from './email.service';
import { NotificationLog } from './notification-log.entity';

@Module({
  imports: [TypeOrmModule.forFeature([NotificationLog])],
  providers: [EmailService],
  exports: [EmailService],
})
export class NotificationsModule {}

