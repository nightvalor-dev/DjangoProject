import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class UpdateCommentDto {
  @ApiProperty({ example: 'Updated comment text', minLength: 1, maxLength: 2000 })
  @IsNotEmpty()
  @IsString()
  @MinLength(1)
  @MaxLength(2000)
  content!: string;
}
