import Link from "next/link";

export default function NotFound() {
  return (
    <main className="site-main">
      <div className="column page">
        <p className="label">404</p>
        <h1>Onde eu estava mesmo?</h1>
        <p className="lead">Essa página não existe, ou se perdeu no meio de uma tangente.</p>
        <p>
          <Link href="/" className="label">
            ← voltar pros textos
          </Link>
        </p>
      </div>
    </main>
  );
}
