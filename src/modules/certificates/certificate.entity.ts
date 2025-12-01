import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../users/user.entity';
import { Company } from '../companies/company.entity';
import { TrainingProgram } from '../training/training-program.entity';

export enum CertificateSource {
  INTERNAL = 'internal',
  EXTERNAL_UPLOAD = 'external_upload',
}

export enum CertificateStatus {
  VALID = 'valid',
  EXPIRED = 'expired',
  REVOKED = 'revoked',
  ARCHIVED = 'archived',
}

@Entity('certificates')
export class Certificate {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, (user) => user.certificates)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => Company, (company) => company.certificates)
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @ManyToOne(() => TrainingProgram, (trainingProgram) => trainingProgram.certificates, {
    nullable: true,
  })
  @JoinColumn({ name: 'training_program_id' })
  trainingProgram: TrainingProgram | null;

  @Column({ name: 'custom_name', length: 255, nullable: true })
  customName: string | null;

  @Column({
    type: 'enum',
    enum: CertificateSource,
  })
  source: CertificateSource;

  @Column({ name: 'issuer_name', length: 255, nullable: true })
  issuerName: string | null;

  @Column({ name: 'issued_at', type: 'date' })
  issuedAt: Date;

  @Column({ name: 'expires_at', type: 'date', nullable: true })
  expiresAt: Date | null;

  @Column({
    type: 'enum',
    enum: CertificateStatus,
    default: CertificateStatus.VALID,
  })
  status: CertificateStatus;

  @Column({ name: 'file_url', length: 500, nullable: true })
  fileUrl: string | null;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'created_by_id' })
  createdBy: User | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}

