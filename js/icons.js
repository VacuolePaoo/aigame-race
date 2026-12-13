const glyphs = {
  wrench: '<path d="M14 6a6 6 0 0 0-1 6L3 19l2 3 9-9a6 6 0 0 0 8-7l-4 4-4-4 4-4a6 6 0 0 0-4 4Z"/>',
  engine: '<path d="M3 10h3l3-3h7v3h3v7h-4l-2 2H7L4 16H2v-6M8 3h7M11 3v4M22 9v9"/>',
  gearbox:
    '<path d="M5 5v14M12 5v14M19 5v7H5"/><circle cx="5" cy="5" r="2"/><circle cx="12" cy="5" r="2"/><circle cx="19" cy="5" r="2"/>',
  wheel: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><path d="M12 6v6l4 4m-4-4-4 4"/>',
  spring: '<path d="M12 2v3m0 14v3M6 5h12M6 9l12-3M6 13l12-3M6 17l12-3M6 19h12"/>',
  body: '<path d="M3 5h18v5H3zM7 10l3 8m7-8-3 8M4 19h16M2 4v8m20-8v8"/>',
  rotate: '<path d="M6 8C.5 9-1 16 11 17h2m-3-3 3 3-3 3m8-4c6-1 7-9-6-9H9m3-3L9 7l3 3"/>',
  save: '<path d="M3 3h14l4 4v14H3zM7 3v6h9V3M7 21v-8h10v8"/>',

  sound: '<path d="M11 4 5 9H2v6h3l6 5zM15 8q4 4 0 8M18.4 4.7q7.2 7.3 0 14.6"/>',
  mute: '<path d="M11 4 5 9H2v6h3l6 5zM16 9l6 6m-6 0 6-6"/>',
  settings:
    '<path d="m9.6 3 .5-1h3.8l.7 2.6 2.3 1.3 2.6-.6 1.9 3.4-1.8 2v2.6l1.8 2-1.9 3.4-2.6-.6-2.3 1.3-.7 2.6h-3.8l-.7-2.6-2.3-1.3-2.6.6-1.9-3.4 1.8-2v-2.6l-1.8-2 1.9-3.4 2.6.6 2.3-1.3z"/><circle cx="12" cy="12" r="3.6"/>',
  expand: '<path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/>',
  shrink: '<path d="M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5"/>',
  car: '<path d="m4 10 2.4-5.2Q7 4 9 4h6q2 0 2.6.8L20 10l2 2v6H2v-6ZM3 18v2h2v-2m14 0v2h2v-2M2 9l2 1h16l2-1M5 14l2 .5m12-.5-2 .5"/>',
  track:
    '<g transform="skewX(-13) translate(5 0)"><path d="M2 22V3h18v12H2"/><path fill="currentColor" stroke="none" d="M2 3h4.5v4H2zm9 0h4.5v4H11zM6.5 7H11v4H6.5zm9 0H20v4h-4.5zM2 11h4.5v4H2zm9 0h4.5v4H11z"/></g>',
  trophy: '<path d="M6 3h12v4c0 6-3 9-6 9s-6-3-6-9zM6 5H2c0 5 1 7 5 7m11-7h4c0 5-1 7-5 7m-5 4v4m-4 1h8"/>',
  gamepad: '<path d="M8 6h8q5-1 6 10 0 5-4 2l-3-3H9l-3 3q-4 3-4-2Q3 5 8 6zM6 10.5h4m-2-2v4m7-1h.1m2.6-2h.1"/>',
  go: '<path fill="currentColor" stroke="none" d="M0 4h5l6 8-6 8H0l6-8zm9 0h5l6 8-6 8H9l6-8z"/>',
  prev: '<path d="m15 5-7 7 7 7"/>',
  next: '<path d="m9 5 7 7-7 7"/>',
  pause: '<path d="M8 5v14m8-14v14" stroke-width="4"/>',
  play: '<path fill="currentColor" d="m6 4 13 8-13 8z"/>',
  close: '<path d="M5 5l14 14M5 19 19 5"/>',
  check: '<path d="m4 12 5 5 11-11" stroke-width="3"/>',
  reset: '<path d="M4 10a8.5 8.5 0 1 1 .7 6M4 4v6h6"/>',
  back: '<path d="m10 5-7 7 7 7M3 12h18"/>',
  bolt: '<path fill="currentColor" stroke="none" d="M12 1h8l-6 8h7L6 24l4-11H3Z"/>',
  clock: '<circle cx="12" cy="13" r="8.5"/><path d="M10 1h4m-2 7v5l3 2m3-9 2-2"/>',
  location: '<path d="M20 10q0 5-8 12-8-7-8-12a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/>',
  road: '<path d="M7 3 2 21M17 3l5 18M12 4v2m0 4v3m0 4v4"/>',
};
function icon(name) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${glyphs[name]}</svg>`;
}
