import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, IsNotEmpty, MinLength, MaxLength } from 'class-validator';

export class RegisterDto {
  @ApiProperty({ example: 'user@example.com' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: 'johndoe', minLength: 3, maxLength: 30 })
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(30)
  username!: string;

  @ApiProperty({ example: 'John', minLength: 3, maxLength: 15 })
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(15)
  firstName!: string;

  @ApiProperty({ example: 'Doe', minLength: 3, maxLength: 15 })
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(15)
  lastName!: string;

  @ApiProperty({ example: 'password123', minLength: 8, maxLength: 72 })
  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  @MaxLength(72)
  password!: string;
}
