import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { campaignIntentPath } from "./app/lib/analyticsNormalize";

const crmProtectedRoutes = [
  "/home",
  "/pipeline",
  "/books",
  "/tasks",
  "/leads",
  "/calendar",
  "/settings",
];

function hasValidCrmToken(token?: string) {
  if (!token) return false;
  if (token.startsWith("demo-")) {
    return process.env.NEXT_PUBLIC_ENABLE_DEMO_AUTH === "true";
  }
  try {
    const encodedPayload = token.split(".")[1];
    if (!encodedPayload) return false;
    const payload = JSON.parse(
      atob(encodedPayload.replace(/-/g, "+").replace(/_/g, "/"))
    ) as { exp?: number };
    return typeof payload.exp === "number" && payload.exp * 1000 > Date.now();
  } catch {
    return false;
  }
}

const AGENT_DISCOVERY_LINKS = [
  '<https://skytechghana.com/llms.txt>; rel="describedby"; type="text/markdown"; title="Skytech Ghana"',
  '<https://skytechghana.com/terms-of-use>; rel="terms-of-service"; title="Skytech Ghana terms of use"',
  '<https://skytechghana.com/privacy-policy>; rel="privacy-policy"; title="Skytech Ghana privacy policy"',
];

function withAgentDiscoveryHeaders(response: NextResponse) {
  for (const link of AGENT_DISCOVERY_LINKS) {
    response.headers.append("Link", link);
  }
  return response;
}

function requestHost(request: NextRequest) {
  const forwarded = request.headers.get("x-forwarded-host");
  const host = (forwarded || request.headers.get("host") || "")
    .split(",")[0]
    .trim()
    .toLowerCase();
  return host.replace(/:\d+$/, "");
}

export function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const host = requestHost(request);

  // Keep one public host so www and non-www are not indexed as two sites.
  if (host === "www.skytechghana.com") {
    const destination = new URL(
      `${request.nextUrl.pathname}${request.nextUrl.search}`,
      "https://skytechghana.com",
    );
    return withAgentDiscoveryHeaders(NextResponse.redirect(destination, 301));
  }

  const isCrmSubdomain = host.startsWith("crm.") || request.nextUrl.searchParams.get("__crm") === "1";
  const isCrmPath = pathname.startsWith("/crm");
  const isCrmDirectRoute =
    crmProtectedRoutes.some(
      (route) => pathname === route || pathname.startsWith(`${route}/`)
    ) || pathname === "/verify-otp";
  const isCrm = isCrmSubdomain || isCrmPath || isCrmDirectRoute;

  // Allow static assets, next internal files, and public assets to pass through
  const isStaticAsset = /\.(png|jpg|jpeg|gif|svg|ico|webmanifest|pdf|txt)$/.test(pathname);
  if (
    isStaticAsset ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/assets") ||
    pathname.startsWith("/static") ||
    pathname.startsWith("/images") ||
    pathname.startsWith("/uploads")
  ) {
    return withAgentDiscoveryHeaders(NextResponse.next());
  }

  // API routes always pass directly to route handlers
  if (pathname.startsWith("/api")) {
    return withAgentDiscoveryHeaders(NextResponse.next());
  }

  // --- CRM SUBDOMAIN / PATH ROUTING & AUTH ---
  if (isCrm) {
    const effectivePath = isCrmPath ? (pathname.replace(/^\/crm/, "") || "/") : pathname;
    const token = request.cookies.get("skytech_access")?.value;
    const refreshToken = request.cookies.get("skytech_refresh")?.value;
    const hasValidAccess = hasValidCrmToken(token);
    const hasValidRefresh = hasValidCrmToken(refreshToken);
    const authenticated = hasValidAccess || hasValidRefresh;
    const demoEnabled = process.env.NEXT_PUBLIC_ENABLE_DEMO_AUTH === "true";
    const guarded = crmProtectedRoutes.some((route) => effectivePath.startsWith(route));

    // Protected route without authentication
    if (guarded && !authenticated && !demoEnabled) {
      const loginUrl = new URL(isCrmSubdomain ? "/login" : "/crm/login", request.url);
      return withAgentDiscoveryHeaders(NextResponse.redirect(loginUrl));
    }

    // Already authenticated with a valid access token and visiting login or otp:
    // Only redirect to /home if the access token itself is currently valid.
    // If the access token expired, never bounce them back to /home to prevent refresh loops.
    if ((effectivePath === "/login" || effectivePath === "/verify-otp") && hasValidAccess) {
      const homeUrl = new URL(isCrmSubdomain ? "/home" : "/crm/home", request.url);
      return withAgentDiscoveryHeaders(NextResponse.redirect(homeUrl));
    }

    // Root path on CRM: redirect to home or login
    if (effectivePath === "/" && (isCrmSubdomain || isCrmPath)) {
      const targetUrl = new URL(
        authenticated ? (isCrmSubdomain ? "/home" : "/crm/home") : (isCrmSubdomain ? "/login" : "/crm/login"),
        request.url
      );
      return withAgentDiscoveryHeaders(NextResponse.redirect(targetUrl));
    }

    // If accessing CRM route without /crm prefix (subdomain or direct /home), rewrite path to /crm/...
    if (!isCrmPath) {
      return withAgentDiscoveryHeaders(NextResponse.rewrite(new URL(`/crm${pathname}`, request.url)));
    }

    return withAgentDiscoveryHeaders(NextResponse.next());
  }

  // --- MAIN WEBSITE CMS & MARKETING ROUTING ---
  // Protect dashboard routes: require an admin_session cookie
  if (pathname.startsWith("/dashboard")) {
    const session = request.cookies.get("admin_session");
    if (!session) {
      return withAgentDiscoveryHeaders(NextResponse.redirect(new URL("/login", request.url)));
    }
    return withAgentDiscoveryHeaders(NextResponse.next());
  }

  // Paid / social UTMs on the homepage go to intent pages (landing, internship, pricing)
  if (pathname === "/") {
    const intent = campaignIntentPath(request.nextUrl.searchParams);
    if (intent && intent !== "/") {
      const dest = request.nextUrl.clone();
      dest.pathname = intent;
      return withAgentDiscoveryHeaders(NextResponse.redirect(dest));
    }
  }

  return withAgentDiscoveryHeaders(NextResponse.next());
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
