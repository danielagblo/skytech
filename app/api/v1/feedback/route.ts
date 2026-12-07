import { NextRequest } from "next/server";
import { apiError, apiSuccess, getAuthUser } from "@/lib/crm/auth";
import { crmQuery, initCrmSchema, MysqlRow } from "@/lib/crm/db";

function row(entry: MysqlRow) {
  return {
    id: entry.id,
    site_name: entry.site_name,
    page_url: entry.page_url,
    visitor_name: entry.visitor_name,
    visitor_email: entry.visitor_email,
    visitor_phone: entry.visitor_phone,
    rating: entry.rating,
    message: entry.message,
    experience: entry.experience,
    offer_clear: entry.offer_clear,
    improvement: entry.improvement,
    created_at: entry.created_at,
  };
}

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    if (!user) return apiError("Unauthorized", 401);
    if (user.role !== "ADMIN" && user.role !== "MANAGER") {
      return apiError("You don't have permission to view feedback.", 403);
    }

    await initCrmSchema();
    const site = request.nextUrl.searchParams.get("site")?.trim();
    const rows = site
      ? await crmQuery<MysqlRow>(
          "SELECT * FROM client_feedback WHERE site_name = ? ORDER BY created_at DESC LIMIT 300",
          [site],
        )
      : await crmQuery<MysqlRow>(
          "SELECT * FROM client_feedback ORDER BY created_at DESC LIMIT 300",
        );

    const sites = await crmQuery<MysqlRow>(
      "SELECT site_name, COUNT(*) AS total FROM client_feedback GROUP BY site_name ORDER BY site_name",
    );

    return apiSuccess({
      entries: rows.map(row),
      sites: sites.map((item) => ({ site_name: item.site_name, total: Number(item.total) })),
    });
  } catch (error: any) {
    return apiError(error.message || "Could not load feedback", 500);
  }
}
