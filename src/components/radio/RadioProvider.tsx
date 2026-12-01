"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

import { RAIN_DEFAULT, RAIN_LEVEL, RAIN_SRC, SLEEP_MINUTES, STATIONS, type Station } from "@/lib/radio-stations";
import { startNoise } from "./noise";
import { RadioPanel } from "./RadioPanel";

type RadioState = {
  playing: boolean;
  station: Station;
  volume: number;
  rain: boolean;
  rainVolume: number;
  sleepTimer: boolean;
  endsAt: number | null;
  error: string | null;
  panelOpen: boolean;
  toggle: () => void;
  play: (id?: string) => void;
  stop: () => void;
  next: () => void;
  setVolume: (v: number) => void;
  setRain: (on: boolean) => void;
  setRainVolume: (v: number) => void;
  setSleepTimer: (on: boolean) => void;
  setPanelOpen: (open: boolean) => void;
};

const RadioContext = createContext<RadioState | null>(null);
const STORAGE_KEY = "hiperfoco:radio";

export function useRadio() {
  const ctx = useContext(RadioContext);
  if (!ctx) throw new Error("useRadio precisa do RadioProvider");
  return ctx;
}

export function isTypingTarget(target: EventTarget | null) {
  const el = target as HTMLElement | null;
  return !!el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName));
}

const nextId = (id: string) => {
  const i = STATIONS.findIndex((s) => s.id === id);
  return STATIONS[(i + 1) % STATIONS.length].id;
};

export function RadioProvider({ children, mediaBase = "" }: { children: React.ReactNode; mediaBase?: string }) {
  // Áudios servidos do R2 quando RADIO_BASE_URL está definido; senão, de /public
  const media = useCallback((path: string) => (mediaBase ? `${mediaBase.replace(/\/$/, "")}${path}` : path), [mediaBase]);
  const [stationId, setStationId] = useState(STATIONS[0].id);
  const [volume, setVolumeState] = useState(0.35);
  const [rain, setRainState] = useState(false);
  const [rainVolume, setRainVolumeState] = useState(RAIN_DEFAULT);
  const rainVolumeRef = useRef(rainVolume);
  rainVolumeRef.current = rainVolume;
  const [sleepTimer, setSleepTimerState] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [endsAt, setEndsAt] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const rainGainRef = useRef<GainNode | null>(null);
  const stopRainRef = useRef<(() => void) | null>(null);
  const rainBufferRef = useRef<Promise<AudioBuffer> | null>(null);
  const currentRef = useRef(stationId);
  const volumeRef = useRef(volume);
  volumeRef.current = volume;

  const station = STATIONS.find((s) => s.id === stationId) ?? STATIONS[0];

  // Lembra faixa, volume, chuva e timer. Nunca lembra "tocando": sem autoplay.
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
      if (saved?.stationId && STATIONS.some((s) => s.id === saved.stationId)) setStationId(saved.stationId);
      if (typeof saved?.volume === "number") setVolumeState(saved.volume);
      if (typeof saved?.rain === "boolean") setRainState(saved.rain);
      if (typeof saved?.rainVolume === "number") setRainVolumeState(saved.rainVolume);
      if (typeof saved?.sleepTimer === "boolean") setSleepTimerState(saved.sleepTimer);
    } catch {}
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ stationId, volume, rain, rainVolume, sleepTimer }));
  }, [stationId, volume, rain, rainVolume, sleepTimer]);

  const audioCtx = useCallback(() => {
    const Ctor =
      window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctxRef.current ??= new Ctor();
    void ctxRef.current.resume();
    return ctxRef.current;
  }, []);

  /** Toca uma faixa; quando ela acaba, segue para a próxima da lista. Não mexe no timer. */
  const startTrack = useCallback((id: string) => {
    const target = STATIONS.find((s) => s.id === id) ?? STATIONS[0];
    currentRef.current = target.id;
    setStationId(target.id);
    audioRef.current ??= new Audio();
    const audio = audioRef.current;
    audio.onended = () => startTrack(nextId(currentRef.current));
    audio.onerror = () => {
      setError(`“${target.name}” não carregou; pulei pra próxima.`);
      startTrack(nextId(target.id));
    };
    audio.src = media(target.src);
    audio.volume = volumeRef.current;
    audio.play().catch(() => {});
  }, [media]);

  const stop = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.onended = null;
      audio.onerror = null;
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
    }
    setPlaying(false);
    setEndsAt(null);
  }, []);

  const play = useCallback(
    (id?: string) => {
      setError(null);
      startTrack(id ?? stationId);
      setPlaying(true);
      setEndsAt(sleepTimer ? Date.now() + SLEEP_MINUTES * 60_000 : null);
    },
    [stationId, sleepTimer, startTrack],
  );

  const next = useCallback(() => {
    setError(null);
    startTrack(nextId(currentRef.current));
  }, [startTrack]);

  const toggle = useCallback(() => (playing ? stop() : play()), [playing, play, stop]);

  // Chuva por cima: toca só com a rádio ligada, baixinha
  useEffect(() => {
    if (!(playing && rain)) {
      stopRainRef.current?.();
      stopRainRef.current = null;
      return;
    }
    if (stopRainRef.current) return;
    const ctx = audioCtx();
    if (!rainGainRef.current) {
      rainGainRef.current = ctx.createGain();
      rainGainRef.current.connect(ctx.destination);
    }
    // Entra devagar, sem susto
    const gainNode = rainGainRef.current;
    const g = gainNode.gain;
    g.cancelScheduledValues(ctx.currentTime);
    g.setValueAtTime(0, ctx.currentTime);
    g.linearRampToValueAtTime(volumeRef.current * RAIN_LEVEL * rainVolumeRef.current, ctx.currentTime + 2);

    // Gravação real em loop sem emenda (AudioBuffer). Se falhar, usa a chuva gerada.
    let cancelled = false;
    let src: AudioBufferSourceNode | null = null;
    stopRainRef.current = () => {
      cancelled = true;
      try {
        src?.stop();
      } catch {}
      src?.disconnect();
    };
    (rainBufferRef.current ??= fetch(media(RAIN_SRC))
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.arrayBuffer();
      })
      .then((b) => ctx.decodeAudioData(b)))
      .then((buffer) => {
        if (cancelled) return;
        src = ctx.createBufferSource();
        src.buffer = buffer;
        src.loop = true;
        src.connect(gainNode);
        src.start();
      })
      .catch(() => {
        rainBufferRef.current = null;
        if (!cancelled) stopRainRef.current = startNoise(ctx, "rain", gainNode);
      });
  }, [playing, rain, audioCtx, media]);

  const setVolume = useCallback((v: number) => {
    setVolumeState(v);
    if (audioRef.current) audioRef.current.volume = v;
    if (rainGainRef.current) rainGainRef.current.gain.value = v * RAIN_LEVEL * rainVolumeRef.current;
  }, []);

  const setRainVolume = useCallback((v: number) => {
    setRainVolumeState(v);
    rainVolumeRef.current = v;
    const ctx = ctxRef.current;
    const g = rainGainRef.current?.gain;
    if (ctx && g) {
      g.cancelScheduledValues(ctx.currentTime);
      g.setTargetAtTime(volumeRef.current * RAIN_LEVEL * v, ctx.currentTime, 0.1);
    }
  }, []);

  const setSleepTimer = useCallback(
    (on: boolean) => {
      setSleepTimerState(on);
      setEndsAt(on && playing ? Date.now() + SLEEP_MINUTES * 60_000 : null);
    },
    [playing],
  );

  // Desliga sozinha: vira o sinal de pausa
  useEffect(() => {
    if (!endsAt) return;
    const t = window.setTimeout(stop, Math.max(0, endsAt - Date.now()));
    return () => window.clearTimeout(t);
  }, [endsAt, stop]);

  // Atalho r
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || isTypingTarget(e.target)) return;
      if (e.key === "r") toggle();
      if (e.key === "Escape" && panelOpen) setPanelOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggle, panelOpen]);

  useEffect(
    () => () => {
      stop();
      stopRainRef.current?.();
    },
    [stop],
  );

  const value = useMemo<RadioState>(
    () => ({
      playing,
      station,
      volume,
      rain,
      rainVolume,
      sleepTimer,
      endsAt,
      error,
      panelOpen,
      toggle,
      play,
      stop,
      next,
      setVolume,
      setRain: setRainState,
      setRainVolume,
      setSleepTimer,
      setPanelOpen,
    }),
    [playing, station, volume, rain, rainVolume, setRainVolume, sleepTimer, endsAt, error, panelOpen, toggle, play, stop, next, setVolume, setSleepTimer],
  );

  return (
    <RadioContext.Provider value={value}>
      {children}
      <RadioPanel />
    </RadioContext.Provider>
  );
}
