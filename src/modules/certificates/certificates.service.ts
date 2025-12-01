import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Certificate, CertificateStatus } from './certificate.entity';
import { User } from '../users/user.entity';
import { Company } from '../companies/company.entity';
import { TrainingProgram } from '../training/training-program.entity';
import { CreateCertificateDto } from './dto/create-certificate.dto';
import { UpdateCertificateDto } from './dto/update-certificate.dto';

@Injectable()
export class CertificatesService {
  constructor(
    @InjectRepository(Certificate)
    private readonly certificateRepository: Repository<Certificate>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,
    @InjectRepository(TrainingProgram)
    private readonly trainingProgramRepository: Repository<TrainingProgram>,
  ) {}

  async createCertificate(
    companyId: string,
    userId: string,
    dto: CreateCertificateDto,
    createdById?: string,
  ): Promise<Certificate> {
    // Validate company exists
    const company = await this.companyRepository.findOne({
      where: { id: companyId },
    });

    if (!company) {
      throw new NotFoundException(`Company with ID "${companyId}" not found`);
    }

    // Validate user belongs to company
    const user = await this.userRepository.findOne({
      where: {
        id: userId,
        primaryCompany: { id: companyId },
      },
    });

    if (!user) {
      throw new NotFoundException(
        `User with ID "${userId}" not found in company "${companyId}"`,
      );
    }

    // Validate training program if provided
    let trainingProgram: TrainingProgram | null = null;
    if (dto.trainingProgramId) {
      trainingProgram = await this.trainingProgramRepository.findOne({
        where: { id: dto.trainingProgramId, active: true },
      });

      if (!trainingProgram) {
        throw new BadRequestException(
          `Training program with ID "${dto.trainingProgramId}" not found or inactive`,
        );
      }
    }

    // Validate that either trainingProgramId or customName is provided
    if (!dto.trainingProgramId && !dto.customName) {
      throw new BadRequestException(
        'Either trainingProgramId or customName must be provided',
      );
    }

    // Determine status based on expiry date
    const issuedAt = new Date(dto.issuedAt);
    const expiresAt = dto.expiresAt ? new Date(dto.expiresAt) : null;
    const status = this.determineStatus(expiresAt);

    // Get createdBy user if provided
    let createdBy: User | null = null;
    if (createdById) {
      createdBy = await this.userRepository.findOne({
        where: { id: createdById },
      });
    }

    // Create certificate
    const certificate = this.certificateRepository.create({
      user,
      company,
      trainingProgram,
      customName: dto.customName || null,
      source: dto.source,
      issuerName: dto.issuerName || null,
      issuedAt,
      expiresAt,
      status,
      fileUrl: dto.fileUrl || null,
      createdBy,
    });

    const savedCertificate = await this.certificateRepository.save(certificate);

    // Reload with relations
    return this.certificateRepository.findOne({
      where: { id: savedCertificate.id },
      relations: ['user', 'company', 'trainingProgram'],
    });
  }

  async findCertificatesForUser(
    companyId: string,
    userId: string,
  ): Promise<Certificate[]> {
    // Validate user belongs to company
    const user = await this.userRepository.findOne({
      where: {
        id: userId,
        primaryCompany: { id: companyId },
      },
    });

    if (!user) {
      throw new NotFoundException(
        `User with ID "${userId}" not found in company "${companyId}"`,
      );
    }

    return this.certificateRepository.find({
      where: {
        user: { id: userId },
        company: { id: companyId },
      },
      relations: ['user', 'company', 'trainingProgram'],
      order: { issuedAt: 'DESC' },
    });
  }

  async updateCertificate(
    companyId: string,
    certificateId: string,
    dto: UpdateCertificateDto,
  ): Promise<Certificate> {
    // Find certificate and validate it belongs to company
    const certificate = await this.certificateRepository.findOne({
      where: {
        id: certificateId,
        company: { id: companyId },
      },
      relations: ['user', 'company', 'trainingProgram'],
    });

    if (!certificate) {
      throw new NotFoundException(
        `Certificate with ID "${certificateId}" not found in company "${companyId}"`,
      );
    }

    // Update allowed fields
    if (dto.customName !== undefined) {
      certificate.customName = dto.customName || null;
    }

    if (dto.issuerName !== undefined) {
      certificate.issuerName = dto.issuerName || null;
    }

    if (dto.issuedAt !== undefined) {
      certificate.issuedAt = new Date(dto.issuedAt);
    }

    if (dto.expiresAt !== undefined) {
      certificate.expiresAt = dto.expiresAt ? new Date(dto.expiresAt) : null;
    }

    if (dto.fileUrl !== undefined) {
      certificate.fileUrl = dto.fileUrl || null;
    }

    // Recalculate status if expiry date changed
    if (dto.expiresAt !== undefined) {
      certificate.status = this.determineStatus(certificate.expiresAt);
    }

    return this.certificateRepository.save(certificate);
  }

  async findOne(companyId: string, certificateId: string): Promise<Certificate> {
    const certificate = await this.certificateRepository.findOne({
      where: {
        id: certificateId,
        company: { id: companyId },
      },
      relations: ['user', 'company', 'trainingProgram'],
    });

    if (!certificate) {
      throw new NotFoundException(
        `Certificate with ID "${certificateId}" not found in company "${companyId}"`,
      );
    }

    return certificate;
  }

  private determineStatus(expiresAt: Date | null): CertificateStatus {
    if (!expiresAt) {
      return CertificateStatus.VALID;
    }

    const now = new Date();
    return expiresAt < now ? CertificateStatus.EXPIRED : CertificateStatus.VALID;
  }
}

