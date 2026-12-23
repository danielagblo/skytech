import { NextRequest } from "next/server";
import { getAuthUser, apiSuccess, apiError, commentPhotoUrl } from "@/lib/crm/auth";
import { crmExecute, crmQuery, initCrmSchema, MysqlRow } from "@/lib/crm/db";
import { Comment } from "@/types/deal.types";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ dealId: string; logId: string; commentId: string }> }
) {
  try {
    const user = await getAuthUser(request);
    if (!user) return apiError("Unauthorized", 401);

    const { logId, commentId } = await params;
    const body = await request.json();
    if (!body.body?.trim()) return apiError("Comment body is required", 400);

    await initCrmSchema();
    await crmExecute(
      "UPDATE deal_log_comments SET body = ?, updated_at = NOW() WHERE id = ? AND deal_log_id = ?",
      [body.body.trim(), commentId, logId]
    );

    const rows = await crmQuery<MysqlRow>(
      `SELECT c.*, u.first_name, u.last_name, u.profile_photo_url, u.updated_at AS author_updated_at,
              (u.profile_photo IS NOT NULL AND OCTET_LENGTH(u.profile_photo) > 0) AS has_profile_photo
       FROM deal_log_comments c
       LEFT JOIN users u ON u.id = c.author_id
       WHERE c.id = ? AND c.deal_log_id = ?
       LIMIT 1`,
      [commentId, logId]
    );

    if (!rows.length) return apiError("Comment not found", 404);

    const updated: Comment = {
      id: String(rows[0].id),
      parentCommentId: rows[0].parent_comment_id ? String(rows[0].parent_comment_id) : null,
      authorId: String(rows[0].author_id),
      authorName: `${rows[0].first_name || ""} ${rows[0].last_name || ""}`.trim() || "User",
      authorProfilePhotoUrl: commentPhotoUrl(rows[0]),
      body: rows[0].body || "",
      createdAt: rows[0].created_at ? new Date(rows[0].created_at).toISOString() : new Date().toISOString(),
    };

    return apiSuccess(updated);
  } catch (error: any) {
    return apiError(error.message, 500);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ dealId: string; logId: string; commentId: string }> }
) {
  try {
    const user = await getAuthUser(request);
    if (!user) return apiError("Unauthorized", 401);

    const { logId, commentId } = await params;
    await initCrmSchema();

    await crmExecute(
      "DELETE FROM deal_log_comments WHERE (id = ? OR parent_comment_id = ?) AND deal_log_id = ?",
      [commentId, commentId, logId]
    );

    return apiSuccess({ success: true });
  } catch (error: any) {
    return apiError(error.message, 500);
  }
}
