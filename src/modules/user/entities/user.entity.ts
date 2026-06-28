import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, OneToMany, Index} from 'typeorm';
import { UserRole } from './roles';
import { Blog } from '../../blog/entities/blog.entity';
import { Comment } from '../../comment/entities/comment.entity';
import { Like } from '../../like/entities/like.entity';
import { Media } from '../../media/entities/media.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index({ unique: true })
  @Column({ type: 'varchar', length: 100 })
  email!: string;

  @Index({ unique: true })
  @Column({ type: 'varchar', length: 30 })
  username!: string;

  @Column({ type: 'varchar', length: 15 })
  firstName!: string;

  @Column({ type: 'varchar', length: 15 })
  lastName!: string;

  @Column({ type: 'boolean', default: true })
  isActive!: boolean;

  @Column({ type: 'varchar', select: false })
  password!: string;

  @Column({ type: 'enum', enum: UserRole, default: UserRole.USER })
  role!: UserRole;

  @Index()
  @Column({ type: 'varchar', nullable: true, select: false })
  resetPasswordToken!: string | null;

  @Column({ type: 'timestamptz', nullable: true, select: false })
  resetPasswordExpiry!: Date | null;

  @Column({ type: 'text', nullable: true, select: false })
  refreshToken!: string | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @OneToMany(() => Blog, (blog) => blog.author)
  blogs!: Blog[];

  @OneToMany(() => Comment, (comment) => comment.author)
  comments!: Comment[];

  @OneToMany(() => Like, (like) => like.user)
  likes!: Like[];

  @OneToMany(() => Media, (media) => media.uploader)
  media!: Media[];
}