import {
  Controller, Get, Post, Body, Patch, Param, Delete,
  Query, UseGuards, UseInterceptors, UploadedFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiTags, ApiOperation, ApiResponse, ApiBearerAuth,
  ApiConsumes, ApiBody, ApiParam, ApiQuery,
} from '@nestjs/swagger';
import { BlogService } from './blog.service';
import { CreateBlogDto } from './dto/create-blog.dto';
import { UpdateBlogDto } from './dto/update-blog.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { PaginationDto } from '../../common/pagination/pagination.dto';
import { User } from '../user/entities/user.entity';
import { multerConfig } from '../media/multer.config';

@ApiTags('Blogs')
@ApiBearerAuth('access-token')
@Controller('blogs')
@UseGuards(JwtAuthGuard)
export class BlogController {
  constructor(private readonly blogService: BlogService) {}

  @Post()
  @UseInterceptors(FileInterceptor('coverImage', multerConfig))
  @ApiOperation({ summary: 'Create a blog post with an optional cover image' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['title', 'content', 'category', 'tags'],
      properties: {
        title:      { type: 'string', example: 'My Blog Post' },
        content:    { type: 'string', example: 'Full blog content here...' },
        category:   { type: 'string', example: 'tech' },
        tags:       { type: 'array', items: { type: 'string' }, example: ['nestjs', 'typescript'] },
        coverImage: { type: 'string', format: 'binary' },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Blog created' })
  create(
    @CurrentUser() user: User,
    @Body() dto: CreateBlogDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.blogService.create(dto, user, file);
  }

  @Get()
  @ApiOperation({ summary: 'List blogs (published only for regular users, all for admins)' })
  @ApiQuery({ name: 'page', required: false, example: 1 })
  @ApiQuery({ name: 'limit', required: false, example: 10 })
  @ApiResponse({ status: 200, description: 'Paginated blog list' })
  findAll(@CurrentUser() user: User, @Query() pagination: PaginationDto) {
    return this.blogService.findAll(pagination, user);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single blog with comments and likes count' })
  @ApiParam({ name: 'id', description: 'Blog UUID' })
  @ApiResponse({ status: 200, description: 'Blog found' })
  @ApiResponse({ status: 404, description: 'Blog not found' })
  findOne(@Param('id') id: string) {
    return this.blogService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a blog (author or admin)' })
  @ApiParam({ name: 'id', description: 'Blog UUID' })
  @ApiResponse({ status: 200, description: 'Blog updated' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  update(@Param('id') id: string, @CurrentUser() user: User, @Body() dto: UpdateBlogDto) {
    return this.blogService.update(id, dto, user);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a blog (author or admin)' })
  @ApiParam({ name: 'id', description: 'Blog UUID' })
  @ApiResponse({ status: 200, description: 'Blog deleted' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  remove(@Param('id') id: string, @CurrentUser() user: User) {
    return this.blogService.remove(id, user);
  }

  @Patch(':id/publish')
  @ApiOperation({ summary: 'Publish a blog (author only)' })
  @ApiParam({ name: 'id', description: 'Blog UUID' })
  @ApiResponse({ status: 200, description: 'Blog published' })
  @ApiResponse({ status: 403, description: 'Not the author' })
  publish(@Param('id') id: string, @CurrentUser() user: User) {
    return this.blogService.publish(id, user);
  }

  @Patch(':id/unpublish')
  @ApiOperation({ summary: 'Unpublish a blog (admin only)' })
  @ApiParam({ name: 'id', description: 'Blog UUID' })
  @ApiResponse({ status: 200, description: 'Blog unpublished' })
  @ApiResponse({ status: 403, description: 'Admin access required' })
  unpublish(@Param('id') id: string, @CurrentUser() user: User) {
    return this.blogService.unpublish(id, user);
  }
}
