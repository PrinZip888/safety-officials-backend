import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ComplianceShareController } from './compliance-share.controller';
import { ComplianceShareService } from './compliance-share.service';
import { UsersModule } from '../users/users.module';
import { CompaniesModule } from '../companies/companies.module';
import { CertificatesModule } from '../certificates/certificates.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { Company } from '../companies/company.entity';
import { User } from '../users/user.entity';
import { Certificate } from '../certificates/certificate.entity';
import { NotificationLog } from '../notifications/notification-log.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Company, User, Certificate, NotificationLog]),
    UsersModule,
    CompaniesModule,
    CertificatesModule,
    NotificationsModule,
  ],
  controllers: [ComplianceShareController],
  providers: [ComplianceShareService],
  exports: [ComplianceShareService],
})
export class ComplianceShareModule {}
