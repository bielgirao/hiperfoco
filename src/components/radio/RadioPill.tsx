"use client";

import { useRadio } from "./RadioProvider";

export function RadioPill() {
  const { playing, station, panelOpen, setPanelOpen } = useRadio();
  return (
    <button
      type="button"
      className={`radio-pill${playing ? " is-playing" : ""}`}
      aria-haspopup="dialog"
      aria-expanded={panelOpen}
      onClick={() => setPanelOpen(!panelOpen)}
    >
      <span className="eq" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <span className="radio-pill-label">{playing ? station.name : "rádio"}</span>
      <kbd>r</kbd>
    </button>
  );
}
