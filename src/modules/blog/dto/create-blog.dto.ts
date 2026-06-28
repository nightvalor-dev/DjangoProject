import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, IsArray, ArrayNotEmpty, ArrayMaxSize, MinLength, MaxLength } from 'class-validator';

export class CreateBlogDto {
  @ApiProperty({ example: 'My First Blog Post', minLength: 3, maxLength: 200 })
  @IsNotEmpty()
  @IsString()
  @MinLength(3)
  @MaxLength(200)
  title!: string;

  @ApiProperty({ example: 'This is the full blog content...', minLength: 20 })
  @IsNotEmpty()
  @IsString()
  @MinLength(20)
  content!: string;

  @ApiProperty({ example: 'tech', minLength: 2, maxLength: 20 })
  @IsNotEmpty()
  @IsString()
  @MinLength(2)
  @MaxLength(20)
  category!: string;

  @ApiProperty({ example: ['nestjs', 'typescript'], type: [String], maxItems: 10 })
  @Transform(({ value }) => {
    if (Array.isArray(value)) return value;
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [value];
    } catch {
      return [value];
    }
  })
  @IsArray()
  @ArrayNotEmpty()
  @ArrayMaxSize(10)
  @IsString({ each: true })
  tags!: string[];
}
