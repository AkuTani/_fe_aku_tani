"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { STATES, applyState } from "./model";

type Props = {
  children: ReactNode;
};

export function MejaUjiTumbuhLive({ children }: Props) {
  const [selected, setSelected] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const state = STATES[selected];

  useEffect(() => {
    const svg = root.current?.querySelector("svg");
    if (svg) applyState(svg as SVGSVGElement, state);
  }, [state]);

  return (
    <div className="akutani-figure-card" ref={root}>
      <div className="akutani-figure-head">
        <span>Meja Uji Tumbuh</span>
        <span className="akutani-head-meta">Contoh: Tangerang · 31°C · 78% RH</span>
      </div>

      {children}

      <div className="akutani-readout" aria-live="polite">
        <span className={`akutani-dot${state.ok ? "" : " warn"}`} />
        <strong>{state.name}</strong>
        <span className="akutani-value">
          {state.sampleTemp}°C · {state.sampleHum}% RH
        </span>
        <span className={`akutani-status ${state.ok ? "ok" : "warn"}`}>{state.status}</span>
      </div>
      <p className="akutani-note">{state.note}</p>

      <div className="akutani-chips" role="group" aria-label="Pilih tanaman contoh">
        {STATES.map((item, index) => (
          <button
            key={item.name}
            type="button"
            className={`akutani-chip${index === selected ? " active" : ""}`}
            aria-pressed={index === selected}
            onClick={() => setSelected(index)}
          >
            <span>{item.name}</span>
            <small>
              {item.temp[0]}–{item.temp[1]}°C · {item.hum[0]}–{item.hum[1]}%
            </small>
          </button>
        ))}
      </div>

      <div className="akutani-legend">
        <span>
          <i className="arc" aria-hidden="true" />
          Busur = rentang aman
        </span>
        <span>
          <i className="ideal" aria-hidden="true" />
          Jarum krem = titik ideal
        </span>
        <span>
          <i className="sample" aria-hidden="true" />
          Jarum hijau = kondisi contoh
        </span>
      </div>
      <p className="akutani-hint">Klik kartu di atas untuk melihat state lain.</p>
    </div>
  );
}
