import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { CertificatesService } from './certificates.service';
import { CreateCertificateDto } from './dto/create-certificate.dto';
import { UpdateCertificateDto } from './dto/update-certificate.dto';
import { CertificateResponseDto } from './dto/certificate-response.dto';

@Controller()
export class CertificatesController {
  constructor(private readonly certificatesService: CertificatesService) {}

  @Post('companies/:companyId/users/:userId/certificates')
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Param('companyId', ParseUUIDPipe) companyId: string,
    @Param('userId', ParseUUIDPipe) userId: string,
    @Body() createCertificateDto: CreateCertificateDto,
  ): Promise<CertificateResponseDto> {
    const certificate = await this.certificatesService.createCertificate(
      companyId,
      userId,
      createCertificateDto,
    );
    return CertificateResponseDto.fromEntity(certificate);
  }

  @Get('companies/:companyId/users/:userId/certificates')
  async findAllForUser(
    @Param('companyId', ParseUUIDPipe) companyId: string,
    @Param('userId', ParseUUIDPipe) userId: string,
  ): Promise<CertificateResponseDto[]> {
    const certificates = await this.certificatesService.findCertificatesForUser(
      companyId,
      userId,
    );
    return CertificateResponseDto.fromEntities(certificates);
  }

  @Patch('companies/:companyId/certificates/:certificateId')
  async update(
    @Param('companyId', ParseUUIDPipe) companyId: string,
    @Param('certificateId', ParseUUIDPipe) certificateId: string,
    @Body() updateCertificateDto: UpdateCertificateDto,
  ): Promise<CertificateResponseDto> {
    const certificate = await this.certificatesService.updateCertificate(
      companyId,
      certificateId,
      updateCertificateDto,
    );
    return CertificateResponseDto.fromEntity(certificate);
  }

  @Get('companies/:companyId/certificates/:certificateId')
  async findOne(
    @Param('companyId', ParseUUIDPipe) companyId: string,
    @Param('certificateId', ParseUUIDPipe) certificateId: string,
  ): Promise<CertificateResponseDto> {
    const certificate = await this.certificatesService.findOne(
      companyId,
      certificateId,
    );
    return CertificateResponseDto.fromEntity(certificate);
  }
}

