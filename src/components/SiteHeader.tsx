"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Wordmark } from "./Wordmark";
import { RadioPill } from "./radio/RadioPill";

export const FOCUS_EVENT = "hiperfoco:toggle-focus";

export function SiteHeader() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  return (
    <header className="site-header">
      <Wordmark />
      <nav className="site-nav" aria-label="Principal">
        <Link href="/" className={isHome ? "is-active" : undefined}>
          textos
        </Link>
        <Link href="/sobre" className={pathname === "/sobre" ? "is-active" : undefined}>
          sobre
        </Link>
        <span className="nav-sep" aria-hidden="true" />
        <RadioPill />
        <button
          type="button"
          className="focus-toggle"
          onClick={() => window.dispatchEvent(new Event(FOCUS_EVENT))}
        >
          modo foco <kbd>f</kbd>
        </button>
      </nav>
    </header>
  );
}
