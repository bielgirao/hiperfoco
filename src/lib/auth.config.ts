import type { NextAuthConfig } from "next-auth";

/**
 * Configuração edge-safe (sem Prisma/bcrypt).
 * Usada pelo middleware e estendida pelo auth.ts (Node).
 */
export const authConfig = {
  pages: { signIn: "/admin/login" },
  session: { strategy: "jwt" },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const { pathname } = nextUrl;
      if (pathname.startsWith("/admin/login")) return true;
      if (pathname.startsWith("/admin")) return !!auth?.user;
      return true;
    },
  },
  providers: [],
} satisfies NextAuthConfig;
