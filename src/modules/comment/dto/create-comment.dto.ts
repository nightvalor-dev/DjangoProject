import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, IsUUID, MaxLength, MinLength } from 'class-validator';

export class CreateCommentDto {
  @ApiProperty({ example: 'Great post!', minLength: 1, maxLength: 2000 })
  @IsNotEmpty()
  @IsString()
  @MinLength(1)
  @MaxLength(2000)
  content!: string;

  @ApiPropertyOptional({ example: 'uuid-of-parent-comment', description: 'Set to reply to a comment' })
  @IsOptional()
  @IsUUID()
  parentId?: string;
}
