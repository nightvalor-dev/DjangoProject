import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Like } from './entities/like.entity';
import { Blog } from '../blog/entities/blog.entity';
import { User } from '../user/entities/user.entity';

@Injectable()
export class LikeService {
  constructor(
    @InjectRepository(Like)
    private readonly likeRepo: Repository<Like>,
    @InjectRepository(Blog)
    private readonly blogRepo: Repository<Blog>,
  ) {}

  async toggle(blogId: string, user: User): Promise<{ liked: boolean; likesCount: number }> {
    const blog = await this.blogRepo.findOne({ where: { id: blogId, isPublished: true } });
    if (!blog) throw new NotFoundException('Blog not found');

    const existing = await this.likeRepo.findOne({ where: { blogId, userId: user.id } });
    if (existing) {
      await this.likeRepo.remove(existing);
    } else {
      await this.likeRepo.save(this.likeRepo.create({ blogId, userId: user.id }));
    }

    const likesCount = await this.likeRepo.count({ where: { blogId } });
    return { liked: !existing, likesCount };
  }
}
