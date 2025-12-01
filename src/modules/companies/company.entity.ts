import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { User } from '../users/user.entity';
import { OrgUnit } from './orgunit.entity';
import { Certificate } from '../certificates/certificate.entity';

export enum CompanyStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
}

@Entity('companies')
export class Company {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 255 })
  name: string;

  @Column({ length: 100 })
  country: string;

  @Column({ name: 'state_province', length: 100, nullable: true })
  stateProvince: string | null;

  @Column({
    type: 'enum',
    enum: CompanyStatus,
    default: CompanyStatus.ACTIVE,
  })
  status: CompanyStatus;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  // Relations
  @OneToMany(() => User, (user) => user.primaryCompany)
  users: User[];

  @OneToMany(() => OrgUnit, (orgUnit) => orgUnit.company)
  orgUnits: OrgUnit[];

  @OneToMany(() => Certificate, (certificate) => certificate.company)
  certificates: Certificate[];
}

