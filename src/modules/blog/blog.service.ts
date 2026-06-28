import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Blog } from './entities/blog.entity';
import { Tag } from '../tag/entities/tag.entity';
import { Category } from '../category/entities/category.entity';
import { Like } from '../like/entities/like.entity';
import { User } from '../user/entities/user.entity';
import { UserRole } from '../user/entities/roles';
import { PaginationDto } from '../../common/pagination/pagination.dto';
import { CreateBlogDto } from './dto/create-blog.dto';
import { UpdateBlogDto } from './dto/update-blog.dto';
import { MediaService } from '../media/media.service';

const ADMIN_ROLES = [UserRole.ADMIN, UserRole.SUPER_ADMIN];

@Injectable()
export class BlogService {
  constructor(
    @InjectRepository(Blog)
    private readonly blogRepo: Repository<Blog>,
    @InjectRepository(Tag)
    private readonly tagRepo: Repository<Tag>,
    @InjectRepository(Category)
    private readonly categoryRepo: Repository<Category>,
    @InjectRepository(Like)
    private readonly likeRepo: Repository<Like>,
    private readonly mediaService: MediaService,
  ) {}

  async create(dto: CreateBlogDto, user: User, file?: Express.Multer.File): Promise<Blog> {
    const category = await this.categoryRepo.findOne({ where: { name: dto.category } });
    if (!category) throw new NotFoundException('Category not found');

    const uniqueTagNames = [...new Set(dto.tags)];
    const tags = await this.tagRepo.findBy({ name: In(uniqueTagNames) });
    if (tags.length !== uniqueTagNames.length) throw new NotFoundException('One or more tags not found');

    const blog = this.blogRepo.create({
      title: dto.title,
      content: dto.content,
      authorId: user.id,
      categoryId: category.id,
      tags,
    });
    const saved = await this.blogRepo.save(blog);

    if (file) {
      const media = await this.mediaService.upload(file, { blogId: saved.id }, user);
      await this.blogRepo.update(saved.id, { coverImageId: media.id });
      saved.coverImageId = media.id;
      saved.coverImage = media;
    }

    return saved;
  }

  async findAll(pagination: PaginationDto, user: User) {
    const { page, limit } = pagination;
    const qb = this.blogRepo
      .createQueryBuilder('blog')
      .leftJoinAndSelect('blog.author', 'author')
      .leftJoinAndSelect('blog.category', 'category')
      .leftJoinAndSelect('blog.tags', 'tags')
      .loadRelationIdAndMap('blog.likeIds', 'blog.likes')
      .loadRelationIdAndMap('blog.commentIds', 'blog.comments')
      .orderBy('blog.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    if (!ADMIN_ROLES.includes(user.role)) {
      qb.where('blog.isPublished = true');
    }

    const [blogs, total] = await qb.getManyAndCount();

    const data = blogs.map((blog) => {
      const b = blog as Blog & { likeIds: string[]; commentIds: string[] };
      return {
        ...blog,
        likesCount: b.likeIds?.length ?? 0,
        commentsCount: b.commentIds?.length ?? 0,
        likeIds: undefined,
        commentIds: undefined,
      };
    });

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: string) {
    const blog = await this.blogRepo
      .createQueryBuilder('blog')
      .leftJoinAndSelect('blog.author', 'author')
      .leftJoinAndSelect('blog.category', 'category')
      .leftJoinAndSelect('blog.tags', 'tags')
      .leftJoinAndSelect('blog.comments', 'comments', 'comments.parentId IS NULL')
      .leftJoinAndSelect('comments.author', 'commentAuthor')
      .leftJoinAndSelect('comments.replies', 'replies')
      .leftJoinAndSelect('replies.author', 'replyAuthor')
      .where('blog.id = :id', { id })
      .getOne();

    if (!blog) throw new NotFoundException('Blog not found');

    const likesCount = await this.likeRepo.count({ where: { blogId: id } });
    return { ...blog, likesCount };
  }

  async update(id: string, dto: UpdateBlogDto, user: User): Promise<Blog> {
    const blog = await this.blogRepo.findOne({ where: { id }, relations: { tags: true } });
    if (!blog) throw new NotFoundException('Blog not found');
    if (blog.authorId !== user.id && !ADMIN_ROLES.includes(user.role)) {
      throw new ForbiddenException('You can only edit your own blogs');
    }

    if (dto.category !== undefined) {
      const category = await this.categoryRepo.findOne({ where: { name: dto.category } });
      if (!category) throw new NotFoundException('Category not found');
      blog.categoryId = category.id;
    }

    if (dto.tags !== undefined) {
      const uniqueTagNames = [...new Set(dto.tags)];
      const tags = await this.tagRepo.findBy({ name: In(uniqueTagNames) });
      if (tags.length !== uniqueTagNames.length) throw new NotFoundException('One or more tags not found');
      blog.tags = tags;
    }

    if (dto.title !== undefined) blog.title = dto.title;
    if (dto.content !== undefined) blog.content = dto.content;

    return this.blogRepo.save(blog);
  }

  async remove(id: string, user: User): Promise<void> {
    const blog = await this.blogRepo.findOne({ where: { id } });
    if (!blog) throw new NotFoundException('Blog not found');
    if (blog.authorId !== user.id && !ADMIN_ROLES.includes(user.role)) {
      throw new ForbiddenException('You can only delete your own blogs');
    }
    await this.blogRepo.remove(blog);
  }

  async publish(id: string, user: User): Promise<Blog> {
    const blog = await this.blogRepo.findOne({ where: { id } });
    if (!blog) throw new NotFoundException('Blog not found');
    if (blog.authorId !== user.id) throw new ForbiddenException('You can only publish your own blogs');
    blog.isPublished = true;
    return this.blogRepo.save(blog);
  }

  async unpublish(id: string, user: User): Promise<Blog> {
    if (!ADMIN_ROLES.includes(user.role)) throw new ForbiddenException('Admin access required');
    const blog = await this.blogRepo.findOne({ where: { id } });
    if (!blog) throw new NotFoundException('Blog not found');
    blog.isPublished = false;
    return this.blogRepo.save(blog);
  }
}
