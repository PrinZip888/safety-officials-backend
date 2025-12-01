import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WooCommerceWebhookController } from './woocommerce-webhook.controller';
import { WooCommerceWebhookService } from './woocommerce-webhook.service';
import { Company } from '../companies/company.entity';
import { User } from '../users/user.entity';
import { UserRole } from '../users/user-role.entity';
import { AuditLog } from '../audit/audit-log.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Company, User, UserRole, AuditLog])],
  controllers: [WooCommerceWebhookController],
  providers: [WooCommerceWebhookService],
  exports: [WooCommerceWebhookService],
})
export class WebhooksModule {}

