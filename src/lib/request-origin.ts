import type { NextRequest } from "next/server";

/**
 * The address visitors use for this site.
 *
 * On Vercel the request itself carries it. Behind our own reverse proxy Next.js
 * only knows the address it listens on (for example https://0.0.0.0:3000), so
 * links, redirects and origin checks must use the configured site address.
 */
export function publicOrigin(req: Pick<NextRequest, "nextUrl">): string {
  const site = process.env.NEXT_PUBLIC_SITE_URL;
  if (process.env.NODE_ENV === "production" && !process.env.VERCEL && site) {
    try { return new URL(site).origin; } catch { /* fall through to the request */ }
  }
  return req.nextUrl.origin;
}
