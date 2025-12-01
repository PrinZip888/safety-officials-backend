import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { Company, CompanyStatus } from '../companies/company.entity';
import { User, UserStatus } from '../users/user.entity';
import { UserRole, RoleType } from '../users/user-role.entity';
import { AuditLog } from '../audit/audit-log.entity';
import { WooCommerceOrderDto } from './dto/woocommerce-order.dto';

export interface OrderProcessingResult {
  success: boolean;
  orderId: number;
  companyId: string;
  adminUserId: string;
  workersCreated: number;
  trainingItems: string[];
}

@Injectable()
export class WooCommerceWebhookService {
  private readonly logger = new Logger(WooCommerceWebhookService.name);

  constructor(
    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(UserRole)
    private readonly userRoleRepository: Repository<UserRole>,
    @InjectRepository(AuditLog)
    private readonly auditLogRepository: Repository<AuditLog>,
  ) {}

  async handleOrderCompleted(payload: WooCommerceOrderDto): Promise<OrderProcessingResult> {
    this.logger.log(`Processing WooCommerce order: ${payload.id}`);

    // Step 1: Extract order data
    const orderId = payload.id;
    const billing = payload.billing || {};
    const lineItems = payload.line_items || [];
    const metaData = payload.meta_data || [];

    const billingEmail = billing.email;
    const billingCompany = billing.company;
    const billingFirstName = billing.first_name || '';
    const billingLastName = billing.last_name || '';
    const billingCountry = billing.country || 'CA';
    const billingState = billing.state || null;

    // Extract training items (product SKUs)
    const trainingItems = lineItems
      .filter((item) => item.sku)
      .map((item) => item.sku);

    // Extract workers list from meta_data (if exists)
    const workersListMeta = metaData.find(
      (m) => m.key === 'workers_list' || m.key === '_workers_list',
    );
    const workersListRaw = workersListMeta?.value || '';

    // Step 2: Find or create Company
    const company = await this.findOrCreateCompany(
      billingCompany,
      billingFirstName,
      billingLastName,
      billingCountry,
      billingState,
    );

    // Step 3: Find or create Admin User
    const adminUser = await this.findOrCreateAdminUser(
      billingEmail,
      billingFirstName,
      billingLastName,
      company,
    );

    // Step 4: Parse and create workers (if workers_list exists)
    let workersCreated = 0;
    if (workersListRaw && typeof workersListRaw === 'string') {
      workersCreated = await this.parseAndCreateWorkers(
        workersListRaw,
        company,
        adminUser,
      );
    }

    // Step 5: Log the purchase in AuditLog
    await this.logPurchase(orderId, company, adminUser, trainingItems, payload);

    this.logger.log(
      `Order ${orderId} processed: Company=${company.id}, Admin=${adminUser.id}, Workers=${workersCreated}`,
    );

    return {
      success: true,
      orderId,
      companyId: company.id,
      adminUserId: adminUser.id,
      workersCreated,
      trainingItems,
    };
  }

  private async findOrCreateCompany(
    companyName: string | undefined,
    firstName: string,
    lastName: string,
    country: string,
    state: string | null,
  ): Promise<Company> {
    // Use company name if provided, otherwise use buyer's name
    const name = companyName?.trim() || `${firstName} ${lastName}`.trim() || 'Unknown Company';

    // Try to find existing company by name
    let company = await this.companyRepository.findOne({
      where: { name },
    });

    if (!company) {
      // Create new company
      company = this.companyRepository.create({
        name,
        country,
        stateProvince: state,
        status: CompanyStatus.ACTIVE,
      });
      company = await this.companyRepository.save(company);

      this.logger.log(`Created new company: ${company.name} (${company.id})`);
    } else {
      this.logger.log(`Found existing company: ${company.name} (${company.id})`);
    }

    return company;
  }

  private async findOrCreateAdminUser(
    email: string | undefined,
    firstName: string,
    lastName: string,
    company: Company,
  ): Promise<User> {
    if (!email) {
      throw new Error('Billing email is required to create admin user');
    }

    // Try to find existing user by email
    let user = await this.userRepository.findOne({
      where: { email },
      relations: ['primaryCompany'],
    });

    if (!user) {
      // Create new user
      user = this.userRepository.create({
        globalWorkerId: uuidv4(),
        firstName: firstName || 'Admin',
        lastName: lastName || 'User',
        email,
        primaryCompany: company,
        status: UserStatus.ACTIVE,
      });
      user = await this.userRepository.save(user);

      // Assign company_admin role
      const adminRole = this.userRoleRepository.create({
        user,
        company,
        role: RoleType.COMPANY_ADMIN,
      });
      await this.userRoleRepository.save(adminRole);

      this.logger.log(`Created new admin user: ${user.email} (${user.id})`);
    } else {
      this.logger.log(`Found existing user: ${user.email} (${user.id})`);

      // Check if user already has admin role for this company
      const existingRole = await this.userRoleRepository.findOne({
        where: {
          user: { id: user.id },
          company: { id: company.id },
          role: RoleType.COMPANY_ADMIN,
        },
      });

      if (!existingRole) {
        // Add admin role for this company
        const adminRole = this.userRoleRepository.create({
          user,
          company,
          role: RoleType.COMPANY_ADMIN,
        });
        await this.userRoleRepository.save(adminRole);
        this.logger.log(`Added company_admin role for user ${user.id} to company ${company.id}`);
      }
    }

    return user;
  }

  private async parseAndCreateWorkers(
    workersListRaw: string,
    company: Company,
    createdBy: User,
  ): Promise<number> {
    // Parse workers list (expect newline-separated names)
    const lines = workersListRaw
      .split(/[\r\n]+/)
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    let created = 0;

    for (const line of lines) {
      try {
        // Parse name (expect "FirstName LastName" or just "Name")
        const parts = line.split(/\s+/);
        const firstName = parts[0] || 'Worker';
        const lastName = parts.slice(1).join(' ') || '';

        // Create worker
        const worker = this.userRepository.create({
          globalWorkerId: uuidv4(),
          firstName,
          lastName: lastName || firstName,
          email: null,
          phone: null,
          primaryCompany: company,
          status: UserStatus.ACTIVE,
        });

        await this.userRepository.save(worker);

        // Assign worker role
        const workerRole = this.userRoleRepository.create({
          user: worker,
          company,
          role: RoleType.WORKER,
        });
        await this.userRoleRepository.save(workerRole);

        created++;
        this.logger.log(`Created worker: ${firstName} ${lastName} (${worker.id})`);
      } catch (error) {
        this.logger.warn(`Failed to create worker from line: "${line}"`, error);
      }
    }

    return created;
  }

  private async logPurchase(
    orderId: number,
    company: Company,
    adminUser: User,
    trainingItems: string[],
    fullPayload: WooCommerceOrderDto,
  ): Promise<void> {
    const auditLog = this.auditLogRepository.create({
      actorUser: adminUser,
      company,
      actionType: 'woocommerce_order_completed',
      targetType: 'order',
      targetId: String(orderId),
      metadata: {
        orderId,
        total: fullPayload.total,
        currency: fullPayload.currency,
        status: fullPayload.status,
        trainingItems,
        lineItemsCount: fullPayload.line_items?.length || 0,
        dateCreated: fullPayload.date_created,
      },
    });

    await this.auditLogRepository.save(auditLog);
    this.logger.log(`Logged purchase audit for order ${orderId}`);
  }
}

