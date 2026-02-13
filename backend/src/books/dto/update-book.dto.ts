import { IsString, IsOptional, MinLength } from 'class-validator';

export class UpdateBookDto {
  @IsString()
  @MinLength(1, { message: 'Title must not be empty' })
  @IsOptional()
  title?: string;

  @IsString()
  @MinLength(1, { message: 'Author must not be empty' })
  @IsOptional()
  author?: string;

  @IsString()
  @IsOptional()
  isbn?: string;

  @IsString()
  @IsOptional()
  category?: string;
}
