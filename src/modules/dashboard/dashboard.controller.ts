import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { DashboardSummaryDto } from './dto/dashboard-summary.dto';
import { CertificateAlertDto } from './dto/certificate-alert.dto';

@Controller('companies/:companyId/dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('summary')
  async getSummary(
    @Param('companyId', ParseUUIDPipe) companyId: string,
  ): Promise<DashboardSummaryDto> {
    return this.dashboardService.getSummary(companyId);
  }

  @Get('expiring-soon')
  async getExpiringSoon(
    @Param('companyId', ParseUUIDPipe) companyId: string,
  ): Promise<CertificateAlertDto[]> {
    return this.dashboardService.getExpiringSoon(companyId);
  }

  @Get('expired')
  async getExpired(
    @Param('companyId', ParseUUIDPipe) companyId: string,
  ): Promise<CertificateAlertDto[]> {
    return this.dashboardService.getExpired(companyId);
  }

  @Get('missing')
  async getMissing(
    @Param('companyId', ParseUUIDPipe) companyId: string,
  ): Promise<any[]> {
    return this.dashboardService.getMissing(companyId);
  }
}

