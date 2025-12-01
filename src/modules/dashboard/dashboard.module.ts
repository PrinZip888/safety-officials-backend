import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { Company } from '../companies/company.entity';
import { User } from '../users/user.entity';
import { Certificate } from '../certificates/certificate.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Company, User, Certificate])],
  controllers: [DashboardController],
  providers: [DashboardService],
  exports: [DashboardService],
})
export class DashboardModule {}

