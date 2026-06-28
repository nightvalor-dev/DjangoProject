import {
  Controller, Delete, Get, Param, Patch, Body, Post,
  UploadedFile, UseGuards, UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiTags, ApiOperation, ApiResponse, ApiBearerAuth,
  ApiConsumes, ApiBody, ApiParam,
} from '@nestjs/swagger';
import { MediaService } from './media.service';
import { UploadMediaDto } from './dto/create-media.dto';
import { UpdateMediaDto } from './dto/update-media.dto';
import { multerConfig } from './multer.config';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User } from '../user/entities/user.entity';

@ApiTags('Media')
@ApiBearerAuth('access-token')
@Controller('media')
@UseGuards(JwtAuthGuard)
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('file', multerConfig))
  @ApiOperation({ summary: 'Upload a file (image or PDF, max 5 MB)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file'],
      properties: {
        file:   { type: 'string', format: 'binary' },
        blogId: { type: 'string', format: 'uuid', description: 'Associate with a blog' },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'File uploaded' })
  @ApiResponse({ status: 400, description: 'File type not allowed or size exceeded' })
  upload(
    @UploadedFile() file: Express.Multer.File,
    @Body() dto: UploadMediaDto,
    @CurrentUser() user: User,
  ) {
    return this.mediaService.upload(file, dto, user);
  }

  @Get()
  @ApiOperation({ summary: 'List media (own uploads; admins see all)' })
  @ApiResponse({ status: 200, description: 'Media list' })
  findAll(@CurrentUser() user: User) {
    return this.mediaService.findAll(user);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a media record by ID' })
  @ApiParam({ name: 'id', description: 'Media UUID' })
  @ApiResponse({ status: 200, description: 'Media found' })
  @ApiResponse({ status: 404, description: 'Media not found' })
  findOne(@Param('id') id: string) {
    return this.mediaService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update media blog association' })
  @ApiParam({ name: 'id', description: 'Media UUID' })
  @ApiResponse({ status: 200, description: 'Media updated' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateMediaDto,
    @CurrentUser() user: User,
  ) {
    return this.mediaService.update(id, dto, user);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete media and remove file from disk (owner or admin)' })
  @ApiParam({ name: 'id', description: 'Media UUID' })
  @ApiResponse({ status: 200, description: 'Media deleted' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  remove(@Param('id') id: string, @CurrentUser() user: User) {
    return this.mediaService.remove(id, user);
  }
}
