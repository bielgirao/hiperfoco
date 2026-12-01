import NextAuth from "next-auth";
import { NextRequest, type NextFetchEvent } from "next/server";

import { authConfig } from "@/lib/auth.config";

const { auth } = NextAuth(authConfig);
// Usado sem callback para que o `authorized` do authConfig proteja /admin
const adminGuard = auth as unknown as (req: NextRequest, ev: NextFetchEvent) => Promise<Response>;

export default function middleware(req: NextRequest, ev: NextFetchEvent) {
  return adminGuard(withPublicUrl(req), ev);
}

/**
 * Atrás do proxy a URL aponta para o container (localhost:3000) e vazava no
 * callbackUrl do login. Reconstrói a URL a partir do host encaminhado.
 */
function withPublicUrl(req: NextRequest) {
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (!host || host === req.nextUrl.host) return req;
  const proto =
    req.headers.get("x-forwarded-proto")?.split(",")[0] ?? req.nextUrl.protocol.replace(":", "");
  const url = new URL(`${req.nextUrl.pathname}${req.nextUrl.search}`, `${proto}://${host}`);
  return new NextRequest(url, req);
}

export const config = {
  matcher: ["/admin/:path*"],
};
