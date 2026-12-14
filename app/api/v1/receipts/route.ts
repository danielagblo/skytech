import { NextRequest } from "next/server";
import { getAuthUser, apiSuccess, apiError } from "@/lib/crm/auth";
import { initCrmSchema } from "@/lib/crm/db";
import { listPaymentReceipts } from "@/lib/crm/payment-receipt";

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    if (!user) return apiError("Unauthorized", 401);
    await initCrmSchema();
    const content = await listPaymentReceipts();
    return apiSuccess({
      content,
      page: 0,
      size: content.length,
      totalElements: content.length,
      totalPages: 1,
      last: true,
    });
  } catch (error: any) {
    return apiError(error.message || "Failed to load receipts", 500);
  }
}
