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
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UserResponseDto } from './dto/user-response.dto';

@Controller('companies/:companyId/users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  async findAll(
    @Param('companyId', ParseUUIDPipe) companyId: string,
  ): Promise<UserResponseDto[]> {
    const users = await this.usersService.findAllForCompany(companyId);
    return UserResponseDto.fromEntities(users);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Param('companyId', ParseUUIDPipe) companyId: string,
    @Body() createUserDto: CreateUserDto,
  ): Promise<UserResponseDto> {
    const user = await this.usersService.createForCompany(companyId, createUserDto);
    return UserResponseDto.fromEntity(user);
  }

  @Patch(':userId/inactive')
  async setInactive(
    @Param('companyId', ParseUUIDPipe) companyId: string,
    @Param('userId', ParseUUIDPipe) userId: string,
  ): Promise<UserResponseDto> {
    const user = await this.usersService.setInactive(companyId, userId);
    return UserResponseDto.fromEntity(user);
  }
}

