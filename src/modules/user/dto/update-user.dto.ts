import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, MaxLength, MinLength, IsEmail } from 'class-validator';

export class UpdateUserDto {
  @ApiPropertyOptional({ example: 'John', minLength: 3, maxLength: 15 })
  @IsString()
  @IsOptional()
  @MinLength(3)
  @MaxLength(15)
  firstName?: string;

  @ApiPropertyOptional({ example: 'Doe', minLength: 3, maxLength: 15 })
  @IsString()
  @IsOptional()
  @MinLength(3)
  @MaxLength(15)
  lastName?: string;

  @ApiPropertyOptional({ example: 'newemail@example.com' })
  @IsEmail()
  @IsOptional()
  email?: string;
}
