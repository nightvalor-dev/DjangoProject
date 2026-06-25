import { Controller, Post, Param, UseGuards } from '@nestjs/common';
import { LikeService } from './like.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User } from '../user/entities/user.entity';

@Controller('blogs/:blogId/likes')
@UseGuards(JwtAuthGuard)
export class LikeController {
  constructor(private readonly likeService: LikeService) {}

  @Post()
  toggle(@Param('blogId') blogId: string, @CurrentUser() user: User) {
    return this.likeService.toggle(blogId, user);
  }
}
