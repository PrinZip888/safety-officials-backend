import { CertificateStatus } from '../../certificates/certificate.entity';

export class WorkerInfoDto {
  id: string;
  name: string;
  status: string;
}

export class CertificateInfoDto {
  id: string;
  trainingName: string;
  issuedAt: Date;
  expiresAt: Date | null;
  status: CertificateStatus;
}

export class CertificateAlertDto {
  worker: WorkerInfoDto;
  certificate: CertificateInfoDto;
}

