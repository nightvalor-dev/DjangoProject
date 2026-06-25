import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards } from '@nestjs/common';
import { CommentService } from './comment.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { User } from '../user/entities/user.entity';

@Controller()
@UseGuards(JwtAuthGuard)
export class CommentController {
  constructor(private readonly commentService: CommentService) {}

  @Post('blogs/:blogId/comments')
  create(
    @Param('blogId') blogId: string,
    @CurrentUser() user: User,
    @Body() dto: CreateCommentDto,
  ) {
    return this.commentService.create(blogId, user, dto);
  }

  @Get('blogs/:blogId/comments')
  findByBlog(@Param('blogId') blogId: string, @Query() pagination: PaginationDto) {
    return this.commentService.findByBlog(blogId, pagination);
  }

  @Patch('comments/:id')
  update(@Param('id') id: string, @CurrentUser() user: User, @Body() dto: UpdateCommentDto) {
    return this.commentService.update(id, user, dto);
  }

  @Delete('comments/:id')
  remove(@Param('id') id: string, @CurrentUser() user: User) {
    return this.commentService.remove(id, user);
  }
}
