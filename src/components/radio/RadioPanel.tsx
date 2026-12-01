"use client";

import { useEffect, useRef } from "react";

import { RADIO_ARTIST, SLEEP_MINUTES, STATIONS } from "@/lib/radio-stations";
import { useRadio } from "./RadioProvider";

export function RadioPanel() {
  const r = useRadio();
  const ref = useRef<HTMLDivElement>(null);

  // Fecha ao clicar fora (o próprio botão da pílula alterna)
  useEffect(() => {
    if (!r.panelOpen) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as HTMLElement;
      if (ref.current?.contains(t) || t.closest(".radio-pill")) return;
      r.setPanelOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [r]);

  if (!r.panelOpen) return null;

  return (
    <>
      <div className="radio-scrim" aria-hidden="true" />
      {/* data-lenis-prevent: a rolagem suave do site não engole a roda do mouse aqui dentro */}
      <div ref={ref} className="radio-panel" role="dialog" aria-label="Rádio hiperfoco" data-lenis-prevent>
        <div className="radio-sec radio-top">
          <div className="radio-head">
            <span className="label">rádio</span>
            <button type="button" className="radio-close" onClick={() => r.setPanelOpen(false)} aria-label="Fechar">
              esc
            </button>
          </div>

          <div className="radio-now focus-frame">
            <button
              type="button"
              className="radio-play"
              onClick={r.toggle}
              aria-label={r.playing ? "Pausar" : "Tocar"}
            >
              {r.playing ? (
                <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
                  <rect x="3" y="2" width="3.5" height="12" rx="1" />
                  <rect x="9.5" y="2" width="3.5" height="12" rx="1" />
                </svg>
              ) : (
                <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M4 2.5v11l9.5-5.5z" />
                </svg>
              )}
            </button>
            <div className="radio-now-text">
              <strong>{r.station.name}</strong>
              <span className="radio-credit">
                <a href={r.station.url} target="_blank" rel="noreferrer">
                  {r.station.title}
                </a>{" "}
                · {RADIO_ARTIST.name} · {RADIO_ARTIST.license}
              </span>
            </div>
            {r.playing && (
              <button type="button" className="radio-skip" onClick={r.next} aria-label="Próxima faixa">
                <svg width="12" height="12" viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M2.5 2.5v11l8-5.5z" />
                  <rect x="11.5" y="2.5" width="2.5" height="11" rx="1" />
                </svg>
              </button>
            )}
          </div>

          <label className="radio-volume">
            <span>vol</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={r.volume}
              onChange={(e) => r.setVolume(Number(e.target.value))}
              style={{ ["--fill" as string]: `${r.volume * 100}%` }}
            />
            <b>{Math.round(r.volume * 100)}%</b>
          </label>
          {r.error && <p className="radio-error">{r.error}</p>}
        </div>

        <ul className="radio-sec radio-stations">
          {STATIONS.map((s) => {
            const active = s.id === r.station.id;
            return (
              <li key={s.id}>
                <button
                  type="button"
                  className={active ? "is-active" : undefined}
                  aria-pressed={active && r.playing}
                  onClick={() => r.play(s.id)}
                >
                  <span className="dot" aria-hidden="true" />
                  <span className="radio-station-name">{s.name}</span>
                  <span className="radio-station-desc">{s.description}</span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="radio-sec radio-toggles">
          <Toggle
            label={
              <>
                <RainIcon on={r.rain} /> chuva por cima
              </>
            }
            hint={
              r.rain ? (
                <input
                  type="range"
                  className="radio-mini-range"
                  min={0.1}
                  max={1}
                  step={0.05}
                  value={r.rainVolume}
                  onChange={(e) => r.setRainVolume(Number(e.target.value))}
                  aria-label="Volume da chuva"
                  style={{ ["--fill" as string]: `${((r.rainVolume - 0.1) / 0.9) * 100}%` }}
                />
              ) : (
                "baixinha"
              )
            }
            checked={r.rain}
            onChange={r.setRain}
            aria="Chuva baixinha por cima da música"
          />
          <Toggle
            label={`desligar em ${SLEEP_MINUTES} min`}
            hint="pausa"
            checked={r.sleepTimer}
            onChange={r.setSleepTimer}
            aria={`Desligar sozinha em ${SLEEP_MINUTES} minutos`}
          />
        </div>
      </div>
    </>
  );
}

function Toggle({
  label,
  hint,
  checked,
  onChange,
  aria,
}: {
  label: React.ReactNode;
  hint: React.ReactNode;
  checked: boolean;
  onChange: (v: boolean) => void;
  aria: string;
}) {
  return (
    <div className="radio-toggle">
      <span className="radio-toggle-label">{label}</span>
      <span className="radio-toggle-hint">{hint}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={aria}
        className="switch"
        onClick={() => onChange(!checked)}
      />
    </div>
  );
}

function RainIcon({ on }: { on: boolean }) {
  return (
    <svg className={`rain-icon${on ? " is-on" : ""}`} width="13" height="13" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M4 2.5 3 6M8.5 2.5 7.5 6M13 2.5 12 6M6 8.5 5 12M10.5 8.5 9.5 12" />
    </svg>
  );
}
