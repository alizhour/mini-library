/** Book from API (matches backend). */
export interface Book {
  id: string;
  title: string;
  author: string;
  isbn: string;
  category: string;
  status: "available" | "checked_out";
  dueDate?: string;
  borrowedBy?: string;
  borrowedByPhone?: string;
}

/** Create book payload. */
export interface CreateBookDto {
  title: string;
  author: string;
  isbn?: string;
  category?: string;
}

/** Update book payload (all optional). */
export interface UpdateBookDto {
  title?: string;
  author?: string;
  isbn?: string;
  category?: string;
}

/** Check-out payload (name and phone required). */
export interface CheckOutBody {
  borrowedBy: string;
  borrowedByPhone: string;
  dueDate?: string;
}

/** Stats from GET /books/stats. */
export interface BooksStats {
  totalBooks: number;
  available: number;
  checkedOut: number;
  overdue: number;
  byCategory: { name: string; count: number; fill: string }[];
  checkoutsThisWeek: { day: string; checkouts: number; returns: number }[];
}

/** AI due alerts from GET /books/ai/due-alerts. */
export interface DueAlert {
  bookId: string;
  title: string;
  dueDate: string;
  borrowedBy: string;
  borrowedByPhone?: string;
  priority: "overdue" | "due_soon";
  daysUntilDue: number;
  suggestion: string;
}
