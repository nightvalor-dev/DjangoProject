import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
} from 'typeorm';
import { User } from '../../user/entities/user.entity';
import { Blog } from '../../blog/entities/blog.entity';

@Entity('media')
export class Media {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  filename!: string;

  @Column()
  originalName!: string;

  @Column()
  mimetype!: string;

  @Column()
  size!: number;

  @Column()
  path!: string;

  @Column({ nullable: true })
  blogId?: string;

  @ManyToOne(() => Blog, (blog) => blog.media, { onDelete: 'SET NULL', nullable: true })
  blog?: Blog;

  @Column()
  uploaderId!: string;

  @ManyToOne(() => User, (user) => user.media, { onDelete: 'CASCADE' })
  uploader!: User;

  @CreateDateColumn()
  createdAt!: Date;
}
