import { Controller, Post, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { LikeService } from './like.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User } from '../user/entities/user.entity';

@ApiTags('Likes')
@ApiBearerAuth('access-token')
@Controller('blogs/:blogId/likes')
@UseGuards(JwtAuthGuard)
export class LikeController {
  constructor(private readonly likeService: LikeService) {}

  @Post()
  @ApiOperation({ summary: 'Toggle like on a blog (like if not liked, unlike if already liked)' })
  @ApiParam({ name: 'blogId', description: 'Blog UUID' })
  @ApiResponse({ status: 201, description: 'Like toggled' })
  toggle(@Param('blogId') blogId: string, @CurrentUser() user: User) {
    return this.likeService.toggle(blogId, user);
  }
}
