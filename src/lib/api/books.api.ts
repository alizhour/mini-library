import { api } from "@/lib/axios";
import type {
  Book,
  CreateBookDto,
  UpdateBookDto,
  BooksStats,
  CheckOutBody,
  DueAlert,
} from "@/types/books";

const BASE = "/books";

export async function fetchBooks(search?: string): Promise<Book[]> {
  const { data } = await api.get<Book[]>(BASE, {
    params: search ? { search } : undefined,
  });
  return data;
}

export async function fetchBooksStats(): Promise<BooksStats> {
  const { data } = await api.get<BooksStats>(`${BASE}/stats`);
  return data;
}

export async function fetchDueAlerts(): Promise<DueAlert[]> {
  const { data } = await api.get<DueAlert[]>(`${BASE}/ai/due-alerts`);
  return data;
}

export async function createBook(dto: CreateBookDto): Promise<Book> {
  const { data } = await api.post<Book>(BASE, dto);
  return data;
}

export async function updateBook(
  id: string,
  dto: UpdateBookDto,
): Promise<Book> {
  const { data } = await api.patch<Book>(`${BASE}/${id}`, dto);
  return data;
}

export async function deleteBook(id: string): Promise<void> {
  await api.delete(`${BASE}/${id}`);
}

export async function checkOutBook(
  id: string,
  body: CheckOutBody,
): Promise<Book> {
  const { data } = await api.patch<Book>(`${BASE}/${id}/check-out`, body);
  return data;
}

export async function checkInBook(id: string): Promise<Book> {
  const { data } = await api.patch<Book>(`${BASE}/${id}/check-in`);
  return data;
}
