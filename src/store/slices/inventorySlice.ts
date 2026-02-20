import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import type {
  InventoryItem,
  InventoryStats,
  ReorderSuggestion,
  CreateInventoryItemDto,
  UpdateInventoryItemDto,
} from "@/types/inventory";
import * as inventoryApi from "@/lib/api/inventory.api";

export const fetchInventory = createAsyncThunk(
  "inventory/fetch",
  async (
    filters: { search?: string; category?: string; status?: string } | void,
    { rejectWithValue }
  ) => {
    try {
      return await inventoryApi.fetchInventory(filters ?? undefined);
    } catch (e) {
      return rejectWithValue(e);
    }
  }
);

export const fetchInventoryStats = createAsyncThunk(
  "inventory/fetchStats",
  async (_, { rejectWithValue }) => {
    try {
      return await inventoryApi.fetchInventoryStats();
    } catch (e) {
      return rejectWithValue(e);
    }
  }
);

export const fetchReorderSuggestions = createAsyncThunk(
  "inventory/fetchReorderSuggestions",
  async (_, { rejectWithValue }) => {
    try {
      return await inventoryApi.fetchReorderSuggestions();
    } catch (e) {
      return rejectWithValue(e);
    }
  }
);

export const createInventoryItem = createAsyncThunk(
  "inventory/create",
  async (dto: CreateInventoryItemDto, { rejectWithValue }) => {
    try {
      return await inventoryApi.createInventoryItem(dto);
    } catch (e) {
      return rejectWithValue(e);
    }
  }
);

export const updateInventoryItem = createAsyncThunk(
  "inventory/update",
  async (
    { id, dto }: { id: string; dto: UpdateInventoryItemDto },
    { rejectWithValue }
  ) => {
    try {
      return await inventoryApi.updateInventoryItem(id, dto);
    } catch (e) {
      return rejectWithValue(e);
    }
  }
);

export const deleteInventoryItem = createAsyncThunk(
  "inventory/delete",
  async (id: string, { rejectWithValue }) => {
    try {
      await inventoryApi.deleteInventoryItem(id);
      return id;
    } catch (e) {
      return rejectWithValue(e);
    }
  }
);

export const restockInventoryItem = createAsyncThunk(
  "inventory/restock",
  async (
    {
      id,
      body,
    }: { id: string; body: { quantityToAdd: number; lastRestocked?: string } },
    { rejectWithValue }
  ) => {
    try {
      return await inventoryApi.restockInventoryItem(id, body);
    } catch (e) {
      return rejectWithValue(e);
    }
  }
);

interface InventoryState {
  items: InventoryItem[];
  stats: InventoryStats | null;
  reorderSuggestions: ReorderSuggestion[];
  loading: boolean;
  statsLoading: boolean;
  suggestionsLoading: boolean;
  error: string | null;
}

const initialState: InventoryState = {
  items: [],
  stats: null,
  reorderSuggestions: [],
  loading: false,
  statsLoading: false,
  suggestionsLoading: false,
  error: null,
};

const inventorySlice = createSlice({
  name: "inventory",
  initialState,
  reducers: {
    clearInventoryError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchInventory.pending, (s) => {
        s.loading = true;
        s.error = null;
      })
      .addCase(fetchInventory.fulfilled, (s, a) => {
        s.loading = false;
        s.items = a.payload;
      })
      .addCase(fetchInventory.rejected, (s) => {
        s.loading = false;
        s.error = "Failed to load inventory.";
      })
      .addCase(fetchInventoryStats.pending, (s) => {
        s.statsLoading = true;
      })
      .addCase(fetchInventoryStats.fulfilled, (s, a) => {
        s.statsLoading = false;
        s.stats = a.payload;
      })
      .addCase(fetchInventoryStats.rejected, (s) => {
        s.statsLoading = false;
      })
      .addCase(fetchReorderSuggestions.pending, (s) => {
        s.suggestionsLoading = true;
      })
      .addCase(fetchReorderSuggestions.fulfilled, (s, a) => {
        s.suggestionsLoading = false;
        s.reorderSuggestions = a.payload;
      })
      .addCase(fetchReorderSuggestions.rejected, (s) => {
        s.suggestionsLoading = false;
      })
      .addCase(createInventoryItem.fulfilled, (s, a) => {
        s.items.push(a.payload);
      })
      .addCase(createInventoryItem.rejected, (s) => {
        s.error = "Failed to add item.";
      })
      .addCase(updateInventoryItem.fulfilled, (s, a) => {
        const i = s.items.findIndex((it) => it.id === a.payload.id);
        if (i !== -1) s.items[i] = a.payload;
      })
      .addCase(updateInventoryItem.rejected, (s) => {
        s.error = "Failed to update item.";
      })
      .addCase(deleteInventoryItem.fulfilled, (s, a) => {
        s.items = s.items.filter((it) => it.id !== a.payload);
      })
      .addCase(deleteInventoryItem.rejected, (s) => {
        s.error = "Failed to delete item.";
      })
      .addCase(restockInventoryItem.fulfilled, (s, a) => {
        const i = s.items.findIndex((it) => it.id === a.payload.id);
        if (i !== -1) s.items[i] = a.payload;
      })
      .addCase(restockInventoryItem.rejected, (s) => {
        s.error = "Failed to restock item.";
      });
  },
});

export const { clearInventoryError } = inventorySlice.actions;
export default inventorySlice.reducer;
