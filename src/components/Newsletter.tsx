"use client";

import { useActionState, useEffect, useRef, useState } from "react";

import { subscribe } from "@/lib/actions/newsletter";
import { getLenis } from "./SmoothScroll";

const AUTO_CLOSE_SECONDS = 8;

/** Link discreto no rodapé que abre o cadastro da newsletter num <dialog>. */
export function NewsletterLink() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  // A key remonta o formulário a cada abertura (estado limpo)
  const [round, setRound] = useState(0);

  const show = () => {
    setRound((r) => r + 1);
    setOpen(true);
    dialogRef.current?.showModal();
    getLenis()?.stop();
  };
  const close = () => dialogRef.current?.close();

  return (
    <>
      <button type="button" className="footer-link" onClick={show} aria-haspopup="dialog">
        newsletter
      </button>
      <dialog
        ref={dialogRef}
        className="nl-dialog"
        aria-labelledby="nl-title"
        data-lenis-prevent
        onClose={() => {
          setOpen(false);
          getLenis()?.start();
        }}
        onClick={(e) => {
          // Clique no fundo (fora da caixa) fecha
          if (e.target === dialogRef.current) close();
        }}
      >
        {open && <NewsletterForm key={round} onClose={close} />}
      </dialog>
    </>
  );
}

function NewsletterForm({ onClose }: { onClose: () => void }) {
  const [state, action, pending] = useActionState(subscribe, null);
  // Controlados: o React limpa campos não controlados a cada envio, e um erro apagaria o que foi digitado
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const done = state?.ok === true;
  const errors = state && !state.ok ? state.fieldErrors ?? {} : {};

  return (
    <div className="nl-box">
      <button type="button" className="nl-x" onClick={onClose} aria-label="Fechar">
        esc
      </button>

      {done ? (
        <Success name={state.name} onClose={onClose} />
      ) : (
        <form action={action} className="nl-form" noValidate>
          <p className="label">newsletter</p>
          <h2 id="nl-title">Os textos novos, direto na sua caixa.</h2>
          <p className="nl-lead">
            Um e-mail quando sair texto novo. Sem spam, sem frequência fixa — escrevo quando a cabeça deixa.
          </p>

          <label className="nl-field">
            <span>nome (opcional)</span>
            <input
              name="name"
              autoComplete="given-name"
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label className={`nl-field${errors.email ? " has-error" : ""}`}>
            <span>e-mail</span>
            <input
              name="email"
              type="email"
              autoComplete="email"
              required
              autoFocus
              aria-invalid={!!errors.email}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            {errors.email && <em>{errors.email}</em>}
          </label>
          {/* honeypot */}
          <input name="website" tabIndex={-1} autoComplete="off" className="nl-hp" aria-hidden="true" />

          <label className={`nl-check${errors.consent ? " has-error" : ""}`}>
            <input
              type="checkbox"
              name="consent"
              required
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
            />
            <span>
              Quero receber os textos novos por e-mail. Dá pra sair quando quiser, com um clique no próprio e-mail.
            </span>
          </label>
          {errors.consent && <em className="nl-err">{errors.consent}</em>}
          {state && !state.ok && state.error && <em className="nl-err">{state.error}</em>}

          <button type="submit" className="nl-submit" disabled={pending}>
            {pending ? "assinando…" : "assinar"}
          </button>
        </form>
      )}
    </div>
  );
}

function Success({ name, onClose }: { name: string | null; onClose: () => void }) {
  const [paused, setPaused] = useState(false);
  const [left, setLeft] = useState(AUTO_CLOSE_SECONDS);

  // Fecha sozinho; pausa enquanto o mouse/foco está na caixa
  useEffect(() => {
    if (paused) return;
    if (left <= 0) {
      onClose();
      return;
    }
    const t = window.setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [left, paused, onClose]);

  return (
    <div
      className="nl-success"
      role="status"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="nl-mark focus-frame" aria-hidden="true">
        <span />
      </div>
      <h2 id="nl-title">{name ? `Pronto, ${name}.` : "Pronto, tá anotado."}</h2>
      <p className="nl-lead">
        Quando sair texto novo, ele chega na sua caixa. Prometo não virar mais uma aba aberta na sua cabeça.
      </p>
      <button type="button" className="nl-submit" onClick={onClose}>
        fechar
      </button>
      <div className="nl-timer" aria-hidden="true">
        <span className="mono-xs">{paused ? "pausado" : `fecha sozinho em ${left}s`}</span>
        <div className="nl-bar">
          <i style={{ animationDuration: `${AUTO_CLOSE_SECONDS}s`, animationPlayState: paused ? "paused" : "running" }} />
        </div>
      </div>
    </div>
  );
}
