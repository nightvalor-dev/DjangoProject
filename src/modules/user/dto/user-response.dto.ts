import { UserRole } from '../entities/roles';
import { IsString, IsOptional, MaxLength, MinLength, IsEmail } from 'class-validator';

export class ResponseUserDto {
  
  @IsEmail({}, { message: 'Email must be a valid email address' })
  email!: string;

  @IsString()
  @MaxLength(15)
  @MinLength(3)
  username!: string;

  @IsString()
  @MaxLength(15)
  @MinLength(3)
  firstName!: string;

  @IsString()
  @MaxLength(15)
  @MinLength(3)
  lastName!: string;

  isActive!: boolean;
  role!: UserRole;
  createdAt!: Date;
  updatedAt!: Date;

  constructor(partial: Partial<ResponseUserDto>) {
    Object.assign(this, partial);
  }
}