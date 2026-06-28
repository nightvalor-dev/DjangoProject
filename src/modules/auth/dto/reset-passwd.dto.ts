import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, MinLength, MaxLength } from 'class-validator';

export class ResetPasswordDto {
  @ApiProperty({ example: 'abc123resettoken' })
  @IsString()
  @IsNotEmpty()
  token!: string;

  @ApiProperty({ example: 'newpassword123', minLength: 8, maxLength: 12 })
  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  @MaxLength(12)
  newPassword!: string;
}
