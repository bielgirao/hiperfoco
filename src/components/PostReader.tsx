"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

import { FOCUS_EVENT } from "./SiteHeader";
import { scrollToCenter } from "./SmoothScroll";
import { RadioPill } from "./radio/RadioPill";
import { isTypingTarget } from "./radio/RadioProvider";

const WPM = 220;
const WIDE = 1180;

function words(el: Element) {
  return (el.textContent ?? "").split(/\s+/).filter(Boolean).length;
}

function blocksOf(prose: HTMLElement) {
  return Array.from(prose.children).filter((el) => !el.classList.contains("tangent")) as HTMLElement[];
}

function fmtClock(ms: number) {
  const s = Math.floor(ms / 1000);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

/** Leitura de um texto: barra de progresso, tangentes na margem e modo foco. */
export function PostReader({ children }: { children: React.ReactNode }) {
  const proseRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const [focus, setFocus] = useState(false);
  const [current, setCurrent] = useState(0);
  const [total, setTotal] = useState(0);
  const [minutesLeft, setMinutesLeft] = useState(0);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());

  // Marca o documento como "tem leitor" (mostra o botão de modo foco no topo)
  useEffect(() => {
    const html = document.documentElement;
    html.dataset.reader = "on";
    return () => {
      delete html.dataset.reader;
      delete html.dataset.focus;
    };
  }, []);

  // Tangentes: na margem em telas largas, recolhidas em telas estreitas
  useLayoutEffect(() => {
    const prose = proseRef.current;
    if (!prose) return;
    const place = () => {
      const wide = window.innerWidth >= WIDE;
      prose.classList.toggle("tangents-margin", wide);
      prose.classList.toggle("tangents-inline", !wide);
      let floor = 0;
      for (const aside of prose.querySelectorAll<HTMLElement>(".tangent")) {
        if (!wide) {
          aside.style.top = "";
          continue;
        }
        const prev = aside.previousElementSibling as HTMLElement | null;
        const top = Math.max(prev ? prev.offsetTop + 4 : 0, floor);
        aside.style.top = `${top}px`;
        floor = top + aside.offsetHeight + 24;
      }
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(prose);
    window.addEventListener("resize", place);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", place);
    };
  }, []);

  // Abre/fecha tangente pelo rótulo
  useEffect(() => {
    const prose = proseRef.current;
    if (!prose) return;
    const onClick = (e: MouseEvent) => {
      const label = (e.target as HTMLElement).closest(".tangent-label");
      if (!label) return;
      const aside = label.closest(".tangent");
      const open = aside?.classList.toggle("is-open");
      label.setAttribute("aria-expanded", String(!!open));
    };
    prose.addEventListener("click", onClick);
    return () => prose.removeEventListener("click", onClick);
  }, []);

  // Progresso + parágrafo atual
  const measure = useCallback(() => {
    const prose = proseRef.current;
    if (!prose) return;
    const rect = prose.getBoundingClientRect();
    const vh = window.innerHeight;
    const progress = Math.min(1, Math.max(0, (vh * 0.5 - rect.top) / rect.height));
    if (progressRef.current) progressRef.current.style.transform = `scaleX(${progress})`;

    const blocks = blocksOf(prose);
    const mid = vh / 2;
    let best = 0;
    let bestDist = Infinity;
    blocks.forEach((b, i) => {
      const r = b.getBoundingClientRect();
      const d = mid < r.top ? r.top - mid : mid > r.bottom ? mid - r.bottom : 0;
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    });
    blocks.forEach((b, i) => {
      b.dataset.dist = String(Math.min(Math.abs(i - best), 3));
      b.classList.toggle("is-current", i === best);
      const next = b.nextElementSibling;
      b.classList.toggle("has-tangent", !!next?.classList.contains("tangent"));
    });
    const left = blocks.slice(best).reduce((n, b) => n + words(b), 0);
    setCurrent(best);
    setTotal(blocks.length);
    setMinutesLeft(Math.max(1, Math.round(left / WPM)));
  }, []);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [measure]);

  const enter = useCallback(() => {
    setFocus(true);
    setStartedAt(Date.now());
  }, []);
  const exit = useCallback(() => setFocus(false), []);

  useEffect(() => {
    const html = document.documentElement;
    if (focus) html.dataset.focus = "on";
    else delete html.dataset.focus;
    if (!focus) return;
    // Centraliza o parágrafo atual ao entrar (depois do padding do modo foco aplicar)
    const prose = proseRef.current;
    const block = prose && blocksOf(prose)[current];
    const raf = requestAnimationFrame(() => block && scrollToCenter(block, 1.4));
    const t = window.setInterval(() => setNow(Date.now()), 1000);

    // Quando a rolagem para, assenta devagar no parágrafo mais próximo do centro
    let settle = 0;
    let stepping = false;
    const onScrollEnd = () => {
      window.clearTimeout(settle);
      settle = window.setTimeout(() => {
        if (stepping) return;
        const p = proseRef.current;
        const b = p && blocksOf(p).find((el) => el.classList.contains("is-current"));
        if (!b) return;
        const r = b.getBoundingClientRect();
        const off = r.top + r.height / 2 - window.innerHeight / 2;
        // Só ajusta quando está perto e o bloco cabe na tela (não briga com quem está lendo)
        if (Math.abs(off) > 8 && Math.abs(off) < window.innerHeight * 0.3 && r.height < window.innerHeight * 0.7) {
          stepping = true;
          scrollToCenter(b, 0.9);
          window.setTimeout(() => (stepping = false), 950);
        }
      }, 650);
    };
    window.addEventListener("scroll", onScrollEnd, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(t);
      window.clearTimeout(settle);
      window.removeEventListener("scroll", onScrollEnd);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focus]);

  // Atalhos: f entra/sai, esc sai, t abre a tangente do parágrafo atual,
  // ↓ / j / espaço e ↑ / k andam um parágrafo por vez no modo foco
  useEffect(() => {
    const toggle = () => (focus ? exit() : enter());
    const step = (dir: 1 | -1) => {
      const prose = proseRef.current;
      if (!prose) return;
      const blocks = blocksOf(prose);
      const target = blocks[Math.min(blocks.length - 1, Math.max(0, current + dir))];
      if (target) scrollToCenter(target, 1.1);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || isTypingTarget(e.target)) return;
      if (document.querySelector(".radio-panel")) return;
      if (e.key === "f") toggle();
      else if (e.key === "Escape" && focus) exit();
      else if (e.key === "t") {
        const prose = proseRef.current;
        const next = prose && blocksOf(prose)[current]?.nextElementSibling;
        if (next?.classList.contains("tangent")) next.classList.toggle("is-open");
      } else if (focus && ["ArrowDown", "j", " ", "PageDown"].includes(e.key) && !e.shiftKey) {
        e.preventDefault();
        step(1);
      } else if (focus && (["ArrowUp", "k", "PageUp"].includes(e.key) || (e.key === " " && e.shiftKey))) {
        e.preventDefault();
        step(-1);
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener(FOCUS_EVENT, toggle);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(FOCUS_EVENT, toggle);
    };
  }, [focus, enter, exit, current]);

  return (
    <>
      <div className="read-progress" aria-hidden="true">
        <div ref={progressRef} />
      </div>
      <div ref={proseRef} className="prose">
        {children}
      </div>
      {focus && (
        <>
          <button type="button" className="focus-exit" onClick={exit}>
            <kbd>esc</kbd> sair do foco
          </button>
          <div className="focus-status" role="status">
            <span className="dot" aria-hidden="true" />
            <span className="focus-clock">sessão de foco {fmtClock(now - (startedAt ?? now))}</span>
            <span className="focus-meta">
              parágrafo {current + 1} de {total} · ~{minutesLeft} min restantes
            </span>
            <RadioPill />
          </div>
        </>
      )}
    </>
  );
}
