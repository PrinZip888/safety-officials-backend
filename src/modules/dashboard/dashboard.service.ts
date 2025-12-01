import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThanOrEqual, MoreThan, Between } from 'typeorm';
import { Company } from '../companies/company.entity';
import { User } from '../users/user.entity';
import { Certificate, CertificateStatus } from '../certificates/certificate.entity';
import { DashboardSummaryDto } from './dto/dashboard-summary.dto';
import { CertificateAlertDto } from './dto/certificate-alert.dto';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Certificate)
    private readonly certificateRepository: Repository<Certificate>,
  ) {}

  async getSummary(companyId: string): Promise<DashboardSummaryDto> {
    // Validate company exists
    await this.validateCompany(companyId);

    const now = new Date();
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);

    // Get total workers
    const totalWorkers = await this.userRepository.count({
      where: { primaryCompany: { id: companyId } },
    });

    // Get total valid certificates
    const totalValidCertificates = await this.certificateRepository.count({
      where: {
        company: { id: companyId },
        status: CertificateStatus.VALID,
      },
    });

    // Get total expired certificates
    const totalExpiredCertificates = await this.certificateRepository.count({
      where: {
        company: { id: companyId },
        status: CertificateStatus.EXPIRED,
      },
    });

    // Get certificates expiring soon (within 30 days, but not yet expired)
    const totalExpiringSoon = await this.certificateRepository
      .createQueryBuilder('cert')
      .where('cert.company_id = :companyId', { companyId })
      .andWhere('cert.status = :status', { status: CertificateStatus.VALID })
      .andWhere('cert.expires_at IS NOT NULL')
      .andWhere('cert.expires_at > :now', { now })
      .andWhere('cert.expires_at <= :thirtyDays', { thirtyDays: thirtyDaysFromNow })
      .getCount();

    return {
      totalWorkers,
      totalValidCertificates,
      totalExpiredCertificates,
      totalExpiringSoon,
    };
  }

  async getExpiringSoon(companyId: string): Promise<CertificateAlertDto[]> {
    // Validate company exists
    await this.validateCompany(companyId);

    const now = new Date();
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);

    const certificates = await this.certificateRepository
      .createQueryBuilder('cert')
      .leftJoinAndSelect('cert.user', 'user')
      .leftJoinAndSelect('cert.trainingProgram', 'trainingProgram')
      .where('cert.company_id = :companyId', { companyId })
      .andWhere('cert.status = :status', { status: CertificateStatus.VALID })
      .andWhere('cert.expires_at IS NOT NULL')
      .andWhere('cert.expires_at > :now', { now })
      .andWhere('cert.expires_at <= :thirtyDays', { thirtyDays: thirtyDaysFromNow })
      .orderBy('cert.expires_at', 'ASC')
      .getMany();

    return this.mapToAlertDtos(certificates);
  }

  async getExpired(companyId: string): Promise<CertificateAlertDto[]> {
    // Validate company exists
    await this.validateCompany(companyId);

    const certificates = await this.certificateRepository
      .createQueryBuilder('cert')
      .leftJoinAndSelect('cert.user', 'user')
      .leftJoinAndSelect('cert.trainingProgram', 'trainingProgram')
      .where('cert.company_id = :companyId', { companyId })
      .andWhere('cert.status = :status', { status: CertificateStatus.EXPIRED })
      .orderBy('cert.expires_at', 'ASC')
      .getMany();

    return this.mapToAlertDtos(certificates);
  }

  async getMissing(companyId: string): Promise<any[]> {
    // Validate company exists
    await this.validateCompany(companyId);

    // TODO: Implement missing certificates logic
    // This would require defining required training programs per company/org-unit
    // For MVP, return empty array
    return [];
  }

  private async validateCompany(companyId: string): Promise<Company> {
    const company = await this.companyRepository.findOne({
      where: { id: companyId },
    });

    if (!company) {
      throw new NotFoundException(`Company with ID "${companyId}" not found`);
    }

    return company;
  }

  private mapToAlertDtos(certificates: Certificate[]): CertificateAlertDto[] {
    return certificates.map((cert) => ({
      worker: {
        id: cert.user.id,
        name: `${cert.user.firstName} ${cert.user.lastName}`,
        status: cert.user.status,
      },
      certificate: {
        id: cert.id,
        trainingName: cert.trainingProgram?.name || cert.customName || 'Unknown',
        issuedAt: cert.issuedAt,
        expiresAt: cert.expiresAt,
        status: cert.status,
      },
    }));
  }
}

