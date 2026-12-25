import type { NextRequest } from "next/server";
import { publicOrigin } from "@/lib/request-origin";

export function isSameOrigin(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return process.env.NODE_ENV !== "production";
  try { return new URL(origin).origin === publicOrigin(req); } catch { return false; }
}
