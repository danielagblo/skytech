import { NextRequest } from "next/server";
import { getAuthUser, apiSuccess, apiError } from "@/lib/crm/auth";
import { initCrmSchema } from "@/lib/crm/db";
import { BookError, loadRevenueTargets, saveRevenueTargets } from "@/lib/crm/books";
import { camelize } from "@/lib/case-conversion";
import type { SaveBookRevenueTargetsRequest } from "@/types/book.types";

const fail = (error: unknown, fallback: string) => {
  const status = error instanceof BookError ? error.status : 500;
  const message = error instanceof Error ? error.message : fallback;
  return apiError(message || fallback, status);
};

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    if (!user) return apiError("Unauthorized", 401);
    await initCrmSchema();
    const year = Number(new URL(request.url).searchParams.get("year") || new Date().getFullYear());
    return apiSuccess(await loadRevenueTargets(year));
  } catch (error) {
    return fail(error, "The revenue targets could not be loaded.");
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    if (!user) return apiError("Unauthorized", 401);
    if (user.role !== "ADMIN") {
      return apiError("Only an administrator can edit the revenue target.", 403);
    }
    await initCrmSchema();
    const rawBody = await request.json().catch(() => ({}));
    const body = (camelize(rawBody) || {}) as SaveBookRevenueTargetsRequest;
    const data = await saveRevenueTargets(user, body);
    return apiSuccess(data, "Revenue targets saved.");
  } catch (error) {
    return fail(error, "The revenue targets could not be saved.");
  }
}
