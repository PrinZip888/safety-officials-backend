import {
  Certificate,
  CertificateSource,
  CertificateStatus,
} from '../certificate.entity';

export class CertificateResponseDto {
  id: string;
  userId: string;
  companyId: string;
  trainingProgramId: string | null;
  trainingProgramName: string | null;
  customName: string | null;
  source: CertificateSource;
  issuerName: string | null;
  issuedAt: Date;
  expiresAt: Date | null;
  status: CertificateStatus;
  fileUrl: string | null;
  createdAt: Date;
  updatedAt: Date;

  static fromEntity(certificate: Certificate): CertificateResponseDto {
    const dto = new CertificateResponseDto();
    dto.id = certificate.id;
    dto.userId = certificate.user?.id;
    dto.companyId = certificate.company?.id;
    dto.trainingProgramId = certificate.trainingProgram?.id || null;
    dto.trainingProgramName = certificate.trainingProgram?.name || null;
    dto.customName = certificate.customName;
    dto.source = certificate.source;
    dto.issuerName = certificate.issuerName;
    dto.issuedAt = certificate.issuedAt;
    dto.expiresAt = certificate.expiresAt;
    dto.status = certificate.status;
    dto.fileUrl = certificate.fileUrl;
    dto.createdAt = certificate.createdAt;
    dto.updatedAt = certificate.updatedAt;
    return dto;
  }

  static fromEntities(certificates: Certificate[]): CertificateResponseDto[] {
    return certificates.map((cert) => CertificateResponseDto.fromEntity(cert));
  }
}

