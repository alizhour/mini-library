import { api } from "@/lib/axios";
import type {
  InventoryItem,
  CreateInventoryItemDto,
  UpdateInventoryItemDto,
  InventoryStats,
  ReorderSuggestion,
} from "@/types/inventory";

const BASE = "/inventory";

export async function fetchInventory(filters?: {
  search?: string;
  category?: string;
  status?: string;
}): Promise<InventoryItem[]> {
  const { data } = await api.get<InventoryItem[]>(BASE, {
    params: filters ?? undefined,
  });
  return data;
}

export async function fetchInventoryStats(): Promise<InventoryStats> {
  const { data } = await api.get<InventoryStats>(`${BASE}/stats`);
  return data;
}

export async function fetchReorderSuggestions(): Promise<ReorderSuggestion[]> {
  const { data } = await api.get<ReorderSuggestion[]>(
    `${BASE}/ai/reorder-suggestions`
  );
  return data;
}

export async function fetchInventoryItem(id: string): Promise<InventoryItem> {
  const { data } = await api.get<InventoryItem>(`${BASE}/${id}`);
  return data;
}

export async function createInventoryItem(
  dto: CreateInventoryItemDto
): Promise<InventoryItem> {
  const { data } = await api.post<InventoryItem>(BASE, dto);
  return data;
}

export async function updateInventoryItem(
  id: string,
  dto: UpdateInventoryItemDto
): Promise<InventoryItem> {
  const { data } = await api.patch<InventoryItem>(`${BASE}/${id}`, dto);
  return data;
}

export async function deleteInventoryItem(id: string): Promise<void> {
  await api.delete(`${BASE}/${id}`);
}

export async function restockInventoryItem(
  id: string,
  body: { quantityToAdd: number; lastRestocked?: string }
): Promise<InventoryItem> {
  const { data } = await api.patch<InventoryItem>(`${BASE}/${id}/restock`, body);
  return data;
}
