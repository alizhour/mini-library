import {
  IsString,
  IsNumber,
  IsOptional,
  Min,
  MinLength,
  IsIn,
} from 'class-validator';

export const INVENTORY_STATUSES = [
  'in_stock',
  'low_stock',
  'ordered',
  'discontinued',
] as const;

export class CreateInventoryItemDto {
  @IsString()
  @MinLength(1, { message: 'Name is required' })
  name: string;

  @IsNumber()
  @Min(0)
  quantity: number;

  @IsString()
  @MinLength(1, { message: 'Category is required' })
  category: string;

  @IsString()
  @IsIn(INVENTORY_STATUSES)
  status: (typeof INVENTORY_STATUSES)[number];

  @IsNumber()
  @Min(0)
  lowStockThreshold: number;

  @IsString()
  @IsOptional()
  sku?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  unit?: string;
}
