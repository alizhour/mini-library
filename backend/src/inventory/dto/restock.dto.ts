import { IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class RestockDto {
  @IsNumber()
  @Min(1, { message: 'Quantity to add must be at least 1' })
  quantityToAdd: number;

  @IsString()
  @IsOptional()
  lastRestocked?: string; // YYYY-MM-DD
}
