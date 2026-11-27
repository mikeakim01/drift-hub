import * as THREE from 'three'

/**
 * Procedural canvas textures. Everything is generated at runtime so the model
 * ships with zero external assets (works offline / in a single HTML file).
 * Textures are cached; geometry UVs are in metres (see primitives.boxGeo),
 * so `tile` = metres covered by one texture repeat.
 */

const cache = new Map<string, THREE.Texture>()

function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

function canvas(size: number, h = size) {
  const c = document.createElement('canvas')
  c.width = size
  c.height = h
  const ctx = c.getContext('2d')!
  return { c, ctx }
}

function finish(c: HTMLCanvasElement, tile: number | [number, number], srgb = true) {
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  const [tx, ty] = Array.isArray(tile) ? tile : [tile, tile]
  t.repeat.set(1 / tx, 1 / ty)
  t.anisotropy = 8
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  t.needsUpdate = true
  return t
}

function cached(key: string, make: () => THREE.Texture) {
  let t = cache.get(key)
  if (!t) {
    t = make()
    cache.set(key, t)
  }
  return t
}

/** speckle + soft blotch noise, neutral grey (tint via material colour) */
function speckle(ctx: CanvasRenderingContext2D, size: number, seed: number, base: number, amp: number, blotch: number, dots = 6000) {
  const r = rng(seed)
  ctx.fillStyle = `rgb(${base},${base},${base})`
  ctx.fillRect(0, 0, size, size)
  for (let i = 0; i < 40; i++) {
    const x = r() * size
    const y = r() * size
    const rad = (0.08 + r() * 0.25) * size
    const v = base + (r() - 0.5) * blotch
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad)
    g.addColorStop(0, `rgba(${v},${v},${v},0.35)`)
    g.addColorStop(1, `rgba(${v},${v},${v},0)`)
    ctx.fillStyle = g
    for (const ox of [-size, 0, size]) for (const oy of [-size, 0, size]) {
      ctx.save()
      ctx.translate(ox, oy)
      ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2)
      ctx.restore()
    }
  }
  for (let i = 0; i < dots; i++) {
    const v = base + (r() - 0.5) * amp
    ctx.fillStyle = `rgba(${v},${v},${v},${0.35 + r() * 0.5})`
    const s = r() < 0.9 ? 1 : 2
    ctx.fillRect(r() * size, r() * size, s, s)
  }
}

export const tex = {
  concrete: () =>
    cached('concrete', () => {
      const { c, ctx } = canvas(512)
      speckle(ctx, 512, 7, 200, 60, 50, 14000)
      // formwork panel joints + tie holes (1.2 x 2.4 m panels over 2.4 m tile)
      ctx.strokeStyle = 'rgba(90,90,90,0.35)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(256, 0); ctx.lineTo(256, 512)
      ctx.moveTo(0, 1); ctx.lineTo(512, 1)
      ctx.stroke()
      ctx.fillStyle = 'rgba(70,70,70,0.45)'
      for (const x of [64, 192, 320, 448]) for (const y of [96, 416]) { ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); ctx.fill() }
      return finish(c, 2.4)
    }),
  polished: () =>
    cached('polished', () => {
      const { c, ctx } = canvas(512)
      speckle(ctx, 512, 11, 205, 30, 40, 9000)
      ctx.strokeStyle = 'rgba(60,60,60,0.4)'
      ctx.lineWidth = 1.5
      ctx.strokeRect(0.5, 0.5, 511, 511) // saw-cut joints every 4 m
      return finish(c, 4)
    }),
  asphalt: () =>
    cached('asphalt', () => {
      const { c, ctx } = canvas(512)
      speckle(ctx, 512, 3, 120, 120, 30, 30000)
      return finish(c, 3)
    }),
  paving: () =>
    cached('paving', () => {
      const { c, ctx } = canvas(512)
      speckle(ctx, 512, 5, 190, 40, 30, 8000)
      const r = rng(9)
      // 600 x 300 pavers, stretcher bond, tile = 1.2 m
      const ph = 512 / 4
      for (let row = 0; row < 4; row++) {
        const off = row % 2 ? 128 : 0
        for (let col = -1; col < 3; col++) {
          const v = 180 + (r() - 0.5) * 30
          ctx.fillStyle = `rgba(${v},${v},${v - 4},0.35)`
          ctx.fillRect(col * 256 + off + 2, row * ph + 2, 252, ph - 4)
        }
        ctx.fillStyle = 'rgba(60,60,60,0.6)'
        ctx.fillRect(0, row * ph, 512, 2)
        for (let col = -1; col < 3; col++) ctx.fillRect(col * 256 + off, row * ph, 2, ph)
      }
      return finish(c, 1.2)
    }),
  grass: () =>
    cached('grass', () => {
      const { c, ctx } = canvas(512)
      const r = rng(13)
      ctx.fillStyle = 'rgb(150,170,120)'
      ctx.fillRect(0, 0, 512, 512)
      for (let i = 0; i < 26000; i++) {
        const g = 120 + r() * 110
        ctx.fillStyle = `rgba(${g * 0.75},${g},${g * 0.6},0.5)`
        ctx.fillRect(r() * 512, r() * 512, 1, 2 + r() * 3)
      }
      return finish(c, 2)
    }),
  timber: () =>
    cached('timber', () => {
      const { c, ctx } = canvas(512)
      const r = rng(21)
      const planks = 8
      const pw = 512 / planks
      for (let p = 0; p < planks; p++) {
        const b = 175 + (r() - 0.5) * 40
        ctx.fillStyle = `rgb(${b},${b * 0.78},${b * 0.58})`
        ctx.fillRect(0, p * pw, 512, pw)
        for (let g = 0; g < 26; g++) {
          const y = p * pw + r() * pw
          const v = b - 25 - r() * 35
          ctx.strokeStyle = `rgba(${v},${v * 0.75},${v * 0.55},0.45)`
          ctx.lineWidth = 0.6 + r() * 1.4
          ctx.beginPath()
          ctx.moveTo(0, y)
          for (let x = 0; x <= 512; x += 32) ctx.lineTo(x, y + Math.sin(x * 0.02 + g) * 2 * r())
          ctx.stroke()
        }
        ctx.fillStyle = 'rgba(40,25,15,0.55)'
        ctx.fillRect(0, p * pw, 512, 2)
      }
      return finish(c, [3, 1.2])
    }),
  aluPanel: () =>
    cached('aluPanel', () => {
      const { c, ctx } = canvas(256)
      speckle(ctx, 256, 17, 210, 14, 18, 2000)
      // standing seams every 0.5 m (tile 1 m)
      for (const x of [0, 128]) {
        ctx.fillStyle = 'rgba(40,40,40,0.55)'
        ctx.fillRect(x, 0, 3, 256)
        ctx.fillStyle = 'rgba(255,255,255,0.35)'
        ctx.fillRect(x + 3, 0, 2, 256)
      }
      return finish(c, 1)
    }),
  ribbed: () =>
    cached('ribbed', () => {
      const { c, ctx } = canvas(256)
      // trapezoidal profile sheeting, 200 mm ribs over 1 m tile
      for (let x = 0; x < 256; x++) {
        const t = (x % 51.2) / 51.2
        const v = t < 0.15 ? 120 : t < 0.25 ? 230 : t < 0.65 ? 190 : t < 0.75 ? 150 : 200
        ctx.fillStyle = `rgb(${v},${v},${v})`
        ctx.fillRect(x, 0, 1, 256)
      }
      return finish(c, 1)
    }),
  acoustic: () =>
    cached('acoustic', () => {
      const { c, ctx } = canvas(256)
      speckle(ctx, 256, 23, 170, 40, 10, 6000)
      for (let x = 0; x < 256; x += 16) {
        ctx.fillStyle = 'rgba(20,20,20,0.7)'
        ctx.fillRect(x, 0, 4, 256)
      }
      return finish(c, 0.6)
    }),
  rubber: () =>
    cached('rubber', () => {
      const { c, ctx } = canvas(256)
      speckle(ctx, 256, 29, 150, 90, 10, 9000)
      return finish(c, 1)
    }),
  tiles: () =>
    cached('tiles', () => {
      const { c, ctx } = canvas(256)
      speckle(ctx, 256, 31, 225, 12, 10, 1500)
      ctx.fillStyle = 'rgba(120,120,120,0.6)'
      for (let i = 0; i < 4; i++) {
        ctx.fillRect(i * 64, 0, 2, 256)
        ctx.fillRect(0, i * 64, 256, 2)
      }
      return finish(c, 1.2)
    }),
}

/* ------------------------------------------------------------------ */
/* Graphic textures (signage, screens, markings)                       */
/* ------------------------------------------------------------------ */

const FONT = '"Arial Black", "Helvetica Neue", Arial, sans-serif'

export function textTexture(key: string, opts: {
  lines: { text: string; color: string; size: number; weight?: string; spacing?: number; font?: string }[]
  w: number
  h: number
  bg?: string
  align?: CanvasTextAlign
  border?: string
}) {
  return cached('txt:' + key, () => {
    const { c, ctx } = canvas(opts.w, opts.h)
    if (opts.bg) {
      ctx.fillStyle = opts.bg
      ctx.fillRect(0, 0, opts.w, opts.h)
    } else ctx.clearRect(0, 0, opts.w, opts.h)
    if (opts.border) {
      ctx.strokeStyle = opts.border
      ctx.lineWidth = opts.h * 0.04
      ctx.strokeRect(ctx.lineWidth, ctx.lineWidth, opts.w - ctx.lineWidth * 2, opts.h - ctx.lineWidth * 2)
    }
    const total = opts.lines.reduce((a, l) => a + l.size * 1.15, 0)
    let y = (opts.h - total) / 2
    for (const l of opts.lines) {
      ctx.font = `${l.weight ?? '900'} ${l.size}px ${l.font ?? FONT}`
      ctx.fillStyle = l.color
      ctx.textBaseline = 'top'
      ctx.textAlign = opts.align ?? 'center'
      const x = opts.align === 'left' ? opts.h * 0.1 : opts.w / 2
      if (l.spacing) (ctx as unknown as { letterSpacing: string }).letterSpacing = `${l.spacing}px`
      ctx.fillText(l.text, x, y + l.size * 0.07)
      ;(ctx as unknown as { letterSpacing: string }).letterSpacing = '0px'
      y += l.size * 1.15
    }
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 8
    return t
  })
}

/** DRIFT HUB wordmark with lime slash */
export function logoTexture(variant: 'dark' | 'transparent' = 'dark', sub?: string) {
  return cached(`logo:${variant}:${sub ?? ''}`, () => {
    const W = 1024
    const H = sub ? 300 : 240
    const { c, ctx } = canvas(W, H)
    if (variant === 'dark') {
      ctx.fillStyle = '#0b0c0e'
      ctx.fillRect(0, 0, W, H)
    }
    ctx.textBaseline = 'middle'
    ctx.font = `italic 900 150px ${FONT}`
    const t1 = 'DRIFT'
    const t2 = 'HUB'
    const w1 = ctx.measureText(t1).width
    const w2 = ctx.measureText(t2).width
    const gap = 70
    const x0 = (W - (w1 + gap + w2)) / 2
    const y = sub ? 115 : H / 2
    ctx.fillStyle = '#ffffff'
    ctx.fillText(t1, x0, y)
    ctx.fillStyle = '#c6ff00'
    ctx.beginPath()
    const sx = x0 + w1 + 14
    ctx.moveTo(sx + 30, y - 62); ctx.lineTo(sx + 52, y - 62); ctx.lineTo(sx + 22, y + 62); ctx.lineTo(sx, y + 62)
    ctx.fill()
    ctx.fillText(t2, x0 + w1 + gap, y)
    if (sub) {
      ctx.font = `700 46px ${FONT}`
      ctx.fillStyle = '#c6ff00'
      ;(ctx as unknown as { letterSpacing: string }).letterSpacing = '14px'
      ctx.textAlign = 'center'
      ctx.fillText(sub, W / 2, 238)
    }
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 8
    return t
  })
}

/** Motorsport broadcast frame for the outdoor TV */
export function tvTexture() {
  return cached('tv', () => {
    const W = 1024, H = 576
    const { c, ctx } = canvas(W, H)
    const sky = ctx.createLinearGradient(0, 0, 0, H * 0.55)
    sky.addColorStop(0, '#6aa7e0'); sky.addColorStop(1, '#cfe3f2')
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H)
    ctx.fillStyle = '#5b7f3e'; ctx.fillRect(0, H * 0.5, W, H * 0.5)
    // track
    ctx.fillStyle = '#3a3c40'
    ctx.beginPath(); ctx.moveTo(0, H); ctx.bezierCurveTo(W * 0.3, H * 0.62, W * 0.7, H * 0.62, W, H * 0.58); ctx.lineTo(W, H * 0.75); ctx.bezierCurveTo(W * 0.7, H * 0.8, W * 0.4, H * 0.85, W * 0.25, H); ctx.fill()
    // kerbs
    for (let i = 0; i < 18; i++) { ctx.fillStyle = i % 2 ? '#e8e8e8' : '#d11'; ctx.fillRect(W * 0.55 + i * 26, H * 0.6 + i * 0.5, 26, 8) }
    // smoke
    for (let i = 0; i < 60; i++) {
      const x = W * 0.33 + Math.random() * W * 0.25, y = H * 0.55 + Math.random() * H * 0.25, r = 30 + Math.random() * 70
      const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(240,240,240,0.35)'); g.addColorStop(1, 'rgba(240,240,240,0)')
      ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2)
    }
    // drift car silhouette
    ctx.save(); ctx.translate(W * 0.6, H * 0.7); ctx.rotate(-0.25)
    ctx.fillStyle = '#c6ff00'; ctx.fillRect(-90, -28, 180, 40)
    ctx.fillStyle = '#111'; ctx.fillRect(-40, -56, 90, 30)
    ctx.fillStyle = '#111'; for (const x of [-60, 55]) { ctx.beginPath(); ctx.arc(x, 14, 20, 0, 7); ctx.fill() }
    ctx.restore()
    // HUD
    ctx.fillStyle = 'rgba(0,0,0,0.72)'; ctx.fillRect(24, 24, 330, 120)
    ctx.fillStyle = '#c6ff00'; ctx.font = `900 34px ${FONT}`; ctx.fillText('DRIFT MASTERS', 40, 66)
    ctx.fillStyle = '#fff'; ctx.font = `700 26px ${FONT}`; ctx.fillText('ANGLE 54°   112 km/h', 40, 112)
    ctx.fillStyle = '#d11'; ctx.fillRect(W - 140, 28, 112, 44)
    ctx.fillStyle = '#fff'; ctx.font = `900 28px ${FONT}`; ctx.fillText('LIVE', W - 120, 60)
    return finishScreen(c)
  })
}

/** In-game view for simulator monitors (a, b, c = left/centre/right) */
export function simScreenTexture(part: 'l' | 'c' | 'r', hue = 0) {
  return cached(`sim:${part}:${hue}`, () => {
    const W = 512, H = 288
    const { c, ctx } = canvas(W, H)
    const sky = ctx.createLinearGradient(0, 0, 0, H * 0.5)
    sky.addColorStop(0, hue ? '#1a2440' : '#f09a5a'); sky.addColorStop(1, hue ? '#4b3a6b' : '#ffd8a8')
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H)
    ctx.fillStyle = hue ? '#20252d' : '#64844a'; ctx.fillRect(0, H * 0.5, W, H * 0.5)
    // road converging to vanishing point at centre screen
    const vpX = part === 'c' ? W / 2 : part === 'l' ? W * 1.6 : -W * 0.6
    ctx.fillStyle = '#34363b'
    ctx.beginPath(); ctx.moveTo(vpX - 8, H * 0.5); ctx.lineTo(vpX + 8, H * 0.5); ctx.lineTo(vpX + W * 1.4, H); ctx.lineTo(vpX - W * 1.4, H); ctx.fill()
    ctx.strokeStyle = '#eee'; ctx.lineWidth = 3; ctx.setLineDash([18, 22])
    ctx.beginPath(); ctx.moveTo(vpX, H * 0.5); ctx.lineTo(vpX, H); ctx.stroke(); ctx.setLineDash([])
    for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? '#fff' : '#e22'; ctx.fillRect(vpX + W * 0.18 * (1 + i * 0.5), H * 0.55 + i * 18, 30, 8) }
    if (part === 'c') {
      ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(W - 150, H - 80, 130, 60)
      ctx.fillStyle = '#c6ff00'; ctx.font = `900 34px ${FONT}`; ctx.fillText('148', W - 130, H - 36)
      ctx.fillStyle = '#fff'; ctx.font = `700 14px ${FONT}`; ctx.fillText('KM/H  4TH', W - 132, H - 66)
      ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(16, 14, 150, 40)
      ctx.fillStyle = '#fff'; ctx.font = `700 18px ${FONT}`; ctx.fillText('LAP 2/5  P1', 26, 40)
    }
    return finishScreen(c)
  })
}

export function leaderboardTexture() {
  return cached('leaderboard', () => {
    const W = 1024, H = 384
    const { c, ctx } = canvas(W, H)
    ctx.fillStyle = '#07080a'; ctx.fillRect(0, 0, W, H)
    ctx.fillStyle = '#c6ff00'; ctx.font = `italic 900 46px ${FONT}`; ctx.fillText('DRIFT HUB  ·  LEADERBOARD', 40, 70)
    const rows = [['1', 'KHALID  S.', '1:12.408', '94 PTS'], ['2', 'NASRA  A.', '1:12.951', '91 PTS'], ['3', 'JUMA  T.', '1:13.207', '88 PTS'], ['4', 'ALEX  M.', '1:13.880', '85 PTS']]
    rows.forEach((r, i) => {
      const y = 130 + i * 60
      ctx.fillStyle = i === 0 ? 'rgba(198,255,0,0.16)' : 'rgba(255,255,255,0.05)'; ctx.fillRect(40, y - 36, W - 80, 50)
      ctx.font = `900 32px ${FONT}`; ctx.fillStyle = i === 0 ? '#c6ff00' : '#fff'
      ctx.fillText(r[0], 60, y); ctx.fillText(r[1], 130, y); ctx.fillText(r[2], 560, y); ctx.fillText(r[3], 820, y)
    })
    return finishScreen(c)
  })
}

export function accessibleSymbolTexture() {
  return cached('acc', () => {
    const { c, ctx } = canvas(256)
    ctx.clearRect(0, 0, 256, 256)
    ctx.fillStyle = '#ffffff'
    ctx.beginPath(); ctx.arc(120, 52, 22, 0, 7); ctx.fill()
    ctx.lineWidth = 22; ctx.strokeStyle = '#fff'; ctx.lineCap = 'round'
    ctx.beginPath(); ctx.moveTo(115, 90); ctx.lineTo(110, 160); ctx.lineTo(175, 160); ctx.lineTo(195, 215); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(112, 120); ctx.lineTo(165, 120); ctx.stroke()
    ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(110, 170, 62, 0.6, 3.6); ctx.stroke()
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t
  })
}

export function hatchTexture(color = '#f2f2f2') {
  return cached('hatch:' + color, () => {
    const { c, ctx } = canvas(128)
    ctx.clearRect(0, 0, 128, 128)
    ctx.strokeStyle = color; ctx.lineWidth = 14
    for (let i = -128; i < 256; i += 48) { ctx.beginPath(); ctx.moveTo(i, 128); ctx.lineTo(i + 128, 0); ctx.stroke() }
    return finish(c, 0.8)
  })
}

function finishScreen(c: HTMLCanvasElement) {
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

/* ------------------------------------------------------------------ */
/* Garage & lab screens                                                 */
/* ------------------------------------------------------------------ */

/** OBD diagnostics screen: live sensor traces. */
export function diagTexture() {
  return cached('diag', () => {
    const W = 512, H = 320
    const { c, ctx } = canvas(W, H)
    ctx.fillStyle = '#07090b'; ctx.fillRect(0, 0, W, H)
    ctx.fillStyle = '#c6ff00'; ctx.font = `900 22px ${FONT}`; ctx.fillText('OBD-II LIVE DATA', 18, 34)
    const traces: [string, string, number][] = [['RPM', '#c6ff00', 0], ['BOOST', '#ffb347', 1], ['AFR', '#5ec8ff', 2], ['IAT', '#ff5a5a', 3]]
    traces.forEach(([label, col, k]) => {
      const y0 = 70 + k * 60
      ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.strokeRect(16, y0 - 22, W - 32, 50)
      ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.beginPath()
      for (let x = 0; x < W - 120; x += 4) {
        const y = y0 + Math.sin(x * 0.05 + k * 1.7) * 12 + Math.sin(x * 0.17 + k) * 5
        if (x) ctx.lineTo(110 + x, y); else ctx.moveTo(110, y)
      }
      ctx.stroke()
      ctx.fillStyle = '#fff'; ctx.font = `700 16px ${FONT}`; ctx.fillText(label, 26, y0 + 6)
    })
    ctx.fillStyle = 'rgba(198,255,0,0.15)'; ctx.fillRect(W - 170, 12, 152, 32)
    ctx.fillStyle = '#c6ff00'; ctx.font = `800 15px ${FONT}`; ctx.fillText('NO FAULT CODES', W - 160, 34)
    return finishScreen(c)
  })
}

/** CAD screen: wireframe of a printed side vent. */
export function cadTexture() {
  return cached('cad', () => {
    const W = 512, H = 320
    const { c, ctx } = canvas(W, H)
    ctx.fillStyle = '#12161c'; ctx.fillRect(0, 0, W, H)
    ctx.fillStyle = '#1c222b'; ctx.fillRect(0, 0, W, 26); ctx.fillRect(0, 26, 70, H)
    ctx.fillStyle = '#c6ff00'; ctx.font = `800 13px ${FONT}`; ctx.fillText('DH-VENT-04.stl  ·  SCALE 1:1', 82, 18)
    ctx.strokeStyle = 'rgba(255,255,255,0.06)'
    for (let x = 70; x < W; x += 24) { ctx.beginPath(); ctx.moveTo(x, 26); ctx.lineTo(x, H); ctx.stroke() }
    for (let y = 26; y < H; y += 24) { ctx.beginPath(); ctx.moveTo(70, y); ctx.lineTo(W, y); ctx.stroke() }
    ctx.strokeStyle = '#c6ff00'; ctx.lineWidth = 1.6
    const cx = 290, cy = 175
    for (let i = 0; i < 7; i++) {
      ctx.beginPath()
      ctx.moveTo(cx - 150 + i * 8, cy - 70 + i * 20)
      ctx.quadraticCurveTo(cx, cy - 120 + i * 22, cx + 150 - i * 8, cy - 70 + i * 20)
      ctx.stroke()
    }
    ctx.strokeStyle = 'rgba(198,255,0,0.45)'
    for (let i = -150; i <= 150; i += 30) { ctx.beginPath(); ctx.moveTo(cx + i, cy - 90); ctx.lineTo(cx + i * 0.95, cy + 60); ctx.stroke() }
    ctx.fillStyle = '#fff'; ctx.font = `700 12px ${FONT}`; ctx.fillText('PRINT: PETG-CF · 0.2 mm · 6 h 40 min', 82, H - 14)
    return finishScreen(c)
  })
}
