import { NextRequest } from "next/server";
import { apiError, apiSuccess, getAuthUser } from "@/lib/crm/auth";
import { crmExecute, initCrmSchema } from "@/lib/crm/db";

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ feedbackId: string }> },
) {
  try {
    const user = await getAuthUser(request);
    if (!user) return apiError("Unauthorized", 401);
    if (user.role !== "ADMIN") return apiError("Only an admin can remove feedback.", 403);

    const { feedbackId } = await params;
    await initCrmSchema();
    await crmExecute("DELETE FROM client_feedback WHERE id = ?", [feedbackId]);
    return apiSuccess({ id: feedbackId }, "Feedback removed");
  } catch (error: any) {
    return apiError(error.message || "Could not remove feedback", 500);
  }
}
