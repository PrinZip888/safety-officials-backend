import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CertificatesController } from './certificates.controller';
import { CertificatesService } from './certificates.service';
import { Certificate } from './certificate.entity';
import { User } from '../users/user.entity';
import { Company } from '../companies/company.entity';
import { TrainingProgram } from '../training/training-program.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Certificate, User, Company, TrainingProgram]),
  ],
  controllers: [CertificatesController],
  providers: [CertificatesService],
  exports: [CertificatesService],
})
export class CertificatesModule {}

