import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { User, UserStatus } from './user.entity';
import { UserOrgUnit } from './user-orgunit.entity';
import { Company } from '../companies/company.entity';
import { OrgUnit } from '../companies/orgunit.entity';
import { CreateUserDto } from './dto/create-user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(UserOrgUnit)
    private readonly userOrgUnitRepository: Repository<UserOrgUnit>,
    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,
    @InjectRepository(OrgUnit)
    private readonly orgUnitRepository: Repository<OrgUnit>,
  ) {}

  async findAllForCompany(companyId: string): Promise<User[]> {
    const company = await this.companyRepository.findOne({
      where: { id: companyId },
    });

    if (!company) {
      throw new NotFoundException(`Company with ID "${companyId}" not found`);
    }

    return this.userRepository.find({
      where: { primaryCompany: { id: companyId } },
      order: { lastName: 'ASC', firstName: 'ASC' },
    });
  }

  async createForCompany(companyId: string, dto: CreateUserDto): Promise<User> {
    const company = await this.companyRepository.findOne({
      where: { id: companyId },
    });

    if (!company) {
      throw new NotFoundException(`Company with ID "${companyId}" not found`);
    }

    // Check for duplicate email within the same company
    if (dto.email) {
      const existingUser = await this.userRepository.findOne({
        where: {
          email: dto.email,
          primaryCompany: { id: companyId },
        },
      });

      if (existingUser) {
        throw new ConflictException(
          `User with email "${dto.email}" already exists in this company`,
        );
      }
    }

    // Validate orgUnit if provided
    let orgUnit: OrgUnit | null = null;
    if (dto.orgUnitId) {
      orgUnit = await this.orgUnitRepository.findOne({
        where: { id: dto.orgUnitId, company: { id: companyId } },
      });

      if (!orgUnit) {
        throw new BadRequestException(
          `OrgUnit with ID "${dto.orgUnitId}" not found in this company`,
        );
      }
    }

    // Create user with auto-generated globalWorkerId
    const user = this.userRepository.create({
      globalWorkerId: uuidv4(),
      firstName: dto.firstName,
      lastName: dto.lastName,
      email: dto.email || null,
      phone: dto.phone || null,
      primaryCompany: company,
      status: UserStatus.ACTIVE,
    });

    const savedUser = await this.userRepository.save(user);

    // Create UserOrgUnit link if orgUnitId was provided
    if (orgUnit) {
      const userOrgUnit = this.userOrgUnitRepository.create({
        user: savedUser,
        orgUnit: orgUnit,
      });
      await this.userOrgUnitRepository.save(userOrgUnit);
    }

    return savedUser;
  }

  async setInactive(companyId: string, userId: string): Promise<User> {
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

    user.status = UserStatus.INACTIVE;
    return this.userRepository.save(user);
  }

  async findOne(companyId: string, userId: string): Promise<User> {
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

    return user;
  }
}

