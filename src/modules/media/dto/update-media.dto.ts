import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsUUID } from 'class-validator';

export class UpdateMediaDto {
  @ApiPropertyOptional({ example: 'uuid-of-blog', description: 'Re-associate media with a different blog' })
  @IsOptional()
  @IsUUID()
  blogId?: string;
}
