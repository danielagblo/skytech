import { NextRequest } from "next/server";
import { getAuthUser, apiSuccess, apiError } from "@/lib/crm/auth";
import { initCrmSchema } from "@/lib/crm/db";
import {
  BookError,
  loadAgentMonthlyTargets,
  saveAgentMonthlyTargets,
} from "@/lib/crm/books";
import { camelize } from "@/lib/case-conversion";
import type { SaveAgentMonthlyTargetsRequest } from "@/types/book.types";

const fail = (error: unknown, fallback: string) => {
  const status = error instanceof BookError ? error.status : 500;
  const message = error instanceof Error ? error.message : fallback;
  return apiError(message || fallback, status);
};

const periodFrom = (request: NextRequest) => {
  const params = new URL(request.url).searchParams;
  const now = new Date();
  const year = Number(params.get("year") || now.getFullYear());
  const month = Number(params.get("month") || now.getMonth() + 1);
  return { year, month };
};

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    if (!user) return apiError("Unauthorized", 401);
    await initCrmSchema();
    const { year, month } = periodFrom(request);
    return apiSuccess(await loadAgentMonthlyTargets(user, year, month));
  } catch (error) {
    return fail(error, "The agent targets could not be loaded.");
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    if (!user) return apiError("Unauthorized", 401);
    if (user.role !== "ADMIN") {
      return apiError("Only an administrator can edit agent targets.", 403);
    }
    await initCrmSchema();
    const rawBody = await request.json().catch(() => ({}));
    const body = (camelize(rawBody) || {}) as SaveAgentMonthlyTargetsRequest;
    const data = await saveAgentMonthlyTargets(user, body);
    return apiSuccess(data, "Agent targets saved.");
  } catch (error) {
    return fail(error, "The agent targets could not be saved.");
  }
}
