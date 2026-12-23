import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import { getAuthUser, getCrmViewer, apiSuccess, apiError, formatUser } from "@/lib/crm/auth";
import { crmExecute, crmQuery, initCrmSchema, MysqlRow } from "@/lib/crm/db";

const MAX_BYTES = 3_000_000;

function asBuffer(value: unknown): Buffer | null {
  if (!value) return null;
  if (Buffer.isBuffer(value)) return value.length ? value : null;
  if (value instanceof Uint8Array) return value.length ? Buffer.from(value) : null;
  if (value instanceof ArrayBuffer) return value.byteLength ? Buffer.from(value) : null;
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return null;
    if (trimmed.startsWith("data:")) return decodeDataUrl(trimmed)?.bytes ?? null;
    const bytes = Buffer.from(trimmed, "latin1");
    return bytes.length ? bytes : null;
  }
  if (typeof value === "object" && Array.isArray((value as { data?: unknown }).data)) {
    const bytes = Buffer.from((value as { data: number[] }).data);
    return bytes.length ? bytes : null;
  }
  return null;
}

function looksLikeImage(bytes: Buffer) {
  if (bytes.length < 4) return false;
  if (bytes[0] === 0xff && bytes[1] === 0xd8) return true;
  if (bytes[0] === 0x89 && bytes[1] === 0x50) return true;
  if (bytes[0] === 0x47 && bytes[1] === 0x49) return true;
  if (bytes[0] === 0x52 && bytes[1] === 0x49) return true;
  return false;
}

function uploadPathFromUrl(url: string) {
  if (url.startsWith("/uploads/")) return url;
  try {
    const parsed = new URL(url);
    return parsed.pathname.startsWith("/uploads/") ? parsed.pathname : null;
  } catch {
    return null;
  }
}

function decodeDataUrl(value: string): { mime: string; bytes: Buffer } | null {
  if (!value.startsWith("data:")) return null;
  const comma = value.indexOf(",");
  if (comma < 0) return null;
  const header = value.slice(5, comma);
  const payload = value.slice(comma + 1);
  const parts = header.split(";");
  const mime = parts[0] || "image/jpeg";
  const isBase64 = parts.indexOf("base64") >= 0;
  try {
    const bytes = isBase64
      ? Buffer.from(payload, "base64")
      : Buffer.from(decodeURIComponent(payload));
    return bytes.length ? { mime, bytes } : null;
  } catch {
    return null;
  }
}

function mimeFromPath(filePath: string) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === ".png") return "image/png";
  if (ext === ".webp") return "image/webp";
  if (ext === ".gif") return "image/gif";
  return "image/jpeg";
}

async function readStoredFile(url: string) {
  if (!url.startsWith("/uploads/avatars/") || url.includes("..")) return null;
  const filePath = path.join(process.cwd(), "public", url.slice(1));
  try {
    const bytes = await fs.readFile(filePath);
    return bytes.length ? { mime: mimeFromPath(filePath), bytes } : null;
  } catch {
    return null;
  }
}

async function rememberPhoto(userId: string, mime: string, bytes: Buffer) {
  try {
    await crmExecute(
      `UPDATE users
       SET profile_photo = ?, profile_photo_mime = ?, profile_photo_url = ?
       WHERE id = ? AND (profile_photo IS NULL OR OCTET_LENGTH(profile_photo) = 0)`,
      [bytes, mime, `/api/v1/users/${userId}/photo`, userId],
    );
  } catch {
    /* The photo can still be sent for this request. */
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ userId: string }> },
) {
  try {
    const user = await getCrmViewer(request);
    if (!user) return apiError("Unauthorized", 401);

    const { userId } = await params;
    await initCrmSchema();
    const rows = await crmQuery<MysqlRow>(
      "SELECT profile_photo, profile_photo_mime, profile_photo_url FROM users WHERE id = ? AND deleted_at IS NULL LIMIT 1",
      [userId],
    );
    if (!rows.length) return new NextResponse(null, { status: 404 });

    const row = rows[0];
    const stored = asBuffer(row.profile_photo);
    const url = typeof row.profile_photo_url === "string" ? row.profile_photo_url.trim() : "";
    const uploadPath = uploadPathFromUrl(url);
    const resolved =
      stored && looksLikeImage(stored)
        ? { mime: String(row.profile_photo_mime || "image/jpeg"), bytes: stored }
        : url.startsWith("data:")
          ? decodeDataUrl(url)
          : uploadPath
            ? await readStoredFile(uploadPath)
            : stored && stored.length
              ? { mime: String(row.profile_photo_mime || "image/jpeg"), bytes: stored }
              : null;

    if (!resolved?.bytes.length) return new NextResponse(null, { status: 404 });
    if (!stored?.length) void rememberPhoto(userId, resolved.mime, resolved.bytes);

    return new NextResponse(new Uint8Array(resolved.bytes), {
      status: 200,
      headers: {
        "Content-Type": resolved.mime,
        "Cache-Control": "private, max-age=86400",
      },
    });
  } catch (error: any) {
    return apiError(error.message, 500);
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ userId: string }> },
) {
  try {
    const user = await getAuthUser(request);
    if (!user) return apiError("Unauthorized", 401);

    const { userId } = await params;
    await initCrmSchema();

    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    if (!file) return apiError("No file provided", 400);
    if (file.type && !file.type.startsWith("image/")) {
      return apiError("Choose an image file", 400);
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    if (!bytes.length || bytes.length > MAX_BYTES) {
      return apiError("That photo is too large", 400);
    }
    const mime = file.type || "image/jpeg";

    await crmExecute(
      `UPDATE users
       SET profile_photo = ?, profile_photo_mime = ?, profile_photo_url = ?, updated_at = NOW()
       WHERE id = ?`,
      [bytes, mime, `/api/v1/users/${userId}/photo`, userId],
    );

    const updatedRows = await crmQuery<MysqlRow>("SELECT * FROM users WHERE id = ? LIMIT 1", [userId]);
    if (!updatedRows.length) return apiError("User not found", 404);

    return apiSuccess(formatUser(updatedRows[0]), "Photo updated successfully");
  } catch (error: any) {
    return apiError(error.message, 500);
  }
}
