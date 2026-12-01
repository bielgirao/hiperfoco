import { RADIO_ARTIST, RAIN_CREDITS } from "@/lib/radio-stations";
import { NewsletterLink } from "./Newsletter";

export function FooterLinks() {
  return (
    <div className="footer-row">
      <nav className="footer-links" aria-label="Links">
        <a href="https://girao.dev" target="_blank" rel="noreferrer">
          girao.dev
        </a>
        <NewsletterLink />
        <a href="/rss.xml">rss</a>
      </nav>
      <p className="footer-credit">
        músicas da rádio:{" "}
        <a href={RADIO_ARTIST.url} target="_blank" rel="noreferrer">
          {RADIO_ARTIST.name}
        </a>{" "}
        ·{" "}
        <a href={RADIO_ARTIST.licenseUrl} target="_blank" rel="noreferrer">
          {RADIO_ARTIST.license}
        </a>{" "}
        · chuva:{" "}
        {RAIN_CREDITS.map((c, i) => (
          <span key={c.url}>
            {i > 0 && ", "}
            <a href={c.url} target="_blank" rel="noreferrer" title={c.title}>
              {c.author}
            </a>
          </span>
        ))}{" "}
        (Freesound)
      </p>
    </div>
  );
}
