import * as fs from 'fs';
import {
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Media } from './entities/media.entity';
import { UploadMediaDto } from './dto/create-media.dto';
import { UpdateMediaDto } from './dto/update-media.dto';
import { User } from '../user/entities/user.entity';
import { UserRole } from '../user/entities/roles';

const ADMIN_ROLES = [UserRole.ADMIN, UserRole.SUPER_ADMIN];

@Injectable()
export class MediaService {
  private readonly logger = new Logger(MediaService.name);

  constructor(
    @InjectRepository(Media)
    private readonly mediaRepo: Repository<Media>,
  ) {}

  async upload(file: Express.Multer.File, dto: UploadMediaDto, user: User): Promise<Media> {
    const media = this.mediaRepo.create({
      filename: file.filename,
      originalName: file.originalname,
      mimetype: file.mimetype,
      size: file.size,
      path: file.path,
      uploaderId: user.id,
      blogId: dto.blogId,
    });
    return this.mediaRepo.save(media);
  }

  async findAll(user: User): Promise<Media[]> {
    const isAdmin = ADMIN_ROLES.includes(user.role);
    return this.mediaRepo.find({
      where: isAdmin ? {} : { uploaderId: user.id },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Media> {
    const media = await this.mediaRepo.findOne({ where: { id } });
    if (!media) throw new NotFoundException('Media not found');
    return media;
  }

  async update(id: string, dto: UpdateMediaDto, user: User): Promise<Media> {
    const media = await this.findOne(id);
    const isAdmin = ADMIN_ROLES.includes(user.role);
    if (media.uploaderId !== user.id && !isAdmin) {
      throw new ForbiddenException('You can only update your own media');
    }
    Object.assign(media, dto);
    return this.mediaRepo.save(media);
  }

  async remove(id: string, user: User): Promise<{ message: string }> {
    const media = await this.findOne(id);
    const isAdmin = ADMIN_ROLES.includes(user.role);
    if (media.uploaderId !== user.id && !isAdmin) {
      throw new ForbiddenException('You can only delete your own media');
    }
    try {
      fs.unlinkSync(media.path);
    } catch (err) {
      this.logger.warn(`Could not delete file ${media.path}: ${err.message}`);
    }
    await this.mediaRepo.remove(media);
    return { message: 'Media deleted' };
  }
}
