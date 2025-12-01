import {
  IsString,
  IsOptional,
  IsUUID,
  IsEnum,
  IsDateString,
  MaxLength,
  IsUrl,
} from 'class-validator';
import { CertificateSource } from '../certificate.entity';

export class CreateCertificateDto {
  @IsOptional()
  @IsUUID()
  trainingProgramId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  customName?: string;

  @IsEnum(CertificateSource)
  source: CertificateSource;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  issuerName?: string;

  @IsDateString()
  issuedAt: string;

  @IsOptional()
  @IsDateString()
  expiresAt?: string;

  @IsOptional()
  @IsUrl()
  @MaxLength(500)
  fileUrl?: string;
}

