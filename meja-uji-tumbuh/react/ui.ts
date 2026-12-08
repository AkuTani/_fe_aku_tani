export const UI_CSS = `
.akutani-figure-card{
  background:#fff;border:1px solid #e7e8e0;border-radius:26px;padding:14px 14px 16px;
  box-shadow:0 1px 2px rgba(31,42,36,.04);min-width:0;color:#1f2a24;
  font-family:Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;
}
.akutani-figure-head{
  display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 12px;
  padding:4px 6px 8px;color:#6b6b6b;font-size:11px;font-weight:700;
  letter-spacing:.12em;text-transform:uppercase;
}
.akutani-figure-art svg{display:block;width:100%;height:auto;overflow:visible}
.akutani-readout{
  display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:4px 4px 0;
  padding:12px 14px;border:1px solid #e7e8e0;border-radius:16px;background:#fbfbf9;
}
.akutani-dot{width:8px;height:8px;border-radius:999px;background:#4f7a2b;flex:0 0 auto}
.akutani-dot.warn{background:#b7791f}
.akutani-readout strong{font-size:13px;letter-spacing:-.01em}
.akutani-value{font-family:ui-monospace,"SF Mono",Menlo,Consolas,monospace;font-size:11px;color:#6b746d}
.akutani-status{margin-left:auto;padding:4px 9px;border-radius:999px;font-size:11px;font-weight:800;letter-spacing:.03em}
.akutani-status.ok{background:#e6f2d4;color:#35561a}
.akutani-status.warn{background:#f6e8cd;color:#7a4f10}
.akutani-note{margin:8px 4px 0;font-size:12px;line-height:1.5;color:#6b6b6b}
.akutani-chips{display:flex;flex-wrap:wrap;gap:8px;margin:12px 4px 0}
.akutani-chip{
  flex:1 1 0;min-width:110px;display:flex;flex-direction:column;align-items:flex-start;gap:2px;
  padding:9px 11px;border:1px solid #e7e8e0;border-radius:12px;background:#fbfbf9;
  color:#1f2a24;font-family:inherit;text-align:left;cursor:pointer;
  transition:border-color .2s,background .2s,transform .2s;
}
.akutani-chip:hover{border-color:#c8d0b7;transform:translateY(-1px)}
.akutani-chip.active{border-color:#8aa35a;background:#f1f6e5;box-shadow:inset 0 0 0 1px #8aa35a}
.akutani-chip:focus-visible{outline:2px solid #3f7d26;outline-offset:2px}
.akutani-chip span{font-size:11px;font-weight:800}
.akutani-chip small{font-size:11px;color:#6b6b6b;font-weight:600}
.akutani-legend{
  display:flex;flex-wrap:wrap;gap:12px 18px;margin:12px 4px 0;padding-top:10px;
  border-top:1px solid #e7e8e0;color:#6b6b6b;font-size:12px;font-weight:600;
}
.akutani-legend span{display:inline-flex;align-items:center;gap:6px}
.akutani-legend i{display:inline-block;width:14px;height:4px;border-radius:999px}
.akutani-legend .arc{background:#435e19}
.akutani-legend .ideal{background:#8a6a3a;height:2px}
.akutani-legend .sample{background:#435e19;height:2px}
.akutani-hint{margin:8px 4px 0;font-size:12px;color:#6b6b6b}
@media (max-width:880px){
  .akutani-chips{gap:6px}
  .akutani-chip{min-width:0;flex:1 1 calc(33.333% - 4px);padding:8px}
  .akutani-chip span{font-size:11px}
  .akutani-chip small{font-size:11px}
  .akutani-figure-head{font-size:11px;letter-spacing:.08em}
}
@media (max-width:560px){
  .akutani-figure-card{padding:10px 10px 12px;border-radius:20px}
  .akutani-head-meta{display:none}
}
@media (prefers-reduced-motion:reduce){
  .akutani-chip{transition:none}
  .akutani-figure-art [data-needle-ideal],
  .akutani-figure-art [data-needle-sample]{transition:none !important}
}
`;
