import {
  IsString,
  IsEmail,
  IsArray,
  IsUUID,
  ArrayMinSize,
  MaxLength,
} from 'class-validator';

export class CreateComplianceShareDto {
  @IsString()
  @MaxLength(255)
  contractorName: string;

  @IsEmail()
  @MaxLength(255)
  contractorEmail: string;

  @IsArray()
  @ArrayMinSize(1)
  @IsUUID('4', { each: true })
  workerIds: string[];
}

