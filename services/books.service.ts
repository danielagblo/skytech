import api from "@/lib/axios";
import type { ApiResponse } from "@/types/api.types";
import type {
  AgentMonthlyTargets,
  BookEntry,
  BookFilters,
  BookRevenueTargets,
  BooksSnapshot,
  SaveAgentMonthlyTargetsRequest,
  SaveBookEntryRequest,
  SaveBookRevenueTargetsRequest,
} from "@/types/book.types";

export const booksService = {
  getAll: (params: BookFilters = {}) =>
    api.get<ApiResponse<BooksSnapshot>>("/books", {
      params: {
        from: params.from,
        to: params.to,
        ...(params.type ? { type: params.type } : {}),
        ...(params.source ? { source: params.source } : {}),
        ...(params.search ? { search: params.search } : {}),
      },
    }),
  create: (data: SaveBookEntryRequest) =>
    api.post<ApiResponse<BookEntry>>("/books", data),
  update: (id: string, data: SaveBookEntryRequest) =>
    api.put<ApiResponse<BookEntry>>(`/books/${id}`, data),
  remove: (id: string) => api.delete<ApiResponse<{ id: string }>>(`/books/${id}`),
  postRecurring: (id: string, entryDate: string) =>
    api.post<ApiResponse<BookEntry>>(`/books/${id}/post`, { entryDate }),
  getTargets: (year: number) =>
    api.get<ApiResponse<BookRevenueTargets>>("/books/targets", { params: { year } }),
  saveTargets: (data: SaveBookRevenueTargetsRequest) =>
    api.put<ApiResponse<BookRevenueTargets>>("/books/targets", data),
  getAgentTargets: (year: number, month: number) =>
    api.get<ApiResponse<AgentMonthlyTargets>>("/books/agent-targets", {
      params: { year, month },
    }),
  saveAgentTargets: (data: SaveAgentMonthlyTargetsRequest) =>
    api.put<ApiResponse<AgentMonthlyTargets>>("/books/agent-targets", data),
};
