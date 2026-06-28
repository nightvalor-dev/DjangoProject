import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, ManyToMany, OneToMany, JoinTable, CreateDateColumn,
  UpdateDateColumn, Index} from 'typeorm';
  
import { User } from '../../user/entities/user.entity';
import { Category } from '../../category/entities/category.entity';
import { Tag } from '../../tag/entities/tag.entity';
import { Comment } from '../../comment/entities/comment.entity';
import { Like } from '../../like/entities/like.entity';
import { Media } from '../../media/entities/media.entity';


@Entity('blogs')
export class Blog {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 200 })
  title!: string;

  @Column({ type: 'text' })
  content!: string;

  @ManyToOne(() => User, (user) => user.blogs, { onDelete: 'CASCADE' })
  author!: User;

  @Column()
  authorId!: string;

  @ManyToOne(() => Category, (category) => category.blogs, {
    onDelete: 'SET NULL',
    nullable: true,
  })
  category?: Category;

  @Column({ nullable: true })
  categoryId?: string;

  @ManyToMany(() => Tag, (tag) => tag.blogs)
  @JoinTable({
    name: 'blog_tags',
    joinColumn: { name: 'blogId', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'tagId', referencedColumnName: 'id' },
  })
  tags!: Tag[];

  @OneToMany(() => Comment, (comment) => comment.blog)
  comments!: Comment[];

  @OneToMany(() => Like, (like) => like.blog)
  likes!: Like[];

  @OneToMany(() => Media, (media) => media.blog)
  media!: Media[];

  @Column({ nullable: true })
  coverImageId?: string;

  @ManyToOne(() => Media, { nullable: true, onDelete: 'SET NULL', eager: false })
  coverImage?: Media;

  @Index()
  @Column({ default: false })
  isPublished!: boolean;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}