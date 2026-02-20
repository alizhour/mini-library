import {
  IsString,
  IsNumber,
  IsOptional,
  Min,
  MinLength,
  IsIn,
} from 'class-validator';
import { INVENTORY_STATUSES } from './create-inventory-item.dto';

export class UpdateInventoryItemDto {
  @IsString()
  @MinLength(1)
  @IsOptional()
  name?: string;

  @IsNumber()
  @Min(0)
  @IsOptional()
  quantity?: number;

  @IsString()
  @MinLength(1)
  @IsOptional()
  category?: string;

  @IsString()
  @IsIn(INVENTORY_STATUSES)
  @IsOptional()
  status?: (typeof INVENTORY_STATUSES)[number];

  @IsNumber()
  @Min(0)
  @IsOptional()
  lowStockThreshold?: number;

  @IsString()
  @IsOptional()
  sku?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  unit?: string;

  @IsString()
  @IsOptional()
  lastRestocked?: string;
}
