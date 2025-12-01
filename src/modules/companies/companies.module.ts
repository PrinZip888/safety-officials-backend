import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Company } from './company.entity';
import { OrgUnit } from './orgunit.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Company, OrgUnit])],
  providers: [],
  exports: [TypeOrmModule],
})
export class CompaniesModule {}

