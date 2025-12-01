import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { User } from './user.entity';
import { UserOrgUnit } from './user-orgunit.entity';
import { UserRole } from './user-role.entity';
import { Company } from '../companies/company.entity';
import { OrgUnit } from '../companies/orgunit.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, UserOrgUnit, UserRole, Company, OrgUnit]),
  ],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}

