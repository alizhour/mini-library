import { Injectable, NotFoundException } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import {
  DEFAULT_INVENTORY,
  type InventoryItem,
  type InventoryStatus,
} from './inventory-item.interface';

const INVENTORY_JSON_PATH = path.join(
  process.cwd(),
  'src',
  'dummy-data',
  'inventory.json',
);

@Injectable()
export class InventoryService {
  private items: InventoryItem[] = this.load();

  private load(): InventoryItem[] {
    try {
      const raw = fs.readFileSync(INVENTORY_JSON_PATH, 'utf-8');
      const parsed = JSON.parse(raw) as InventoryItem[];
      return Array.isArray(parsed) ? parsed : [...DEFAULT_INVENTORY];
    } catch {
      return DEFAULT_INVENTORY.map((i) => ({ ...i }));
    }
  }

  private persist(): void {
    try {
      const dir = path.dirname(INVENTORY_JSON_PATH);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(
        INVENTORY_JSON_PATH,
        JSON.stringify(this.items, null, 2),
        'utf-8',
      );
    } catch (err) {
      console.error('Failed to persist inventory to', INVENTORY_JSON_PATH, err);
    }
  }

  private nextId(): string {
    const ids = this.items
      .map((i) => parseInt(i.id, 10))
      .filter((n) => !Number.isNaN(n));
    return String((ids.length ? Math.max(...ids) : 0) + 1);
  }

  private normalizeStatus(item: InventoryItem): InventoryStatus {
    if (item.status === 'discontinued') return 'discontinued';
    if (item.quantity <= 0) return 'ordered';
    if (item.quantity <= item.lowStockThreshold) return 'low_stock';
    return 'in_stock';
  }

  findAll(filters: {
    search?: string;
    category?: string;
    status?: InventoryStatus;
  }): InventoryItem[] {
    let list = this.items;
    const q = filters.search?.toLowerCase().trim();
    if (q) {
      list = list.filter(
        (i) =>
          i.name.toLowerCase().includes(q) ||
          (i.sku ?? '').toLowerCase().includes(q) ||
          i.category.toLowerCase().includes(q) ||
          (i.description ?? '').toLowerCase().includes(q),
      );
    }
    if (filters.category?.trim()) {
      list = list.filter(
        (i) => i.category.toLowerCase() === filters.category!.toLowerCase(),
      );
    }
    if (filters.status?.trim()) {
      list = list.filter((i) => i.status === filters.status);
    }
    return list;
  }

  findOne(id: string): InventoryItem {
    const item = this.items.find((i) => i.id === id);
    if (!item) throw new NotFoundException('Inventory item not found');
    return item;
  }

  create(dto: {
    name: string;
    quantity: number;
    category: string;
    status: InventoryStatus;
    lowStockThreshold: number;
    sku?: string;
    description?: string;
    unit?: string;
  }): InventoryItem {
    const now = new Date().toISOString();
    let status = dto.status;
    if (dto.quantity <= 0) status = 'ordered';
    else if (dto.quantity <= dto.lowStockThreshold) status = 'low_stock';
    else if (status !== 'discontinued') status = 'in_stock';

    const item: InventoryItem = {
      id: this.nextId(),
      name: dto.name.trim(),
      quantity: dto.quantity,
      category: dto.category.trim(),
      status,
      lowStockThreshold: dto.lowStockThreshold,
      sku: dto.sku?.trim(),
      description: dto.description?.trim(),
      unit: dto.unit?.trim() ?? 'units',
      updatedAt: now,
    };
    this.items.push(item);
    this.persist();
    return item;
  }

  update(
    id: string,
    dto: Partial<{
      name: string;
      quantity: number;
      category: string;
      status: InventoryStatus;
      lowStockThreshold: number;
      sku: string;
      description: string;
      unit: string;
      lastRestocked: string;
    }>,
  ): InventoryItem {
    const item = this.findOne(id);
    if (dto.name !== undefined) item.name = dto.name.trim();
    if (dto.quantity !== undefined) item.quantity = dto.quantity;
    if (dto.category !== undefined) item.category = dto.category.trim();
    if (dto.lowStockThreshold !== undefined)
      item.lowStockThreshold = dto.lowStockThreshold;
    if (dto.sku !== undefined) item.sku = dto.sku?.trim();
    if (dto.description !== undefined)
      item.description = dto.description?.trim();
    if (dto.unit !== undefined) item.unit = dto.unit?.trim() ?? 'units';
    if (dto.lastRestocked !== undefined)
      item.lastRestocked = dto.lastRestocked || undefined;
    if (dto.status !== undefined) item.status = dto.status;
    else item.status = this.normalizeStatus(item);
    item.updatedAt = new Date().toISOString();
    this.persist();
    return item;
  }

  remove(id: string): void {
    const index = this.items.findIndex((i) => i.id === id);
    if (index === -1) throw new NotFoundException('Inventory item not found');
    this.items.splice(index, 1);
    this.persist();
  }

  restock(
    id: string,
    dto: { quantityToAdd: number; lastRestocked?: string },
  ): InventoryItem {
    const item = this.findOne(id);
    if (item.status === 'discontinued')
      throw new NotFoundException('Cannot restock a discontinued item');
    item.quantity += dto.quantityToAdd;
    item.lastRestocked =
      dto.lastRestocked ?? new Date().toISOString().slice(0, 10);
    item.status = this.normalizeStatus(item);
    item.updatedAt = new Date().toISOString();
    this.persist();
    return item;
  }

  getStats(): {
    totalItems: number;
    inStock: number;
    lowStock: number;
    ordered: number;
    discontinued: number;
    byCategory: { name: string; count: number; fill: string }[];
  } {
    const totalItems = this.items.length;
    const inStock = this.items.filter((i) => i.status === 'in_stock').length;
    const lowStock = this.items.filter((i) => i.status === 'low_stock').length;
    const ordered = this.items.filter((i) => i.status === 'ordered').length;
    const discontinued = this.items.filter(
      (i) => i.status === 'discontinued',
    ).length;

    const categoryCounts = new Map<string, number>();
    const colors: Record<string, string> = {
      Electronics: '#1976d2',
      Furniture: '#2e7d32',
      Office: '#ed6c02',
      Supplies: '#9c27b0',
      General: '#757575',
    };
    for (const i of this.items) {
      const cat = i.category?.trim() || 'General';
      categoryCounts.set(cat, (categoryCounts.get(cat) ?? 0) + 1);
    }
    const byCategory = Array.from(categoryCounts.entries())
      .map(([name, count]) => ({
        name,
        count,
        fill: colors[name] ?? '#757575',
      }))
      .sort((a, b) => b.count - a.count);

    return {
      totalItems,
      inStock,
      lowStock,
      ordered,
      discontinued,
      byCategory,
    };
  }

  /**
   * AI-style feature: suggest items to reorder (low stock or out of stock, not discontinued).
   */
  getReorderSuggestions(): {
    itemId: string;
    name: string;
    currentQuantity: number;
    threshold: number;
    suggestedOrderQuantity: number;
    reason: string;
    priority: 'high' | 'medium' | 'low';
  }[] {
    const suggestions: {
      itemId: string;
      name: string;
      currentQuantity: number;
      threshold: number;
      suggestedOrderQuantity: number;
      reason: string;
      priority: 'high' | 'medium' | 'low';
    }[] = [];

    for (const item of this.items) {
      if (item.status === 'discontinued') continue;
      const needMore = item.quantity <= item.lowStockThreshold;
      if (!needMore) continue;

      const suggestedOrderQuantity = Math.max(
        item.lowStockThreshold * 2 - item.quantity,
        item.lowStockThreshold + 5,
      );
      const priority: 'high' | 'medium' | 'low' =
        item.quantity <= 0
          ? 'high'
          : item.quantity <= item.lowStockThreshold / 2
            ? 'medium'
            : 'low';
      const reason =
        item.quantity <= 0
          ? 'Out of stock'
          : `Below threshold (${item.lowStockThreshold} ${item.unit ?? 'units'})`;

      suggestions.push({
        itemId: item.id,
        name: item.name,
        currentQuantity: item.quantity,
        threshold: item.lowStockThreshold,
        suggestedOrderQuantity,
        reason,
        priority,
      });
    }

    suggestions.sort((a, b) => {
      const order = { high: 0, medium: 1, low: 2 };
      return order[a.priority] - order[b.priority];
    });
    return suggestions;
  }
}
