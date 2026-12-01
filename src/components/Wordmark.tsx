import Link from "next/link";

export function Wordmark() {
  return (
    <Link href="/" className="wordmark" aria-label="hiperfoco.blog — início">
      <span className="w-hiper">hiper</span>
      <span className="w-foco focus-frame">foco</span>
      <span className="w-tld">.blog</span>
    </Link>
  );
}
