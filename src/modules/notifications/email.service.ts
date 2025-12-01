import { Injectable, Logger } from '@nestjs/common';

export interface EmailAttachment {
  filename: string;
  content?: Buffer;
  url?: string;
  contentType?: string;
}

export interface SendEmailOptions {
  to: string | string[];
  subject: string;
  body: string;
  html?: string;
  attachments?: EmailAttachment[];
  cc?: string | string[];
  bcc?: string | string[];
  replyTo?: string;
}

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);

  async sendEmail(
    to: string | string[],
    subject: string,
    body: string,
    attachments?: EmailAttachment[],
  ): Promise<boolean> {
    // TODO: Replace with real email service (SendGrid, AWS SES, Nodemailer, etc.)
    this.logger.log('='.repeat(50));
    this.logger.log('📧 [EMAIL STUB] Sending email...');
    this.logger.log(`To: ${Array.isArray(to) ? to.join(', ') : to}`);
    this.logger.log(`Subject: ${subject}`);
    this.logger.log(`Body length: ${body.length} characters`);
    if (attachments?.length) {
      this.logger.log(`Attachments: ${attachments.length}`);
      attachments.forEach((att, i) => {
        this.logger.log(`  ${i + 1}. ${att.filename}`);
      });
    }
    this.logger.log('='.repeat(50));

    // Simulate async operation
    await new Promise((resolve) => setTimeout(resolve, 50));

    return true;
  }

  async sendEmailWithOptions(options: SendEmailOptions): Promise<boolean> {
    // TODO: Replace with real email service
    this.logger.log('='.repeat(50));
    this.logger.log('📧 [EMAIL STUB] Sending email with options...');
    this.logger.log(`To: ${Array.isArray(options.to) ? options.to.join(', ') : options.to}`);
    this.logger.log(`Subject: ${options.subject}`);
    if (options.cc) {
      this.logger.log(`CC: ${Array.isArray(options.cc) ? options.cc.join(', ') : options.cc}`);
    }
    if (options.bcc) {
      this.logger.log(`BCC: ${Array.isArray(options.bcc) ? options.bcc.join(', ') : options.bcc}`);
    }
    if (options.replyTo) {
      this.logger.log(`Reply-To: ${options.replyTo}`);
    }
    this.logger.log(`Body length: ${options.body.length} characters`);
    if (options.html) {
      this.logger.log(`HTML length: ${options.html.length} characters`);
    }
    if (options.attachments?.length) {
      this.logger.log(`Attachments: ${options.attachments.length}`);
      options.attachments.forEach((att, i) => {
        this.logger.log(`  ${i + 1}. ${att.filename}`);
      });
    }
    this.logger.log('='.repeat(50));

    // Simulate async operation
    await new Promise((resolve) => setTimeout(resolve, 50));

    return true;
  }
}

