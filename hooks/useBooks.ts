"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/api-error";
import { demoResponse, isDemoSession } from "@/lib/demo-data";
import { booksService } from "@/services/books.service";
import type {
  AgentMonthlyTargets,
  BookFilters,
  BookRevenueTargets,
  BooksSnapshot,
  SaveAgentMonthlyTargetsRequest,
  SaveBookEntryRequest,
  SaveBookRevenueTargetsRequest,
} from "@/types/book.types";

const invalidate = (client: ReturnType<typeof useQueryClient>) =>
  client.invalidateQueries({ queryKey: ["books"] });

const fail = (error: unknown, fallback: string) =>
  toast.error(
    getApiErrorMessage(error, error instanceof Error ? error.message : fallback),
  );

const demoSnapshot = (filters: BookFilters): BooksSnapshot => ({
  entries: [],
  templates: [],
  summary: {
    revenue: 0,
    expenses: 0,
    net: 0,
    pipelineCollected: 0,
    manualRevenue: 0,
    recurringPosted: 0,
    currency: "GHS",
  },
  categoryTotals: [],
  accounts: [],
  range: { from: filters.from || "", to: filters.to || "" },
  imported: 0,
});

const demoTargets = (year: number): BookRevenueTargets => ({
  year,
  currency: "GHS",
  quarters: [
    { quarter: 1, label: "Jan–Mar", target: 0, collected: 0 },
    { quarter: 2, label: "Apr–Jun", target: 0, collected: 0 },
    { quarter: 3, label: "Jul–Sep", target: 0, collected: 0 },
    { quarter: 4, label: "Oct–Dec", target: 0, collected: 0 },
  ],
  annualTarget: 0,
  annualCollected: 0,
});

export const useBookTargets = (year: number, enabled = true) =>
  useQuery({
    queryKey: ["books", "targets", year],
    enabled,
    queryFn: () =>
      isDemoSession()
        ? demoResponse(demoTargets(year))
        : booksService.getTargets(year),
    select: (response) => response.data.data,
  });

export const useSaveBookTargets = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (data: SaveBookRevenueTargetsRequest) => {
      if (isDemoSession()) {
        return Promise.reject(new Error("Targets are not saved in the demo session."));
      }
      return booksService.saveTargets(data);
    },
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ["books", "targets"] });
      toast.success("Revenue targets saved.");
    },
    onError: (error) => fail(error, "The revenue targets could not be saved."),
  });
};

const demoAgentTargets = (year: number, month: number): AgentMonthlyTargets => ({
  year,
  month,
  currency: "GHS",
  agents: [],
});

export const useAgentMonthlyTargets = (year: number, month: number, enabled = true) =>
  useQuery({
    queryKey: ["books", "agent-targets", year, month],
    enabled,
    queryFn: () =>
      isDemoSession()
        ? demoResponse(demoAgentTargets(year, month))
        : booksService.getAgentTargets(year, month),
    select: (response) => response.data.data,
  });

export const useSaveAgentMonthlyTargets = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (data: SaveAgentMonthlyTargetsRequest) => {
      if (isDemoSession()) {
        return Promise.reject(new Error("Targets are not saved in the demo session."));
      }
      return booksService.saveAgentTargets(data);
    },
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ["books", "agent-targets"] });
      toast.success("Agent targets saved.");
    },
    onError: (error) => fail(error, "The agent targets could not be saved."),
  });
};

export const useBooks = (filters: BookFilters, enabled = true) =>
  useQuery({
    queryKey: ["books", filters],
    enabled,
    queryFn: () =>
      isDemoSession()
        ? demoResponse(demoSnapshot(filters))
        : booksService.getAll(filters),
    select: (response) => response.data.data,
  });

export const useCreateBookEntry = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (data: SaveBookEntryRequest) => {
      if (isDemoSession()) {
        return Promise.reject(new Error("Books are not saved in the demo session."));
      }
      return booksService.create(data);
    },
    onSuccess: () => {
      void invalidate(client);
      toast.success("Entry saved.");
    },
    onError: (error) => fail(error, "The entry could not be saved."),
  });
};

export const useUpdateBookEntry = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: SaveBookEntryRequest }) => {
      if (isDemoSession()) {
        return Promise.reject(new Error("Books are not saved in the demo session."));
      }
      return booksService.update(id, data);
    },
    onSuccess: () => {
      void invalidate(client);
      toast.success("Entry updated.");
    },
    onError: (error) => fail(error, "The entry could not be updated."),
  });
};

export const useDeleteBookEntry = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => {
      if (isDemoSession()) {
        return Promise.reject(new Error("Books are not saved in the demo session."));
      }
      return booksService.remove(id);
    },
    onSuccess: () => {
      void invalidate(client);
      toast.success("Entry removed.");
    },
    onError: (error) => fail(error, "The entry could not be removed."),
  });
};

export const usePostRecurringEntry = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, entryDate }: { id: string; entryDate: string }) => {
      if (isDemoSession()) {
        return Promise.reject(new Error("Books are not saved in the demo session."));
      }
      return booksService.postRecurring(id, entryDate);
    },
    onSuccess: () => {
      void invalidate(client);
      toast.success("Posted to this month.");
    },
    onError: (error) => fail(error, "The schedule could not be posted."),
  });
};
