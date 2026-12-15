import { NextRequest } from "next/server";
import { getAuthUser, apiSuccess, apiError } from "@/lib/crm/auth";
import { initCrmSchema } from "@/lib/crm/db";
import { deletePaymentReceipt } from "@/lib/crm/payment-receipt";

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ receiptId: string }> },
) {
  try {
    const user = await getAuthUser(request);
    if (!user) return apiError("Unauthorized", 401);
    if (user.role !== "ADMIN") return apiError("Only an admin can delete a receipt", 403);

    const { receiptId } = await params;
    await initCrmSchema();
    const removed = await deletePaymentReceipt(receiptId);
    if (!removed) return apiError("Receipt not found", 404);
    return apiSuccess(null, "Receipt deleted");
  } catch (error: any) {
    return apiError(error.message || "Failed to delete receipt", 500);
  }
}
