"use client";

import Lenis from "lenis";
import { useEffect } from "react";

let instance: Lenis | null = null;

/** Lenis ativo (ou null se o usuário pediu menos movimento). */
export function getLenis() {
  return instance;
}

const easeOutQuint = (t: number) => 1 - Math.pow(1 - t, 5);

/** Rola até deixar o elemento no centro da tela, devagar. */
export function scrollToCenter(el: HTMLElement, duration = 1.1) {
  const rect = el.getBoundingClientRect();
  const offset = -(window.innerHeight / 2 - Math.min(rect.height, window.innerHeight * 0.8) / 2);
  if (instance) {
    instance.scrollTo(el, { offset, duration, easing: easeOutQuint });
  } else {
    window.scrollTo({ top: window.scrollY + rect.top + offset, behavior: "auto" });
  }
}

/** Rolagem suave com inércia leve. No modo foco fica ainda mais lenta. */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ autoRaf: true, lerp: 0.09, wheelMultiplier: 0.9, anchors: true });
    instance = lenis;

    // Ajusta a "calma" conforme o modo foco liga/desliga
    const html = document.documentElement;
    const sync = () => {
      const focus = html.dataset.focus === "on";
      lenis.options.lerp = focus ? 0.06 : 0.09;
      lenis.options.wheelMultiplier = focus ? 0.7 : 0.9;
    };
    const mo = new MutationObserver(sync);
    mo.observe(html, { attributes: true, attributeFilter: ["data-focus"] });

    return () => {
      mo.disconnect();
      lenis.destroy();
      instance = null;
    };
  }, []);
  return null;
}
