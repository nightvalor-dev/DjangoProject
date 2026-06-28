import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Comment } from './entities/comment.entity';
import { Blog } from '../blog/entities/blog.entity';
import { User } from '../user/entities/user.entity';
import { UserRole } from '../user/entities/roles';
import { PaginationDto } from '../../common/pagination/pagination.dto';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';

@Injectable()
export class CommentService {
  constructor(
    @InjectRepository(Comment)
    private readonly commentRepo: Repository<Comment>,
    @InjectRepository(Blog)
    private readonly blogRepo: Repository<Blog>,
  ) {}

  async create(blogId: string, user: User, dto: CreateCommentDto): Promise<Comment> {
    const blog = await this.blogRepo.findOne({ where: { id: blogId, isPublished: true } });
    if (!blog) throw new NotFoundException('Blog not found');

    if (dto.parentId) {
      const parent = await this.commentRepo.findOne({ where: { id: dto.parentId, blogId } });
      if (!parent) throw new NotFoundException('Parent comment not found');
    }

    const comment = this.commentRepo.create({
      content: dto.content,
      blogId,
      authorId: user.id,
      parentId: dto.parentId,
    });
    return this.commentRepo.save(comment);
  }

  async findByBlog(blogId: string, pagination: PaginationDto) {
    const { page, limit } = pagination;
    const [data, total] = await this.commentRepo
      .createQueryBuilder('comment')
      .leftJoinAndSelect('comment.author', 'author')
      .leftJoinAndSelect('comment.replies', 'replies')
      .leftJoinAndSelect('replies.author', 'replyAuthor')
      .where('comment.blogId = :blogId', { blogId })
      .andWhere('comment.parentId IS NULL')
      .orderBy('comment.createdAt', 'ASC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async update(id: string, user: User, dto: UpdateCommentDto): Promise<Comment> {
    const comment = await this.commentRepo.findOne({ where: { id } });
    if (!comment) throw new NotFoundException('Comment not found');
    if (comment.authorId !== user.id) throw new ForbiddenException('You can only edit your own comments');
    comment.content = dto.content;
    return this.commentRepo.save(comment);
  }

  async remove(id: string, user: User): Promise<void> {
    const comment = await this.commentRepo.findOne({ where: { id } });
    if (!comment) throw new NotFoundException('Comment not found');
    const isAdminOrOwner =
      comment.authorId === user.id ||
      [UserRole.ADMIN, UserRole.SUPER_ADMIN].includes(user.role);
    if (!isAdminOrOwner) throw new ForbiddenException('You can only delete your own comments');
    await this.commentRepo.remove(comment);
  }
}
