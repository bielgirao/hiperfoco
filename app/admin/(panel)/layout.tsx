import Link from "next/link";

import { auth } from "@/lib/auth";
import { logout } from "@/lib/actions/auth";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  return (
    <>
      <header className="admin-bar">
        <Link href="/admin" className="admin-brand">
          hiper<span className="focus-frame">foco</span>
          <em>admin</em>
        </Link>
        <nav>
          <Link href="/admin">textos</Link>
          <Link href="/admin/paginas">páginas</Link>
          <Link href="/admin/newsletter">newsletter</Link>
          <Link href="/admin/conta">conta</Link>
          <Link href="/" target="_blank">
            ver site ↗
          </Link>
          <span className="who">{session?.user?.email}</span>
          <form action={logout}>
            <button type="submit">sair</button>
          </form>
        </nav>
      </header>
      <main className="admin-main">{children}</main>
    </>
  );
}
