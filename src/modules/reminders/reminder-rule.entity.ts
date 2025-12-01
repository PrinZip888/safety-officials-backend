import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Company } from '../companies/company.entity';
import { TrainingProgram } from '../training/training-program.entity';

@Entity('reminder_rules')
export class ReminderRule {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Company, { nullable: true })
  @JoinColumn({ name: 'company_id' })
  company: Company | null;

  @ManyToOne(() => TrainingProgram, { nullable: true })
  @JoinColumn({ name: 'training_program_id' })
  trainingProgram: TrainingProgram | null;

  @Column({ name: 'offset_days_before_expiry', type: 'integer' })
  offsetDaysBeforeExpiry: number;

  @Column({ type: 'simple-json', default: '["email"]' })
  channels: string[];

  @Column({ default: true })
  active: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}

