import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Company } from '../companies/company.entity';
import { User } from '../users/user.entity';
import { Certificate, CertificateStatus } from '../certificates/certificate.entity';
import {
  NotificationLog,
  NotificationChannel,
  NotificationStatus,
} from '../notifications/notification-log.entity';
import { CreateComplianceShareDto } from './dto/create-compliance-share.dto';

interface EmailAttachment {
  filename: string;
  url: string;
}

interface EmailPayload {
  to: string;
  subject: string;
  body: string;
  attachments: EmailAttachment[];
}

@Injectable()
export class ComplianceShareService {
  private readonly logger = new Logger(ComplianceShareService.name);

  constructor(
    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Certificate)
    private readonly certificateRepository: Repository<Certificate>,
    @InjectRepository(NotificationLog)
    private readonly notificationLogRepository: Repository<NotificationLog>,
  ) {}

  async sendComplianceShare(
    companyId: string,
    dto: CreateComplianceShareDto,
    actorUserId?: string,
  ): Promise<{ success: boolean }> {
    // Step 1: Validate company exists
    const company = await this.companyRepository.findOne({
      where: { id: companyId },
    });

    if (!company) {
      throw new NotFoundException(`Company with ID "${companyId}" not found`);
    }

    // Step 2: Load workers belonging to that company
    const workers = await this.userRepository.find({
      where: {
        id: In(dto.workerIds),
        primaryCompany: { id: companyId },
      },
      select: ['id', 'firstName', 'lastName', 'email', 'status', 'globalWorkerId'],
    });

    // Validate all requested workers were found in the company
    if (workers.length !== dto.workerIds.length) {
      const foundIds = workers.map((w) => w.id);
      const missingIds = dto.workerIds.filter((id) => !foundIds.includes(id));
      throw new BadRequestException(
        `The following workers were not found in this company: ${missingIds.join(', ')}`,
      );
    }

    // Step 3: Load certificates for each worker (include training program name and fileUrl)
    const certificates = await this.certificateRepository.find({
      where: {
        user: { id: In(dto.workerIds) },
        company: { id: companyId },
      },
      relations: ['user', 'trainingProgram'],
      order: { user: { lastName: 'ASC' }, issuedAt: 'DESC' },
    });

    // Step 4: Generate email content
    const emailPayload = this.generateEmailContent(
      company,
      dto.contractorName,
      dto.contractorEmail,
      workers,
      certificates,
    );

    // Step 5: Collect attachments (certificate files)
    const attachments = this.collectAttachments(workers, certificates);
    emailPayload.attachments = attachments;

    // Step 6: Send email (MVP = fake function / stub)
    const emailSent = await this.sendEmail(emailPayload);

    // Get actor user for logging
    let actorUser: User | null = null;
    if (actorUserId) {
      actorUser = await this.userRepository.findOne({
        where: { id: actorUserId },
      });
    }

    // Step 7: Log in NotificationLog
    const certificateIds = certificates.map((c) => c.id);
    const notificationLog = this.notificationLogRepository.create({
      company,
      actorUser,
      type: 'external_compliance_share',
      channel: NotificationChannel.EMAIL,
      recipientEmail: dto.contractorEmail,
      subject: emailPayload.subject,
      payload: {
        contractorName: dto.contractorName,
        workerIds: dto.workerIds,
        certificateIds,
        attachmentCount: attachments.length,
      },
      status: emailSent ? NotificationStatus.SENT : NotificationStatus.FAILED,
      errorMessage: emailSent ? null : 'Email service not configured',
    });

    await this.notificationLogRepository.save(notificationLog);

    this.logger.log(
      `Compliance share sent to ${dto.contractorEmail} for ${workers.length} workers with ${certificates.length} certificates`,
    );

    // Step 8: Return success
    return { success: true };
  }

  private generateEmailContent(
    company: Company,
    contractorName: string,
    contractorEmail: string,
    workers: User[],
    certificates: Certificate[],
  ): EmailPayload {
    // Subject line
    const subject = `[Compliance Summary] Workers for ${company.name}`;

    // Greeting
    const greeting = contractorName
      ? `Dear ${contractorName},`
      : 'Dear Sir/Madam,';

    // Build worker and certificate list
    const workerSections = workers.map((worker) => {
      const workerCerts = certificates.filter((c) => c.user.id === worker.id);
      const workerName = `${worker.firstName} ${worker.lastName}`;

      if (workerCerts.length === 0) {
        return `
**${workerName}**
- No certificates on file
`;
      }

      const certLines = workerCerts.map((cert) => {
        const certName = cert.trainingProgram?.name || cert.customName || 'Unknown';
        const issuer = cert.issuerName ? ` (Issued by: ${cert.issuerName})` : '';
        const issuedAt = this.formatDate(cert.issuedAt);
        const expiresAt = cert.expiresAt ? this.formatDate(cert.expiresAt) : 'No expiry';
        const statusBadge = this.getStatusBadge(cert.status, cert.expiresAt);

        return `  - ${certName}${issuer}
    Issued: ${issuedAt} | Expires: ${expiresAt} ${statusBadge}`;
      });

      return `
**${workerName}**
${certLines.join('\n')}
`;
    });

    // Full body
    const body = `${greeting}

Please find below the compliance summary for workers from ${company.name}.

This document contains training certificates and their validity status.

---
WORKER COMPLIANCE SUMMARY
---
${workerSections.join('\n')}
---

Total Workers: ${workers.length}
Total Certificates: ${certificates.length}

This is an automated message sent on behalf of ${company.name}.
If you have any questions, please contact the sender directly.

Best regards,
${company.name} Safety Team
`;

    return {
      to: contractorEmail,
      subject,
      body,
      attachments: [],
    };
  }

  private collectAttachments(
    workers: User[],
    certificates: Certificate[],
  ): EmailAttachment[] {
    const attachments: EmailAttachment[] = [];

    for (const cert of certificates) {
      if (cert.fileUrl) {
        const worker = workers.find((w) => w.id === cert.user.id);
        const workerName = worker
          ? `${worker.firstName}_${worker.lastName}`.replace(/\s+/g, '_')
          : 'Unknown';
        const certName = (cert.trainingProgram?.name || cert.customName || 'Certificate')
          .replace(/\s+/g, '_')
          .replace(/[^a-zA-Z0-9_-]/g, '');

        // Prefix filename with worker name for organization
        const filename = `${workerName}_${certName}_${cert.id.slice(0, 8)}.pdf`;

        attachments.push({
          filename,
          url: cert.fileUrl,
        });
      }
    }

    return attachments;
  }

  private async sendEmail(payload: EmailPayload): Promise<boolean> {
    // TODO: Integrate with actual email service (e.g., SendGrid, AWS SES, Nodemailer)
    // This is a stub/placeholder for MVP

    this.logger.log('='.repeat(60));
    this.logger.log('[EMAIL SERVICE STUB] Sending email...');
    this.logger.log(`To: ${payload.to}`);
    this.logger.log(`Subject: ${payload.subject}`);
    this.logger.log('-'.repeat(40));
    this.logger.log('Body Preview:');
    this.logger.log(payload.body.slice(0, 500) + '...');
    this.logger.log('-'.repeat(40));
    this.logger.log(`Attachments: ${payload.attachments.length}`);
    payload.attachments.forEach((att, i) => {
      this.logger.log(`  ${i + 1}. ${att.filename} -> ${att.url}`);
    });
    this.logger.log('='.repeat(60));

    // Simulate async email sending
    await new Promise((resolve) => setTimeout(resolve, 100));

    // Return true to simulate successful send
    // In production, this would return based on actual email service response
    return true;
  }

  private formatDate(date: Date): string {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }

  private getStatusBadge(status: CertificateStatus, expiresAt: Date | null): string {
    if (status === CertificateStatus.EXPIRED) {
      return '[EXPIRED]';
    }
    if (status === CertificateStatus.REVOKED) {
      return '[REVOKED]';
    }
    if (status === CertificateStatus.ARCHIVED) {
      return '[ARCHIVED]';
    }

    // Check if expiring soon (within 30 days)
    if (expiresAt) {
      const now = new Date();
      const daysUntilExpiry = Math.ceil(
        (new Date(expiresAt).getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
      );

      if (daysUntilExpiry <= 0) {
        return '[EXPIRED]';
      }
      if (daysUntilExpiry <= 30) {
        return `[EXPIRING SOON - ${daysUntilExpiry} days]`;
      }
    }

    return '[VALID]';
  }
}
