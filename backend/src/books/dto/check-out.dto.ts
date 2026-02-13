import { IsString, IsOptional, IsDateString, MinLength } from 'class-validator';

export class CheckOutDto {
  @IsString()
  @MinLength(1, { message: 'Borrower name is required' })
  borrowedBy: string;

  @IsString()
  @MinLength(1, { message: 'Borrower phone is required' })
  borrowedByPhone: string;

  @IsDateString()
  @IsOptional()
  dueDate?: string;
}
