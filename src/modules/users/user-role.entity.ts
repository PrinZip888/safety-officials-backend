import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from './user.entity';
import { Company } from '../companies/company.entity';
import { OrgUnit } from '../companies/orgunit.entity';

export enum RoleType {
  COMPANY_ADMIN = 'company_admin',
  ORGUNIT_MANAGER = 'orgunit_manager',
  WORKER = 'worker',
  INTERNAL_ADMIN = 'internal_admin',
}

@Entity('user_roles')
export class UserRole {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, (user) => user.userRoles)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => Company)
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @ManyToOne(() => OrgUnit, { nullable: true })
  @JoinColumn({ name: 'org_unit_id' })
  orgUnit: OrgUnit | null;

  @Column({
    type: 'enum',
    enum: RoleType,
  })
  role: RoleType;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}

