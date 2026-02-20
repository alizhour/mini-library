import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import type {
  Book,
  BooksStats,
  CreateBookDto,
  UpdateBookDto,
  DueAlert,
} from "@/types/books";
import * as booksApi from "@/lib/api/books.api";

export const fetchBooks = createAsyncThunk(
  "books/fetchBooks",
  async (search: string | undefined, { rejectWithValue }) => {
    try {
      return await booksApi.fetchBooks(search);
    } catch (e) {
      return rejectWithValue(e);
    }
  },
);

export const fetchBooksStats = createAsyncThunk(
  "books/fetchStats",
  async (_, { rejectWithValue }) => {
    try {
      return await booksApi.fetchBooksStats();
    } catch (e) {
      return rejectWithValue(e);
    }
  },
);

export const fetchDueAlerts = createAsyncThunk(
  "books/fetchDueAlerts",
  async (_, { rejectWithValue }) => {
    try {
      return await booksApi.fetchDueAlerts();
    } catch (e) {
      return rejectWithValue(e);
    }
  },
);

export const createBook = createAsyncThunk(
  "books/create",
  async (dto: CreateBookDto, { rejectWithValue }) => {
    try {
      return await booksApi.createBook(dto);
    } catch (e) {
      return rejectWithValue(e);
    }
  },
);

export const updateBook = createAsyncThunk(
  "books/update",
  async (
    { id, dto }: { id: string; dto: UpdateBookDto },
    { rejectWithValue },
  ) => {
    try {
      return await booksApi.updateBook(id, dto);
    } catch (e) {
      return rejectWithValue(e);
    }
  },
);

export const deleteBook = createAsyncThunk(
  "books/delete",
  async (id: string, { rejectWithValue }) => {
    try {
      await booksApi.deleteBook(id);
      return id;
    } catch (e) {
      return rejectWithValue(e);
    }
  },
);

export const checkOutBook = createAsyncThunk(
  "books/checkOut",
  async (
    {
      id,
      body,
    }: {
      id: string;
      body: { borrowedBy: string; borrowedByPhone: string; dueDate?: string };
    },
    { rejectWithValue },
  ) => {
    try {
      return await booksApi.checkOutBook(id, body);
    } catch (e) {
      return rejectWithValue(e);
    }
  },
);

export const checkInBook = createAsyncThunk(
  "books/checkIn",
  async (id: string, { rejectWithValue }) => {
    try {
      return await booksApi.checkInBook(id);
    } catch (e) {
      return rejectWithValue(e);
    }
  },
);

interface BooksState {
  books: Book[];
  stats: BooksStats | null;
  dueAlerts: DueAlert[];
  loading: boolean;
  statsLoading: boolean;
  dueAlertsLoading: boolean;
  error: string | null;
}

const initialState: BooksState = {
  books: [],
  stats: null,
  dueAlerts: [],
  loading: false,
  statsLoading: false,
  dueAlertsLoading: false,
  error: null,
};

const booksSlice = createSlice({
  name: "books",
  initialState,
  reducers: {
    clearBooksError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // fetchBooks
      .addCase(fetchBooks.pending, (s) => {
        s.loading = true;
        s.error = null;
      })
      .addCase(fetchBooks.fulfilled, (s, a) => {
        s.loading = false;
        s.books = a.payload;
      })
      .addCase(fetchBooks.rejected, (s) => {
        s.loading = false;
        s.error = "Failed to load books.";
      })
      // fetchBooksStats
      .addCase(fetchBooksStats.pending, (s) => {
        s.statsLoading = true;
      })
      .addCase(fetchBooksStats.fulfilled, (s, a) => {
        s.statsLoading = false;
        s.stats = a.payload;
      })
      .addCase(fetchBooksStats.rejected, (s) => {
        s.statsLoading = false;
      })
      // fetchDueAlerts
      .addCase(fetchDueAlerts.pending, (s) => {
        s.dueAlertsLoading = true;
      })
      .addCase(fetchDueAlerts.fulfilled, (s, a) => {
        s.dueAlertsLoading = false;
        s.dueAlerts = a.payload;
      })
      .addCase(fetchDueAlerts.rejected, (s) => {
        s.dueAlertsLoading = false;
      })
      // createBook
      .addCase(createBook.fulfilled, (s, a) => {
        s.books.push(a.payload);
      })
      .addCase(createBook.rejected, (s) => {
        s.error = "Failed to add book.";
      })
      // updateBook
      .addCase(updateBook.fulfilled, (s, a) => {
        const i = s.books.findIndex((b) => b.id === a.payload.id);
        if (i !== -1) s.books[i] = a.payload;
      })
      .addCase(updateBook.rejected, (s) => {
        s.error = "Failed to update book.";
      })
      // deleteBook
      .addCase(deleteBook.fulfilled, (s, a) => {
        s.books = s.books.filter((b) => b.id !== a.payload);
      })
      // checkOutBook – book list updated; stats refetched from API after mutation
      .addCase(checkOutBook.fulfilled, (s, a) => {
        const i = s.books.findIndex((b) => b.id === a.payload.id);
        if (i !== -1) s.books[i] = a.payload;
      })
      // checkInBook – book list updated; stats refetched from API after mutation
      .addCase(checkInBook.fulfilled, (s, a) => {
        const i = s.books.findIndex((b) => b.id === a.payload.id);
        if (i !== -1) s.books[i] = a.payload;
      });
  },
});

export const { clearBooksError } = booksSlice.actions;
export default booksSlice.reducer;
