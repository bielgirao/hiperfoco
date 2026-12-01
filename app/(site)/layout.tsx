import "lenis/dist/lenis.css";

import { SiteHeader } from "@/components/SiteHeader";
import { SmoothScroll } from "@/components/SmoothScroll";
import { RadioProvider } from "@/components/radio/RadioProvider";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <RadioProvider mediaBase={process.env.RADIO_BASE_URL ?? ""}>
      <SmoothScroll />
      <a href="#conteudo" className="skip">
        pular para o conteúdo
      </a>
      <SiteHeader />
      <main id="conteudo" className="site-main">
        {children}
      </main>
    </RadioProvider>
  );
}
