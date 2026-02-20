import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { InventoryService } from './inventory.service';
import { CreateInventoryItemDto } from './dto/create-inventory-item.dto';
import { UpdateInventoryItemDto } from './dto/update-inventory-item.dto';
import { RestockDto } from './dto/restock.dto';

@Controller('inventory')
@UseGuards(JwtAuthGuard)
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Get()
  findAll(
    @Query('search') search?: string,
    @Query('category') category?: string,
    @Query('status') status?: string,
  ) {
    return this.inventoryService.findAll({
      search,
      category: category || undefined,
      status: status as
        | 'in_stock'
        | 'low_stock'
        | 'ordered'
        | 'discontinued'
        | undefined,
    });
  }

  @Get('stats')
  getStats() {
    return this.inventoryService.getStats();
  }

  @Get('ai/reorder-suggestions')
  getReorderSuggestions() {
    return this.inventoryService.getReorderSuggestions();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.inventoryService.findOne(id);
  }

  @Post()
  @UseGuards(RolesGuard)
  @Roles('admin')
  create(@Body() dto: CreateInventoryItemDto) {
    return this.inventoryService.create({
      name: dto.name,
      quantity: dto.quantity,
      category: dto.category,
      status: dto.status,
      lowStockThreshold: dto.lowStockThreshold,
      sku: dto.sku,
      description: dto.description,
      unit: dto.unit,
    });
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles('admin')
  update(@Param('id') id: string, @Body() dto: UpdateInventoryItemDto) {
    return this.inventoryService.update(id, dto);
  }

  @Patch(':id/restock')
  @UseGuards(RolesGuard)
  @Roles('admin')
  restock(@Param('id') id: string, @Body() dto: RestockDto) {
    return this.inventoryService.restock(id, {
      quantityToAdd: dto.quantityToAdd,
      lastRestocked: dto.lastRestocked,
    });
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles('admin')
  remove(@Param('id') id: string) {
    this.inventoryService.remove(id);
    return { success: true };
  }
}
