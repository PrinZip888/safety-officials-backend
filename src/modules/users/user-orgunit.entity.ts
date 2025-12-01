import {
  Entity,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from './user.entity';
import { OrgUnit } from '../companies/orgunit.entity';

@Entity('user_org_units')
export class UserOrgUnit {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, (user) => user.userOrgUnits)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => OrgUnit, (orgUnit) => orgUnit.userOrgUnits)
  @JoinColumn({ name: 'org_unit_id' })
  orgUnit: OrgUnit;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}

