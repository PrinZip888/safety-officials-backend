import {
  IsString,
  IsOptional,
  IsDateString,
  MaxLength,
  IsUrl,
} from 'class-validator';

export class UpdateCertificateDto {
  @IsOptional()
  @IsString()
  @MaxLength(255)
  customName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  issuerName?: string;

  @IsOptional()
  @IsDateString()
  issuedAt?: string;

  @IsOptional()
  @IsDateString()
  expiresAt?: string;

  @IsOptional()
  @IsUrl()
  @MaxLength(500)
  fileUrl?: string;
}

