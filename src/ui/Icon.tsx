const PATHS: Record<string, string> = {
  chev: 'M6 9l6 6 6-6',
  walk: 'M13 4a1.5 1.5 0 1 0 0-.01M9 21l2.5-6 2.5 2v4M10 9.5l-2 3.5M10 9.5l3-1.5 2 3.5 3 1M11.5 15l-1-5.5',
  sun: 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4',
  moon: 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z',
  layers: 'M12 2l10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5',
  plan: 'M3 3h18v18H3zM3 9h8M11 3v18M15 13h6M15 13v8',
  drone: 'M5 4a2 2 0 1 0 .01 0M19 4a2 2 0 1 0 .01 0M5 16a2 2 0 1 0 .01 0M19 16a2 2 0 1 0 .01 0M9 9h6v4H9zM6.5 7.5L9 9M17.5 7.5L15 9M6.5 16.5L9 13M17.5 16.5L15 13',
  home: 'M3 11l9-8 9 8M5 9.5V21h5v-6h4v6h5V9.5',
  camera: 'M3 7h4l2-3h6l2 3h4v13H3zM12 10a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z',
  grid: 'M3 3h8v8H3zM13 3h8v8h-8zM3 13h8v8H3zM13 13h8v8h-8z',
  star: 'M12 2l3 6.5 7 .8-5.2 4.8 1.5 7L12 17.6 5.7 21l1.5-7L2 9.3l7-.8z',
  check: 'M20 6L9 17l-5-5',
  help: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01',
  close: 'M18 6L6 18M6 6l12 12',
  eye: 'M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  door: 'M4 21V3h11v18M15 21h5M11 12h.01',
  cut: 'M3 7l9-4 9 4-9 4zM3 12l9 4 9-4M12 11v10',
  up: 'M12 19V5M5 12l7-7 7 7',
  down: 'M12 5v14M19 12l-7 7-7-7',
  left: 'M19 12H5M12 19l-7-7 7-7',
  right: 'M5 12h14M12 5l7 7-7 7',
  rotl: 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5',
  rotr: 'M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5',
  cine: 'M2 7h14v10H2zM16 10l6-3v10l-6-3',
  play: 'M7 4l13 8-13 8z',
  pause: 'M7 4h3v16H7zM14 4h3v16h-3z',
  film: 'M3 4h18v16H3zM3 9h18M3 15h18M8 4v5M16 4v5M8 15v5M16 15v5',
  run: 'M13 4a1.5 1.5 0 1 0 0-.01M5 21l4-7 3 2 1 5M6 12l3-4 4 1 3 3h3M9 8l2 5',
}

export function Icon({ name, size = 16 }: { name: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={PATHS[name]} />
    </svg>
  )
}
