import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam, ApiQuery } from '@nestjs/swagger';
import { CommentService } from './comment.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { PaginationDto } from '../../common/pagination/pagination.dto';
import { User } from '../user/entities/user.entity';

@ApiTags('Comments')
@ApiBearerAuth('access-token')
@Controller()
@UseGuards(JwtAuthGuard)
export class CommentController {
  constructor(private readonly commentService: CommentService) {}

  @Post('blogs/:blogId/comments')
  @ApiOperation({ summary: 'Add a comment to a blog (set parentId to reply to a comment)' })
  @ApiParam({ name: 'blogId', description: 'Blog UUID' })
  @ApiResponse({ status: 201, description: 'Comment created' })
  create(
    @Param('blogId') blogId: string,
    @CurrentUser() user: User,
    @Body() dto: CreateCommentDto,
  ) {
    return this.commentService.create(blogId, user, dto);
  }

  @Get('blogs/:blogId/comments')
  @ApiOperation({ summary: 'List top-level comments for a blog (replies are nested)' })
  @ApiParam({ name: 'blogId', description: 'Blog UUID' })
  @ApiQuery({ name: 'page', required: false, example: 1 })
  @ApiQuery({ name: 'limit', required: false, example: 10 })
  @ApiResponse({ status: 200, description: 'Paginated comments' })
  findByBlog(@Param('blogId') blogId: string, @Query() pagination: PaginationDto) {
    return this.commentService.findByBlog(blogId, pagination);
  }

  @Patch('comments/:id')
  @ApiOperation({ summary: 'Update a comment (author only)' })
  @ApiParam({ name: 'id', description: 'Comment UUID' })
  @ApiResponse({ status: 200, description: 'Comment updated' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  update(@Param('id') id: string, @CurrentUser() user: User, @Body() dto: UpdateCommentDto) {
    return this.commentService.update(id, user, dto);
  }

  @Delete('comments/:id')
  @ApiOperation({ summary: 'Delete a comment (author or admin)' })
  @ApiParam({ name: 'id', description: 'Comment UUID' })
  @ApiResponse({ status: 200, description: 'Comment deleted' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  remove(@Param('id') id: string, @CurrentUser() user: User) {
    return this.commentService.remove(id, user);
  }
}
