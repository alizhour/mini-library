export type InventoryStatus =
  | "in_stock"
  | "low_stock"
  | "ordered"
  | "discontinued";

export interface InventoryItem {
  id: string;
  name: string;
  quantity: number;
  category: string;
  status: InventoryStatus;
  sku?: string;
  description?: string;
  lowStockThreshold: number;
  unit?: string;
  lastRestocked?: string;
  updatedAt: string;
}

export interface CreateInventoryItemDto {
  name: string;
  quantity: number;
  category: string;
  status: InventoryStatus;
  lowStockThreshold: number;
  sku?: string;
  description?: string;
  unit?: string;
}

export interface UpdateInventoryItemDto {
  name?: string;
  quantity?: number;
  category?: string;
  status?: InventoryStatus;
  lowStockThreshold?: number;
  sku?: string;
  description?: string;
  unit?: string;
  lastRestocked?: string;
}

export interface InventoryStats {
  totalItems: number;
  inStock: number;
  lowStock: number;
  ordered: number;
  discontinued: number;
  byCategory: { name: string; count: number; fill: string }[];
}

export interface ReorderSuggestion {
  itemId: string;
  name: string;
  currentQuantity: number;
  threshold: number;
  suggestedOrderQuantity: number;
  reason: string;
  priority: "high" | "medium" | "low";
}
