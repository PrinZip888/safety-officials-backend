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
import { Company } from './company.entity';
import { UserOrgUnit } from '../users/user-orgunit.entity';

export enum OrgUnitType {
  STATE = 'state',
  PROJECT = 'project',
  TEAM = 'team',
}

@Entity('org_units')
export class OrgUnit {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Company, (company) => company.orgUnits)
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @ManyToOne(() => OrgUnit, (orgUnit) => orgUnit.children, { nullable: true })
  @JoinColumn({ name: 'parent_id' })
  parent: OrgUnit | null;

  @Column({
    type: 'enum',
    enum: OrgUnitType,
  })
  type: OrgUnitType;

  @Column({ length: 255 })
  name: string;

  @Column({ default: true })
  active: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  // Relations
  @OneToMany(() => OrgUnit, (orgUnit) => orgUnit.parent)
  children: OrgUnit[];

  @OneToMany(() => UserOrgUnit, (userOrgUnit) => userOrgUnit.orgUnit)
  userOrgUnits: UserOrgUnit[];
}

