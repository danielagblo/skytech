import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { crmQuery, initCrmSchema, MysqlRow } from "./db";
import { User } from "@/types/user.types";

const JWT_SECRET = process.env.CRM_JWT_SECRET || process.env.JWT_SECRET || "skytech-crm-default-jwt-secret-key-replace-in-env";
const ACCESS_EXPIRY = "2h";
const REFRESH_EXPIRY = "30d";

export function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 10);
}

export function comparePassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

export function generateTokens(user: { id: string; email: string; role: string; companyId?: string }) {
  const payload = {
    sub: user.id,
    id: user.id,
    email: user.email,
    role: user.role,
    companyId: user.companyId || "",
  };

  const accessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: ACCESS_EXPIRY });
  const refreshToken = jwt.sign({ sub: user.id, id: user.id }, JWT_SECRET, { expiresIn: REFRESH_EXPIRY });

  return { accessToken, refreshToken };
}

export function verifyToken(token: string): any {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

function photoBytesPresent(value: unknown): boolean {
  if (!value) return false;
  if (Buffer.isBuffer(value) || value instanceof Uint8Array) return value.length > 0;
  if (typeof value === "string") return value.trim().length > 0;
  if (typeof value === "object" && Array.isArray((value as { data?: unknown }).data)) {
    return ((value as { data: unknown[] }).data.length > 0);
  }
  return true;
}

export function profilePhotoUrl(row: MysqlRow): string | null {
  const raw = typeof row.profile_photo_url === "string" ? row.profile_photo_url.trim() : "";
  const hasBlob = Number(row.has_profile_photo) === 1 || photoBytesPresent(row.profile_photo);
  if (!raw && !hasBlob) return null;
  if (/^https?:\/\//i.test(raw) && !raw.includes("/uploads/") && !raw.includes("/api/v1/users/")) {
    return raw;
  }
  const version = row.updated_at ? new Date(row.updated_at).getTime() : 0;
  return `/api/v1/users/${row.id}/photo?v=${version || 0}`;
}

export function commentPhotoUrl(row: MysqlRow): string | null {
  const authorId = row.author_id;
  if (!authorId) return null;
  return profilePhotoUrl({
    id: authorId,
    profile_photo_url: row.profile_photo_url,
    profile_photo: row.profile_photo,
    has_profile_photo: row.has_profile_photo,
    updated_at: row.author_updated_at || row.updated_at,
  });
}

export function formatUser(row: MysqlRow): User {
  return {
    id: String(row.id),
    companyId: row.company_id ? String(row.company_id) : "",
    firstName: row.first_name || "",
    lastName: row.last_name || "",
    email: row.email || "",
    phone: row.phone || null,
    username: row.username || null,
    role: row.role || "AGENT",
    booksAccess: row.role === "ADMIN" || Number(row.books_access) === 1,
    planTier: row.plan_tier || "FREE",
    profilePhotoUrl: profilePhotoUrl(row),
    active: Boolean(row.is_active),
    lastLogin: row.last_login ? new Date(row.last_login).toISOString() : null,
    lastSeenAt: row.updated_at ? new Date(row.updated_at).toISOString() : null,
    presenceStatus: "ONLINE",
    clientRatingAverage: null,
    clientRatingCount: 0,
    createdAt: row.created_at ? new Date(row.created_at).toISOString() : new Date().toISOString(),
  };
}

async function userFromToken(token: string | undefined): Promise<User | null> {
  if (!token) return null;
  const decoded = verifyToken(token);
  if (!decoded || !decoded.sub) return null;

  const users = await crmQuery<MysqlRow>("SELECT * FROM users WHERE id = ? AND is_active = 1 AND deleted_at IS NULL LIMIT 1", [decoded.sub]);
  if (!users.length) return null;

  return formatUser(users[0]);
}

export async function getAuthUser(request: NextRequest): Promise<User | null> {
  await initCrmSchema();
  let token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) {
    token = request.cookies.get("skytech_access")?.value;
  }
  return userFromToken(token);
}

export async function getCrmViewer(request: NextRequest): Promise<User | null> {
  const user = await getAuthUser(request);
  if (user) return user;
  await initCrmSchema();
  return userFromToken(request.cookies.get("skytech_refresh")?.value);
}

export function canAccessBooks(user: { role: string; booksAccess?: boolean }) {
  return user.role === "ADMIN" || user.booksAccess === true;
}

export function apiSuccess<T>(data: T, message = "Success", status = 200) {
  return NextResponse.json(
    {
      success: true,
      data,
      message,
      timestamp: new Date().toISOString(),
    },
    { status }
  );
}

export function apiError(message: string, status = 400, details?: any) {
  return NextResponse.json(
    {
      success: false,
      error: message,
      message,
      details,
      timestamp: new Date().toISOString(),
    },
    { status }
  );
}
