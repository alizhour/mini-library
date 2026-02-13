/**
 * Book type. Live data is persisted in dummy-data/books.json (read/written by BooksService).
 * Replace with a real DB/entity later.
 */
export interface BookRecord {
  id: string;
  title: string;
  author: string;
  isbn: string;
  category: string;
  status: 'available' | 'checked_out';
  dueDate?: string;
  borrowedBy?: string;
  borrowedByPhone?: string;
}

/** Fallback seed when books.json is missing or invalid. */
export const DEFAULT_BOOKS: BookRecord[] = [
  {
    id: '1',
    title: 'Clean Code',
    author: 'Robert C. Martin',
    isbn: '978-0132350884',
    category: 'Technology',
    status: 'available',
  },
  {
    id: '2',
    title: 'The Pragmatic Programmer',
    author: 'David Thomas, Andrew Hunt',
    isbn: '978-0135957059',
    category: 'Technology',
    status: 'checked_out',
    dueDate: '2025-02-20',
    borrowedBy: 'John Doe',
  },
  {
    id: '3',
    title: 'Design Patterns',
    author: 'Gang of Four',
    isbn: '978-0201633610',
    category: 'Technology',
    status: 'available',
  },
  {
    id: '4',
    title: 'To Kill a Mockingbird',
    author: 'Harper Lee',
    isbn: '978-0061120084',
    category: 'Fiction',
    status: 'checked_out',
    dueDate: '2025-02-18',
    borrowedBy: 'Jane Smith',
  },
  {
    id: '5',
    title: '1984',
    author: 'George Orwell',
    isbn: '978-0451524935',
    category: 'Fiction',
    status: 'available',
  },
  {
    id: '6',
    title: 'Deep Work',
    author: 'Cal Newport',
    isbn: '978-1455586691',
    category: 'Productivity',
    status: 'available',
  },
  {
    id: '7',
    title: 'Atomic Habits',
    author: 'James Clear',
    isbn: '978-0735211292',
    category: 'Productivity',
    status: 'checked_out',
    dueDate: '2025-02-25',
    borrowedBy: 'Alex Brown',
  },
];
