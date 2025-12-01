import { User, UserStatus } from '../user.entity';

export class UserResponseDto {
  id: string;
  globalWorkerId: string;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string | null;
  status: UserStatus;
  createdAt: Date;
  updatedAt: Date;

  static fromEntity(user: User): UserResponseDto {
    const dto = new UserResponseDto();
    dto.id = user.id;
    dto.globalWorkerId = user.globalWorkerId;
    dto.firstName = user.firstName;
    dto.lastName = user.lastName;
    dto.email = user.email;
    dto.phone = user.phone;
    dto.status = user.status;
    dto.createdAt = user.createdAt;
    dto.updatedAt = user.updatedAt;
    return dto;
  }

  static fromEntities(users: User[]): UserResponseDto[] {
    return users.map((user) => UserResponseDto.fromEntity(user));
  }
}

