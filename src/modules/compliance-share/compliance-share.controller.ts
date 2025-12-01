import {
  Controller,
  Post,
  Body,
  Param,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ComplianceShareService } from './compliance-share.service';
import { CreateComplianceShareDto } from './dto/create-compliance-share.dto';

@Controller('companies/:companyId/compliance-share')
export class ComplianceShareController {
  constructor(private readonly complianceShareService: ComplianceShareService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  async sendComplianceShare(
    @Param('companyId', ParseUUIDPipe) companyId: string,
    @Body() createComplianceShareDto: CreateComplianceShareDto,
  ): Promise<{ success: boolean }> {
    return this.complianceShareService.sendComplianceShare(
      companyId,
      createComplianceShareDto,
    );
  }
}

