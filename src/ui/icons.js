const s = (d, o = '') => `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${o}>${d}</svg>`;
export const ICON = {
  dna: s('<path d="M14 5c0 10 20 13 20 19S14 33 14 43M34 5c0 10-20 13-20 19s20 9 20 19M17 11h14M19 18h10M19 30h10M17 37h14"/>'),
  cell: s('<rect x="4" y="13" width="40" height="22" rx="11"/><path d="M14 24c3-5 6 5 9 0s6 5 10 0M44 24c3 0 2 4 4 4"/>'),
  lock: s('<path d="M4 34h40"/><path d="M15 30V17a9 9 0 0118 0v13z" fill="currentColor" fill-opacity=".3"/><path d="M18 34v-4M30 34v-4"/>'),
  stop: s('<circle cx="24" cy="24" r="18"/><path d="M12 12l24 24"/>'),
  key: s('<path d="M12 17l7-4 7 4v8l-7 4-7-4z" fill="currentColor" fill-opacity=".3"/><path d="M26 25l8 4M34 27l6 3v7l-6 3-6-3v-7z"/>'),
  bolt: s('<path d="M27 4L10 27h12l-2 17 18-24H26z" fill="currentColor" fill-opacity=".3"/>'),
  down: s('<path d="M24 6v30M12 26l12 12 12-12"/>'), up: s('<path d="M24 42V12M12 22l12-12 12 12"/>'),
  arrow: s('<path d="M4 30h40M14 30V14h20M27 7l8 7-8 7"/>'), cut: s('<circle cx="13" cy="24" r="8"/><circle cx="35" cy="24" r="8"/><path d="M24 6v8M24 34v8M20 24h8" stroke-dasharray="4 4"/>'),
  swap: s('<path d="M8 17h30M30 8l9 9-9 9M40 33H10M18 24l-9 9 9 9"/>'), grid: s('<rect x="6" y="6" width="15" height="15" rx="3"/><rect x="27" y="6" width="15" height="15" rx="3"/><rect x="6" y="27" width="15" height="15" rx="3"/><rect x="27" y="27" width="15" height="15" rx="3" fill="currentColor"/>'),
  ribo: s('<path d="M4 30h40"/><path d="M11 26a13 13 0 0126 0z" fill="currentColor" fill-opacity=".3"/><path d="M13 34h22c-1 6-5 8-11 8s-10-2-11-8z"/>'), loop: s('<path d="M4 42h15V20a5 5 0 1110 0v22h15M19 26h10M19 33h10"/>'),
  scale: s('<path d="M24 8v32M14 40h20M8 14h32M8 14l-5 13h10zM40 14l-5 13h10z"/>'), mut: s('<path d="M4 24h12M32 24h12M18 12l12 24M30 12L18 36"/>'), q: s('<circle cx="24" cy="24" r="19"/><path d="M18 19c0-8 13-7 12 0-1 5-6 4-6 9M24 35v.5"/>'), ok: s('<path d="M7 26l11 11L41 11"/>'), energy: s('<rect x="5" y="15" width="34" height="18" rx="5"/><path d="M43 21v6M12 21v6M19 21v6"/>'),
};
const c = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const UI = {
  prev: c('<path d="M15 5l-7 7 7 7"/>'), next: c('<path d="M9 5l7 7-7 7"/>'), point: c('<rect x="3" y="7" width="13" height="12" rx="2.5"/><path d="M8 4h10a3 3 0 013 3v8"/>'), deck: c('<rect x="4" y="9" width="16" height="11" rx="2.5"/><path d="M6 6h12M8 3h8"/>'), replay: c('<path d="M4 12a8 8 0 108-8 8 8 0 00-6.500 3.300M5 3v5h5"/>'),
  pause: c('<path d="M8 5v14M16 5v14"/>'), play: c('<path d="M7 4l13 8-13 8z" fill="currentColor"/>'), reset: c('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/><circle cx="12" cy="12" r="2.500"/>'), notes: c('<path d="M5 3h14v18H5zM9 8h6M9 12h6M9 16h3"/>'), full: c('<path d="M9 3H3v6M15 3h6v6M9 21H3v-6M15 21h6v-6"/>'),
};
