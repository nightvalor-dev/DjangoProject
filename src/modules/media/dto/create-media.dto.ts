import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsUUID } from 'class-validator';

export class UploadMediaDto {
  @ApiPropertyOptional({ example: 'uuid-of-blog', description: 'Associate upload with a blog' })
  @IsOptional()
  @IsUUID()
  blogId?: string;
}
