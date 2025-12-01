import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { Company } from '../companies/company.entity';
import { UserOrgUnit } from './user-orgunit.entity';
import { UserRole } from './user-role.entity';
import { Certificate } from '../certificates/certificate.entity';

export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  ARCHIVED = 'archived',
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', name: 'global_worker_id' })
  globalWorkerId: string;

  @ManyToOne(() => Company, (company) => company.users)
  @JoinColumn({ name: 'primary_company_id' })
  primaryCompany: Company;

  @Column({ name: 'first_name', length: 255 })
  firstName: string;

  @Column({ name: 'last_name', length: 255 })
  lastName: string;

  @Column({ length: 255, nullable: true, unique: true })
  email: string | null;

  @Column({ length: 50, nullable: true })
  phone: string | null;

  @Column({
    type: 'enum',
    enum: UserStatus,
    default: UserStatus.ACTIVE,
  })
  status: UserStatus;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  // Relations
  @OneToMany(() => UserOrgUnit, (userOrgUnit) => userOrgUnit.user)
  userOrgUnits: UserOrgUnit[];

  @OneToMany(() => UserRole, (userRole) => userRole.user)
  userRoles: UserRole[];

  @OneToMany(() => Certificate, (certificate) => certificate.user)
  certificates: Certificate[];
}

