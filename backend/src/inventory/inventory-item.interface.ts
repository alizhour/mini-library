/**
 * Inventory item. Live data is persisted in dummy-data/inventory.json
 * (read/written by InventoryService), same pattern as books.json for books.
 * Status: in_stock | low_stock | ordered | discontinued
 */
export type InventoryStatus =
  | 'in_stock'
  | 'low_stock'
  | 'ordered'
  | 'discontinued';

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

const now = () => new Date().toISOString();

export const DEFAULT_INVENTORY: InventoryItem[] = [
  {
    id: '1',
    name: 'Laptop Stand',
    quantity: 45,
    category: 'Electronics',
    status: 'in_stock',
    sku: 'ELEC-LS-001',
    lowStockThreshold: 10,
    unit: 'units',
    updatedAt: now(),
  },
  {
    id: '2',
    name: 'USB-C Hub',
    quantity: 8,
    category: 'Electronics',
    status: 'low_stock',
    sku: 'ELEC-HUB-002',
    lowStockThreshold: 15,
    unit: 'units',
    lastRestocked: '2025-02-01',
    updatedAt: now(),
  },
  {
    id: '3',
    name: 'Office Chair',
    quantity: 0,
    category: 'Furniture',
    status: 'ordered',
    sku: 'FURN-CHAIR-001',
    lowStockThreshold: 5,
    unit: 'units',
    updatedAt: now(),
  },
  {
    id: '4',
    name: 'Wireless Mouse',
    quantity: 120,
    category: 'Electronics',
    status: 'in_stock',
    sku: 'ELEC-MOUSE-003',
    lowStockThreshold: 20,
    unit: 'units',
    updatedAt: now(),
  },
  {
    id: '5',
    name: 'Legacy Keyboard v1',
    quantity: 3,
    category: 'Electronics',
    status: 'discontinued',
    sku: 'ELEC-KB-OLD',
    lowStockThreshold: 0,
    unit: 'units',
    updatedAt: now(),
  },
];
