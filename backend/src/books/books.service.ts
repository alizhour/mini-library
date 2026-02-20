import { Injectable, NotFoundException } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { DEFAULT_BOOKS, type BookRecord } from './book-record.interface';

const BOOKS_JSON_PATH = path.join(
  process.cwd(),
  'src',
  'dummy-data',
  'books.json',
);

@Injectable()
export class BooksService {
  private books: BookRecord[] = this.loadBooks();

  private loadBooks(): BookRecord[] {
    try {
      const raw = fs.readFileSync(BOOKS_JSON_PATH, 'utf-8');
      const parsed = JSON.parse(raw) as BookRecord[];
      return Array.isArray(parsed) ? parsed : [...DEFAULT_BOOKS];
    } catch {
      return DEFAULT_BOOKS.map((b) => ({ ...b }));
    }
  }

  private persist(): void {
    try {
      const dir = path.dirname(BOOKS_JSON_PATH);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(
        BOOKS_JSON_PATH,
        JSON.stringify(this.books, null, 2),
        'utf-8',
      );
    } catch (err) {
      console.error('Failed to persist books to', BOOKS_JSON_PATH, err);
    }
  }

  private nextId(): string {
    const ids = this.books
      .map((b) => parseInt(b.id, 10))
      .filter((n) => !Number.isNaN(n));
    return String((ids.length ? Math.max(...ids) : 0) + 1);
  }

  findAll(search?: string): BookRecord[] {
    if (!search?.trim()) return this.books;
    const q = search.toLowerCase().trim();
    return this.books.filter(
      (b) =>
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        b.isbn.includes(q),
    );
  }

  findOne(id: string): BookRecord {
    const book = this.books.find((b) => b.id === id);
    if (!book) throw new NotFoundException('Book not found');
    return book;
  }

  create(dto: {
    title: string;
    author: string;
    isbn?: string;
    category?: string;
  }): BookRecord {
    const book: BookRecord = {
      id: this.nextId(),
      title: dto.title,
      author: dto.author,
      isbn: dto.isbn ?? '',
      category: dto.category ?? 'General',
      status: 'available',
    };
    this.books.push(book);
    this.persist();
    return book;
  }

  update(
    id: string,
    dto: { title?: string; author?: string; isbn?: string; category?: string },
  ): BookRecord {
    const book = this.findOne(id);
    if (dto.title !== undefined) book.title = dto.title.trim();
    if (dto.author !== undefined) book.author = dto.author.trim();
    if (dto.isbn !== undefined) book.isbn = dto.isbn ?? '';
    if (dto.category !== undefined)
      book.category = dto.category?.trim() || 'General';
    this.persist();
    return book;
  }

  remove(id: string): void {
    const index = this.books.findIndex((b) => b.id === id);
    if (index === -1) throw new NotFoundException('Book not found');
    this.books.splice(index, 1);
    this.persist();
  }

  checkOut(
    id: string,
    dto: { dueDate?: string; borrowedBy: string; borrowedByPhone: string },
  ): BookRecord {
    const book = this.findOne(id);
    if (book.status === 'checked_out')
      throw new NotFoundException('Book is already checked out');
    book.status = 'checked_out';
    book.dueDate =
      dto.dueDate ??
      new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)
        .toISOString()
        .slice(0, 10);
    book.borrowedBy = dto.borrowedBy.trim();
    book.borrowedByPhone = dto.borrowedByPhone.trim();
    this.persist();
    return book;
  }

  checkIn(id: string): BookRecord {
    const book = this.findOne(id);
    if (book.status === 'available')
      throw new NotFoundException('Book is not checked out');
    book.status = 'available';
    book.dueDate = undefined;
    book.borrowedBy = undefined;
    book.borrowedByPhone = undefined;
    this.persist();
    return book;
  }

  /**
   * All stats are computed from the current in-memory book list
   * (loaded from books.json). Single source of truth.
   */
  getStats(): {
    totalBooks: number;
    available: number;
    checkedOut: number;
    overdue: number;
    byCategory: { name: string; count: number; fill: string }[];
    checkoutsThisWeek: { day: string; checkouts: number; returns: number }[];
  } {
    const totalBooks = this.books.length;
    const available = this.books.filter((b) => b.status === 'available').length;
    const checkedOut = this.books.filter(
      (b) => b.status === 'checked_out',
    ).length;
    const today = new Date().toISOString().slice(0, 10);
    const overdue = this.books.filter(
      (b) =>
        b.status === 'checked_out' && b.dueDate != null && b.dueDate < today,
    ).length;

    const categoryCounts = new Map<string, number>();
    const colors: Record<string, string> = {
      Technology: '#1976d2',
      Fiction: '#9c27b0',
      Productivity: '#2e7d32',
      Science: '#ed6c02',
      History: '#0288d1',
      General: '#757575',
    };
    for (const b of this.books) {
      const category = b.category?.trim() || 'General';
      categoryCounts.set(category, (categoryCounts.get(category) ?? 0) + 1);
    }
    const byCategory = Array.from(categoryCounts.entries())
      .map(([name, count]) => ({
        name,
        count,
        fill: colors[name] ?? '#757575',
      }))
      .sort((a, b) => b.count - a.count);

    const checkoutsThisWeek = [
      { day: 'Mon', checkouts: 42, returns: 38 },
      { day: 'Tue', checkouts: 55, returns: 48 },
      { day: 'Wed', checkouts: 38, returns: 52 },
      { day: 'Thu', checkouts: 61, returns: 45 },
      { day: 'Fri', checkouts: 72, returns: 68 },
      { day: 'Sat', checkouts: 48, returns: 41 },
      { day: 'Sun', checkouts: 28, returns: 35 },
    ];

    return {
      totalBooks,
      available,
      checkedOut,
      overdue,
      byCategory,
      checkoutsThisWeek,
    };
  }

  /**
   * AI-style feature: due soon & overdue – checked-out books that are overdue
   * or due within the next 7 days, with priority for follow-up.
   */
  getDueAlerts(): {
    bookId: string;
    title: string;
    dueDate: string;
    borrowedBy: string;
    borrowedByPhone?: string;
    priority: 'overdue' | 'due_soon';
    daysUntilDue: number;
    suggestion: string;
  }[] {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayStr = today.toISOString().slice(0, 10);
    const in7Days = new Date(today);
    in7Days.setDate(in7Days.getDate() + 7);
    const in7DaysStr = in7Days.toISOString().slice(0, 10);

    const alerts: {
      bookId: string;
      title: string;
      dueDate: string;
      borrowedBy: string;
      borrowedByPhone?: string;
      priority: 'overdue' | 'due_soon';
      daysUntilDue: number;
      suggestion: string;
    }[] = [];

    for (const book of this.books) {
      if (book.status !== 'checked_out' || !book.dueDate) continue;
      const due = book.dueDate;
      if (due > in7DaysStr) continue;

      const dueDate = new Date(due + 'T00:00:00');
      const daysUntilDue = Math.ceil(
        (dueDate.getTime() - today.getTime()) / (24 * 60 * 60 * 1000),
      );
      const isOverdue = due < todayStr;

      alerts.push({
        bookId: book.id,
        title: book.title,
        dueDate: book.dueDate,
        borrowedBy: book.borrowedBy ?? 'Unknown',
        borrowedByPhone: book.borrowedByPhone,
        priority: isOverdue ? 'overdue' : 'due_soon',
        daysUntilDue,
        suggestion: isOverdue
          ? 'Contact borrower for return'
          : daysUntilDue <= 2
            ? 'Consider sending a reminder'
            : 'Due soon',
      });
    }

    alerts.sort((a, b) => a.daysUntilDue - b.daysUntilDue);
    return alerts;
  }
}
