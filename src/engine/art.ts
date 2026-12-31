import type Phaser from 'phaser'
import type { StageData } from '../stages/types'

/** All graphics are painted here in code, one pixel rectangle at a time. */
export const INK = '#0d1620'
export const T = 16
export const hash = (a: number, b = 0) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296 }

export class Pen {
  cv = document.createElement('canvas'); g: CanvasRenderingContext2D
  constructor(public w: number, public h: number) { this.cv.width = w; this.cv.height = h; this.g = this.cv.getContext('2d', { willReadFrequently: true })! }
  r(x: number, y: number, w: number, h: number, c: string) { this.g.fillStyle = c; this.g.fillRect(Math.round(x), Math.round(y), w, h); return this }
  line(x0: number, y0: number, x1: number, y1: number, c: string, t = 1) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1)
    for (let i = 0; i <= n; i++) this.r(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, t, t, c); return this
  }
  disc(cx: number, cy: number, rad: number, c: string) {
    for (let y = -rad; y <= rad; y++) for (let x = -rad; x <= rad; x++) if (x * x + y * y <= rad * rad + rad * .6) this.r(cx + x, cy + y, 1, 1, c); return this
  }
  outline(c = INK) {
    const d = this.g.getImageData(0, 0, this.w, this.h).data, a = (x: number, y: number) => x >= 0 && y >= 0 && x < this.w && y < this.h && d[(y * this.w + x) * 4 + 3] > 0
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (!a(x, y) && (a(x - 1, y) || a(x + 1, y) || a(x, y - 1) || a(x, y + 1))) this.r(x, y, 1, 1, c)
    return this
  }
}

/** A dithered sky from three or more colours, top to bottom. */
export function skyOf(s: Phaser.Scene, key: string, stops: number[][], more?: (p: Pen) => void) {
  const p = new Pen(480, 270), im = p.g.createImageData(480, 270), n = stops.length - 1
  for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) {
    const v = Math.min(n - .01, y / 215 * n) + ((x >> 1) + y & 1 ? .08 : -.08), q = Math.max(0, Math.min(n - .01, Math.round(v * 6) / 6)), i = Math.floor(q), k = (y * 480 + x) * 4
    for (let c = 0; c < 3; c++) im.data[k + c] = stops[i][c] + (stops[i + 1][c] - stops[i][c]) * (q - i); im.data[k + 3] = 255
  }
  p.g.putImageData(im, 0, 0); more?.(p); s.textures.addCanvas(key, p.cv)
}
export const canvas = (s: Phaser.Scene, key: string, w: number, h: number, draw: (p: Pen) => void) => { const p = new Pen(w, h); draw(p); s.textures.addCanvas(key, p.cv) }
/** A framed gig poster on a stick, 20 by 20 inside. */
export const poster = (s: Phaser.Scene, key: string, draw: (p: Pen) => void) => sheet(s, 'poster-' + key, 24, 40, [p => {
  p.r(11, 28, 2, 12, '#6b4a30').r(1, 1, 22, 28, '#efe4cb'); const q = new Pen(20, 20); draw(q); p.g.drawImage(q.cv, 2, 2)
  p.r(3, 24, 18, 1, '#3a2a30').r(5, 26, 14, 1, '#8a7560').r(11, 1, 2, 1, '#d64545')
}])

/** Frames side by side, named 0..n-1. */
export function sheet(s: Phaser.Scene, key: string, w: number, h: number, frames: ((p: Pen) => void)[], outline = true) {
  const all = new Pen(w * frames.length, h)
  frames.forEach((fn, i) => { const p = new Pen(w, h); fn(p); if (outline) p.outline(); all.g.drawImage(p.cv, i * w, 0) })
  const t = s.textures.addCanvas(key, all.cv)!
  frames.forEach((_, i) => t.add(i, 0, i * w, 0, w, h))
}

function rookie(p: Pen, legs: [number, number, number, number], o: { arm?: 'throw' | 'bass' | 'up'; bob?: number } = {}) {
  const b = o.bob ?? 0, skin = '#eab68c', hood = '#e2a12f', hoodD = '#b5741f', jean = '#4a6a92', jeanD = '#34506f'
  const [ax, ay, bx, by] = legs
  p.r(12 + bx, 20, 4, 6 - by, jeanD).r(12 + bx, 26 - by, 5, 2, '#d9d5c8')
  p.r(9 + ax, 20, 4, 6 - ay, jean).r(9 + ax, 26 - ay, 5, 2, '#fff8e6')
  p.r(5, 12 + b, 4, 8, '#7b3f36').r(5, 12 + b, 4, 2, '#a35a49')            // record bag
  p.r(8, 11 + b, 9, 10, hood).r(8, 11 + b, 3, 10, hoodD).r(8, 19 + b, 9, 1, hoodD)
  p.r(9, 3 + b, 8, 8, skin).r(8, 2 + b, 9, 3, '#3a2430').r(8, 3 + b, 3, 6, '#3a2430').r(15, 4 + b, 2, 1, '#3a2430')
  p.r(15, 6 + b, 1, 2, INK).r(9, 1 + b, 6, 1, '#d64545').r(10, 5 + b, 3, 4, '#d64545').r(11, 6 + b, 1, 2, '#ff8b7a')
  if (o.arm === 'throw') p.r(14, 12 + b, 8, 3, hood).r(21, 12 + b, 2, 3, skin)
  else if (o.arm === 'up') p.r(15, 7 + b, 3, 6, hood).r(15, 5 + b, 3, 2, skin)
  else if (o.arm === 'bass') { p.line(7, 19 + b, 23, 10 + b, '#6b3d1f', 2); p.r(6, 16 + b, 7, 6, '#2f8f86').r(7, 17 + b, 3, 2, '#7fd6c4').r(22, 8 + b, 2, 3, '#e8d9a8').r(12, 15 + b, 3, 3, skin) }
  else p.r(11, 13 + b, 3, 6, hoodD).r(11, 18 + b, 3, 2, skin)
}

function metronome(p: Pen, tick: number, leg: number) {
  for (let y = 0; y < 20; y++) { const w = 7 + Math.floor(y * .55); p.r(12 - w / 2, 3 + y, w, 1, y % 5 === 4 ? '#6f3f25' : '#93552f') }
  p.r(8, 3, 2, 18, '#b97443').r(6, 20, 12, 3, '#d5a84a')
  p.line(12, 19, 12 + tick * 6, 2, '#f1ead2').r(11 + tick * 4, 7, 3, 3, '#d5a84a')
  p.r(8, 12, 3, 3, '#fff').r(13, 12, 3, 3, '#fff').r(tick < 0 ? 8 : 10, 13, 1, 2, INK).r(tick < 0 ? 13 : 15, 13, 1, 2, INK)
  p.r(8, 10, 3, 1, INK).r(13, 10, 3, 1, INK)
  p.r(7 + leg, 23, 3, 4, '#3b4654').r(14 - leg, 23, 3, 4, '#3b4654')
}

const covers: Record<string, (p: Pen) => void> = {
  face: p => { p.r(1, 1, 16, 16, '#a83a5b').disc(9, 8, 5, '#e88b7a').r(5, 5, 3, 3, '#fff').r(10, 4, 3, 3, '#fff').r(6, 6, 1, 1, INK).r(11, 5, 1, 1, INK).r(7, 10, 5, 4, '#2a1030') },
  ship: p => { p.r(1, 1, 16, 16, '#2b3f63').r(1, 1, 16, 7, '#d98b4a').disc(12, 6, 2, '#ffe2a0').r(4, 11, 9, 2, '#1a1f2e').line(3, 9, 4, 11, '#1a1f2e').line(13, 11, 14, 9, '#1a1f2e').r(7, 4, 4, 6, '#e9e0cf').r(1, 14, 16, 1, '#5b7ea8') },
  lane: p => { p.r(1, 1, 16, 16, '#26332c'); for (let i = 0; i < 9; i++) p.r(9 - i / 2 - 1, 7 + i, i + 2, 1, '#8c8a72'); p.r(4, 2, 1, 7, '#c9cfa8').r(13, 2, 1, 7, '#c9cfa8').disc(9, 4, 1, '#f4f0c0') },
  duke: p => { p.r(1, 1, 16, 16, '#d8cfbd').r(8, 4, 2, 11, '#16161c').r(7, 3, 4, 3, '#16161c').r(6, 2, 6, 1, '#16161c').r(6, 8, 6, 1, '#16161c').r(3, 14, 12, 1, '#a2543d') },
  'k-bird': p => { p.r(1, 1, 16, 16, '#c9cfd2').disc(12, 5, 2, '#f4f0c0').r(5, 8, 7, 4, '#15151c').line(6, 8, 2, 4, '#15151c', 2).line(9, 8, 14, 11, '#15151c', 2).r(11, 7, 3, 3, '#15151c').r(14, 8, 2, 1, '#e6a23c') },
  'k-scales': p => { p.r(1, 1, 16, 16, '#8f9a96').r(8, 3, 2, 11, '#e9efe9').r(3, 5, 12, 1, '#e9efe9').line(4, 6, 3, 10, '#4d5a56').line(14, 6, 15, 12, '#4d5a56').r(2, 10, 4, 1, '#4d5a56').r(12, 12, 5, 1, '#4d5a56').r(5, 14, 8, 2, '#4d5a56') },
  'k-whirl': p => { p.r(1, 1, 16, 16, '#2a4a7a'); for (let i = 0; i < 12; i++) p.r(8 - (12 - i) * .5 + Math.sin(i) * 1.5, 3 + i, 13 - i, 1, i % 2 ? '#a9d4e8' : '#6a9ac8'); p.r(3, 15, 12, 1, '#e2a12f') },
  'k-seven': p => { p.r(1, 1, 16, 16, '#1a2a5a').r(1, 13, 16, 4, '#d9f0ff'); for (let i = 0; i < 7; i++) p.r(2 + i * 2, 12 - i, 2, 1 + i, i % 2 ? '#8ac4e8' : '#5a8ac8'); p.disc(14, 3, 1, '#ffe2a0') },
  'v-mirror': p => { p.r(1, 1, 16, 16, '#3a2a5a').r(5, 3, 8, 12, '#d5a84a').r(6, 4, 6, 10, '#7fc0d8').r(7, 8, 2, 5, '#2a3a5a').r(10, 6, 1, 7, '#c9ecf4') },
  'v-wolf': p => { p.r(1, 1, 16, 16, '#16243a').disc(12, 6, 4, '#f0ecd0').r(3, 12, 9, 4, '#0b1018').r(7, 7, 4, 6, '#0b1018').r(9, 4, 2, 4, '#0b1018').r(7, 6, 1, 2, '#0b1018') },
  'v-heart': p => { p.r(1, 1, 16, 16, '#6d7376').disc(6, 7, 3, '#3a3f44').disc(11, 7, 3, '#3a3f44'); for (let i = 0; i < 7; i++) p.r(3 + i, 9 + i, 12 - i * 2, 1, '#3a3f44'); p.line(9, 5, 7, 9, '#b83a3a').line(7, 9, 10, 13, '#b83a3a') },
  'v-gate': p => { p.r(1, 1, 16, 16, '#7a2a1a').r(3, 4, 12, 13, '#1a1012'); for (let i = 0; i < 4; i++) p.r(4 + i * 3, 3, 1, 14, '#c9a06a'); p.r(3, 8, 12, 1, '#c9a06a') },
  'v-nine': p => { p.r(1, 1, 16, 16, '#a3221f'); for (let i = 0; i < 9; i++) p.r(3 + i % 3 * 5, 3 + Math.floor(i / 3) * 5, 3, 3, '#e9dfc7').r(3 + i % 3 * 5, 4 + Math.floor(i / 3) * 5, 1, 1, INK).r(5 + i % 3 * 5, 4 + Math.floor(i / 3) * 5, 1, 1, INK) },
  'm-ok': p => { p.r(1, 1, 16, 16, '#dfe9ee').line(1, 14, 16, 5, '#a9c3d2', 2).line(3, 4, 14, 14, '#c3d6e0', 2).r(4, 7, 4, 5, '#35506a').r(5, 8, 2, 3, '#dfe9ee').r(10, 7, 1, 5, '#35506a').line(13, 7, 11, 9, '#35506a').line(11, 9, 13, 11, '#35506a') },
  'm-door': p => { p.r(1, 1, 16, 16, '#1c1a2a').r(5, 3, 8, 14, '#6a7a9a').r(6, 4, 6, 13, '#e8f0ff'); for (let y = 0; y < 13; y++) p.r(6, 4 + y, 3, 1, '#3a3a5a'); p.r(8, 10, 1, 1, '#ffd98a') },
  'm-slash': p => { p.r(1, 1, 16, 16, '#101216').line(5, 15, 9, 2, '#e8e8e0', 2).line(10, 15, 14, 2, '#e8e8e0', 2) },
  'm-member': p => { p.r(1, 1, 16, 16, '#d9a08a').disc(9, 8, 5, '#f0d2b8'); for (let i = 0; i < 7; i++) p.r(3 + i * 2, 13, 1, 4, i % 3 ? '#fff' : '#2a2030') },
  'k-exile': p => { p.r(1, 1, 16, 16, '#d8d0c0'); for (let i = 0; i < 9; i++) p.r(2 + (i % 3) * 5, 2 + Math.floor(i / 3) * 5, 4, 4, ['#2a2a30', '#6a6a70', '#9a9aa0'][(i * 5) % 3]).r(3 + (i % 3) * 5, 3 + Math.floor(i / 3) * 5, 2, 2, i % 2 ? '#d8d0c0' : '#c23a3a') },
  'k-master': p => { p.r(1, 1, 16, 16, '#8a2a20').r(1, 11, 16, 6, '#4a2a1c').r(3, 2, 5, 2, '#e8c8a0').r(10, 2, 5, 2, '#e8c8a0'); for (const x of [4, 7, 11, 14]) p.r(x, 4, 1, 8, '#f0e8d8'); p.disc(5, 13, 1, '#f0e8d8').disc(13, 13, 1, '#f0e8d8') },
  'k-nola': p => { p.r(1, 1, 16, 16, '#2a3420').disc(12, 5, 3, '#d8c890').r(5, 5, 2, 12, '#120f0c').line(6, 7, 11, 4, '#120f0c', 1).line(6, 9, 2, 5, '#120f0c', 1).r(1, 14, 16, 3, '#5a6a3a') },
  'k-later': p => { p.r(1, 1, 16, 16, '#1a1030'); let a = 0; for (let i = 0; i < 46; i++) { a += .3; const r = .5 + i * .16; p.r(9 + Math.cos(a) * r, 9 + Math.sin(a) * r, 1, 1, i % 3 ? '#e2653a' : '#ffd98a') } p.disc(9, 9, 1, '#7fd6c4') },
  'k-raven': p => { p.r(1, 1, 16, 16, '#c8b890').disc(9, 8, 5, '#f0e4c0').disc(9, 8, 3, '#15151c').line(11, 7, 15, 9, '#15151c', 2).r(10, 7, 1, 1, '#ffd98a').r(6, 11, 5, 5, '#15151c') },
  't-burn': p => { p.r(1, 1, 16, 16, '#1a1420').disc(9, 11, 5, '#3a5a6a').r(6, 10, 4, 3, '#6a8a6a').line(5, 7, 7, 2, '#e2653a', 2).line(9, 6, 10, 1, '#ffd98a', 2).line(13, 7, 13, 3, '#e2653a', 2) },
  't-verse': p => { p.r(1, 1, 16, 16, '#123c44'); for (let i = 0; i < 6; i++) p.r(3 + (i % 2) * 2, 3 + i * 2, 6 + (i * 5) % 7, 1, i % 3 ? '#7fd6c4' : '#ffd98a') },
  't-love': p => { p.r(1, 1, 16, 16, '#e8dcc8').disc(6, 7, 3, '#b8283a').disc(12, 7, 3, '#b8283a'); for (let i = 0; i < 7; i++) p.r(3 + i, 8 + i, 13 - i * 2, 1, '#b8283a'); p.line(9, 4, 7, 8, '#e8dcc8').line(7, 8, 11, 10, '#e8dcc8').line(11, 10, 9, 15, '#e8dcc8') },
  't-hurt': p => { p.r(1, 1, 16, 16, '#c8a0b0').disc(9, 8, 6, '#f0dcd8').r(5, 7, 3, 1, INK).r(11, 7, 3, 1, INK).r(6, 8, 1, 8, '#4a8ad0').r(12, 8, 1, 6, '#4a8ad0').r(8, 11, 3, 2, '#7a2a3a') },
  't-shadow': p => { p.r(1, 1, 16, 16, '#8a94a4').disc(12, 5, 3, '#f0f4f8').r(4, 6, 3, 10, '#1a1e28').disc(5, 5, 1, '#1a1e28').r(8, 8, 3, 8, '#444c5a').r(12, 10, 2, 6, '#666f7e') },
  'f-options': p => { p.r(1, 1, 16, 16, '#d8c8a0').line(9, 15, 9, 9, '#23202c', 2).line(9, 9, 4, 4, '#c23030', 2).line(9, 9, 14, 4, '#c23030', 2).line(9, 9, 9, 3, '#c23030', 1).r(3, 3, 3, 1, '#c23030').r(13, 3, 3, 1, '#c23030') },
  'f-clock': p => { p.r(1, 1, 16, 16, '#7a1a20').disc(9, 9, 6, '#f0e0c0').line(9, 9, 9, 5, '#23202c').line(9, 9, 12, 11, '#23202c').disc(9, 9, 1, '#c23030') },
  'f-spiral': p => { p.r(1, 1, 16, 16, '#c8b898'); for (let a = 0; a < 60; a++) { const r = 7 - a * .11, t = a * .32; p.r(9 + Math.cos(t) * r, 9 + Math.sin(t) * r, 1, 1, a % 5 ? '#5a3a2a' : '#8a2a20') } },
  'f-joy': p => { p.r(1, 1, 16, 16, '#f0a8b8').disc(6, 7, 2, '#7a3a2a').disc(12, 7, 2, '#e8c0a0').r(4, 9, 5, 7, '#3a5a8a').r(10, 9, 5, 7, '#e2653a').line(4, 11, 14, 11, '#f8e8d8') },
  'f-dream': p => { p.r(1, 1, 16, 16, '#6ab4e8').disc(9, 9, 5, '#fff').disc(9, 9, 3, '#ffe2a0').r(2, 13, 6, 2, '#e8f4ff').r(11, 4, 5, 2, '#e8f4ff') },
  'c-hand': p => { p.r(1, 1, 16, 16, '#d8e2e8').r(6, 9, 6, 6, '#c2503a'); for (let i = 0; i < 4; i++) p.r(5 + i * 2, 4 + (i === 0 || i === 3 ? 1 : 0), 1, 6, '#c2503a'); p.line(12, 11, 14, 8, '#c2503a') },
  'c-tree': p => { p.r(1, 1, 16, 9, '#e8c87a').r(1, 10, 16, 7, '#7a2a24').r(8, 5, 2, 7, '#4a3020').disc(9, 5, 3, '#4f8a4a').line(8, 11, 4, 15, '#e8c87a').line(9, 11, 9, 16, '#e8c87a').line(9, 11, 14, 15, '#e8c87a') },
  'c-crack': p => { p.r(1, 1, 16, 16, '#3a1f5a').line(9, 1, 6, 6, '#ffd98a', 2).line(6, 6, 11, 10, '#ff9a5a', 2).line(11, 10, 8, 16, '#ffd98a', 2) },
  'c-seven': p => { p.r(1, 1, 16, 16, '#1c4a6a'); for (let i = 0; i < 7; i++) p.r(2 + i * 2, 10 - (i === 6 ? 3 : 0), 1, 7, '#e8f6ff').r(2 + i * 2, 8 - (i === 6 ? 3 : 0), 1, 1, '#ffd98a') },
  folk: p => { p.r(1, 1, 16, 16, '#12282c').disc(9, 9, 6, '#1f4c4c').disc(9, 9, 4, '#12282c').line(4, 14, 14, 4, '#d8c48a').line(4, 4, 14, 14, '#d8c48a').r(8, 8, 3, 3, '#e2653a') },
}

// Original images on each record's title; none copies its real cover.
const posters: Record<string, (p: Pen) => void> = {
  verses: p => { p.r(0, 0, 20, 20, '#1d3a4a'); for (let i = 0; i < 6; i++) p.r(3, 3 + i * 3, 5 + hash(i, 91) * 9, 1, i % 2 ? '#e2a12f' : '#d9fff2') },
  noise: p => { p.r(0, 0, 20, 20, '#e2653a'); for (let i = 0; i < 70; i++) p.r(hash(i, 92) * 20, hash(i, 93) * 20, 2, 1, i % 3 ? '#1a1018' : '#ffe2a0'); p.r(7, 7, 7, 7, '#f0c9a8').r(7, 9, 7, 1, '#1a1018').r(7, 11, 7, 1, '#1a1018') },
  wall: p => { p.r(0, 0, 20, 20, '#a9bf5a'); for (let y = 0; y < 4; y++) for (let x = 0; x < 5; x++) p.r(x * 5 - (y % 2) * 2, 7 + y * 3, 4, 2, hash(x, y) > .5 ? '#5d6b74' : '#7f8f96') },
  water: p => { p.r(0, 0, 20, 20, '#2f8c93'); for (let i = 0; i < 5; i++) p.line(2, 4 + i * 3, 9, 3 + i * 3 + i % 2, '#c9f3ea').line(10, 3 + i * 3, 17, 5 + i * 3 - i % 2, '#c9f3ea') },
  mountain: p => { p.r(0, 0, 20, 20, '#f0a070'); for (let i = 0; i < 14; i++) p.r(10 - i * .7, 5 + i, 1 + i * 1.4, 1, i < 4 ? '#ffffff' : '#5a4a78'); p.r(10, 1, 1, 5, INK).r(11, 1, 4, 2, '#d64545') },
  space: p => { p.r(0, 0, 20, 20, '#150f2e'); for (let i = 0; i < 18; i++) p.r(hash(i, 94) * 20, hash(i, 95) * 20, 1, 1, '#d9e8ff'); p.disc(12, 8, 4, '#8a4ac0').line(5, 11, 18, 5, '#7fd6c4') },
  mirror: p => { p.r(0, 0, 20, 20, '#2a1418').r(5, 3, 10, 13, '#b98a3c').r(6, 4, 8, 11, '#a9cdd6').line(7, 11, 12, 5, '#ffffff').r(3, 17, 14, 2, '#d64545') },
  fire: p => { p.r(0, 0, 20, 20, '#14181c').disc(10, 11, 6, '#3a5263'); for (let x = 3; x < 17; x += 2) { const h = 4 + hash(x, 96) * 9; p.r(x, 19 - h, 2, h, '#e2653a').r(x, 19 - h / 2, 2, h / 2, '#ffd98a') } },
  psych: p => { const c = ['#e2653a', '#ffd98a', '#7a3a8a', '#2f8f86']; for (let r = 10; r > 0; r -= 2) p.disc(10, 10, r, c[(r / 2) % 4]) },
  nail: p => { p.r(0, 0, 20, 20, '#efe4cb').r(9, 4, 2, 12, '#23202c').r(7, 3, 6, 2, '#23202c').r(9, 16, 1, 2, '#23202c').r(14, 9, 3, 1, '#c43d3d') },
}
Object.assign(posters, {
  stranger: p => { p.r(0, 0, 20, 20, '#31404a').r(7, 3, 7, 8, '#c9b8a8').r(5, 11, 11, 9, '#1a2228').r(7, 6, 7, 2, '#31404a') },
  ritual: p => { p.r(0, 0, 20, 20, '#7d8288').line(3, 17, 10, 5, '#2a2c30', 2).line(17, 17, 10, 5, '#2a2c30', 2).r(9, 2, 2, 4, '#e8e2d0') },
  house: p => { for (let i = 0; i < 5; i++) p.r(i * 2, i * 2, 20 - i * 4, 20 - i * 4, i % 2 ? '#d5a84a' : '#4a2e5a'); p.r(9, 9, 2, 2, '#fff6d0') },
  shadow: p => { p.r(0, 0, 20, 20, '#b8a88a').r(4, 4, 4, 12, '#3a3230').r(8, 6, 4, 12, '#6a5c50').r(12, 8, 4, 12, '#8f7f6a') },
  love: p => { p.r(0, 0, 20, 20, '#e8e2d0').disc(7, 7, 3, '#c23030').disc(12, 7, 3, '#c23030'); for (let i = 0; i < 8; i++) p.r(4 + i, 9 + i, 12 - i * 2, 1, '#c23030'); p.r(0, 12, 20, 2, '#15151c') },
  candle: p => { p.r(0, 0, 20, 20, '#15151c').r(9, 9, 3, 10, '#e8e2d0').disc(10, 6, 2, '#ffb36b').line(10, 6, 3, 1, '#e2653a').line(10, 6, 17, 2, '#e2653a').line(10, 6, 16, 11, '#e2653a') },
  colour: p => { ['#e2653a', '#ffd98a', '#7fd6c4', '#8a5ac0', '#e24a7a'].forEach((c, i) => p.r(i * 4, 0, 4, 20, c)); p.r(6, 6, 8, 8, '#15151c').r(8, 8, 1, 2, '#fff').r(11, 8, 1, 2, '#fff') },
  weekend: p => { p.r(0, 0, 20, 20, '#1c2a4a').disc(14, 5, 2, '#fff0cc').r(3, 11, 9, 8, '#e8e2d0').r(5, 14, 2, 3, '#ffb36b').line(2, 11, 7, 7, '#8a3a3a', 2).line(12, 11, 7, 7, '#8a3a3a', 2) },
  company: p => { p.r(0, 0, 20, 20, '#8a1a24'); for (let i = 0; i < 3; i++) p.disc(4 + i * 6, 8, 2, '#f4ecd6').r(3 + i * 6, 11, 3, 6, '#15151c') },
  falling: p => { p.r(0, 0, 20, 20, '#c23049'); for (let i = 0; i < 6; i++) p.r(2 + (i * 7) % 15, 1 + i * 3, 4, 3, i % 2 ? '#fff0d0' : '#15151c') },
  frozen: p => { p.r(0, 0, 20, 20, '#141c34'); for (let i = 0; i < 4; i++) p.r(2 + i * 5, 0, 2, 20, '#e8f0f8'); p.disc(10, 9, 4, '#8ac4e8').r(8, 8, 1, 2, INK).r(12, 8, 1, 2, INK) },
  nine: p => { p.r(0, 0, 20, 20, '#8a8478'); for (let i = 0; i < 9; i++) p.disc(4 + i % 3 * 6, 4 + Math.floor(i / 3) * 6, 1, '#1c1a18') },
  sanctuary: p => { p.r(0, 0, 20, 20, '#1a1a30').r(5, 7, 10, 13, '#5a6a9a').disc(10, 7, 4, '#5a6a9a').r(8, 9, 4, 11, '#e8f0ff').line(10, 1, 10, 4, '#e8f0ff').line(8, 2, 12, 2, '#e8f0ff') },
  killing: p => { p.r(0, 0, 20, 20, '#6a5a4a').disc(10, 10, 7, '#2a2420').line(10, 10, 10, 5, '#e8dcc0').line(10, 10, 14, 12, '#c23030') },
  dopamine: p => { p.r(0, 0, 7, 20, '#2a8a5a').r(7, 0, 6, 20, '#f4f0e4').r(13, 0, 7, 20, '#e2853a').disc(10, 10, 4, '#e24a9a').r(8, 9, 1, 1, INK).r(12, 9, 1, 1, INK).r(8, 12, 5, 1, INK) },
  cannonball: p => { p.r(0, 0, 20, 20, '#f0c84a').disc(12, 8, 4, '#15151c').disc(11, 7, 1, '#6a6a7a').line(1, 17, 7, 11, '#c23030', 2).line(3, 18, 9, 13, '#fff', 1) },
  broco: p => { p.r(0, 0, 20, 20, '#5a2a8a'); for (let i = 0; i < 5; i++) p.disc(10, 10, 9 - i * 2, i % 2 ? '#e24a9a' : '#4ad0c0') },
  rverses: p => { p.r(0, 0, 20, 20, '#123c44'); for (let i = 0; i < 7; i++) p.r(3 + (i % 2) * 2, 3 + i * 2, 7 + (i * 5) % 8, 1, i % 3 ? '#7fd6c4' : '#ffd98a') },
  necro: p => { p.r(0, 0, 20, 20, '#1c2c20').disc(14, 5, 3, '#e8d8a0'); for (const [x, h] of [[1, 8], [6, 12], [12, 9], [16, 7]]) p.r(x, 20 - h, 4, h, '#4a5a48').r(x + 1, 19 - h, 2, 1, '#4a5a48').r(x + 1, 22 - h, 2, 1, '#1c2c20') },
  racid: p => { p.r(0, 0, 20, 20, '#3a1450').disc(10, 10, 7, '#e2653a').disc(10, 10, 5, '#ffd98a').disc(10, 10, 3, '#3a1450').line(10, 10, 10, 5, '#fff').line(10, 10, 13, 10, '#fff') },
  whigs: p => { p.r(0, 0, 20, 20, '#6a1a2a').r(5, 5, 10, 10, '#1a1014').disc(10, 10, 4, '#c23a4a').disc(10, 10, 2, '#1a1014').r(14, 3, 3, 2, '#f0d8b0') },
  rmarrow: p => { p.r(0, 0, 20, 20, '#182a4a').line(5, 15, 14, 6, '#f0e8d8', 4).disc(4, 13, 2, '#f0e8d8').disc(7, 16, 2, '#f0e8d8').disc(13, 4, 2, '#f0e8d8').disc(16, 7, 2, '#f0e8d8').line(7, 13, 13, 7, '#e2653a') },
  dots: p => { p.r(0, 0, 20, 20, '#f4f0e8'); for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) p.disc(2 + x * 4, 2 + y * 4, 1, '#15151c'); p.disc(10, 11, 5, '#15151c').r(7, 10, 2, 2, '#fff').r(11, 10, 2, 2, '#fff') },
  fantasia: p => { p.r(0, 0, 20, 20, '#142050'); for (let i = 8; i > 0; i -= 2) p.disc(10, 13, i, ['#e24a8a', '#ffb03a', '#7fd6c4', '#fff6d0'][i / 2 - 1]); p.r(0, 14, 20, 6, '#0a1028').line(10, 1, 10, 6, '#fff') },
  liminal: p => { p.r(0, 0, 20, 20, '#2a2438').r(5, 4, 10, 16, '#4a4460').r(7, 7, 6, 13, '#8a84a8').r(9, 10, 2, 10, '#f0e8ff') },
  rfrozen: p => { p.r(0, 0, 20, 20, '#a8d0e8').disc(10, 7, 4, '#f8f8ff').r(7, 11, 6, 7, '#f8f8ff').r(8, 6, 1, 1, INK).r(11, 6, 1, 1, INK); for (let i = 0; i < 9; i++) p.r(hash(i, 661) * 19, hash(i, 662) * 19, 1, 1, '#fff') },
  farewell: p => { p.r(0, 0, 20, 20, '#3a4a30').disc(10, 8, 5, '#e8e0c8').r(7, 12, 6, 3, '#e8e0c8').r(6, 7, 3, 2, '#1a1a1a').r(11, 7, 3, 2, '#1a1a1a').r(5, 12, 10, 1, '#8a8a90').line(14, 18, 17, 14, '#fff', 2) },
  vane: p => { p.r(0, 0, 20, 20, '#d8b878').r(0, 15, 20, 5, '#7a6a3a').r(9, 5, 2, 13, '#3a2a20').line(3, 7, 17, 7, '#3a2a20', 1).r(2, 5, 3, 5, '#a83a2a').disc(10, 4, 2, '#a83a2a') },
  linen: p => { p.r(0, 0, 20, 20, '#f0e8dc'); for (let i = 0; i < 20; i += 3) p.r(i, 0, 1, 20, '#dccfc0').r(0, i, 20, 1, '#dccfc0'); p.disc(10, 10, 5, '#c23a4a').r(8, 12, 2, 6, '#c23a4a') },
  idol: p => { p.r(0, 0, 20, 20, '#1d1824').r(7, 6, 6, 12, '#6a6478').disc(10, 5, 3, '#8a849a').disc(10, 4, 5, '#1d1824').disc(10, 5, 2, '#b8a8c8').r(4, 16, 12, 2, '#d5a84a').r(3, 9, 1, 6, '#ffd98a').r(16, 9, 1, 6, '#ffd98a') },
  brick: p => { p.r(0, 0, 20, 20, '#5a3a34'); for (let y = 0; y < 20; y += 5) for (let x = -(y % 2) * 4; x < 20; x += 8) p.r(x, y, 7, 4, hash(x + 9, y) > .5 ? '#a85a44' : '#8a4638'); p.r(7, 7, 8, 7, '#1a1420') },
  tea: p => { p.r(0, 0, 20, 20, '#a8c8d8').r(4, 9, 10, 8, '#f8f4ec').r(14, 10, 3, 5, '#f8f4ec').r(5, 10, 8, 2, '#a86a34').line(7, 7, 8, 3, '#fff').line(11, 7, 10, 3, '#fff').r(6, 13, 1, 2, '#4a8ad0') },
  lute: p => { p.r(0, 0, 20, 20, '#2a3454').disc(15, 4, 2, '#f0e8d0').disc(7, 13, 5, '#a8743e').disc(7, 13, 2, '#3a2418').line(9, 10, 16, 3, '#6b4634', 2) },
  horns: p => { p.r(0, 0, 20, 20, '#7a1a20').r(7, 8, 6, 8, '#e8dcc8').line(6, 9, 2, 3, '#e8dcc8', 2).line(13, 9, 16, 3, '#e8dcc8', 2).r(8, 10, 1, 2, INK).r(11, 10, 1, 2, INK).r(9, 14, 2, 3, '#c8b8a0') },
  injury: p => { p.r(0, 0, 20, 20, '#f0c8d0').r(4, 4, 12, 12, '#fff').r(8, 5, 4, 10, '#d83a5a').r(5, 8, 10, 4, '#d83a5a'); for (let i = 0; i < 14; i++) p.r(hash(i, 501) * 18, hash(i, 502) * 20, 4, 1, '#4a3a5a') },
  barsign: p => { p.r(0, 0, 20, 20, '#1d1830').r(3, 3, 14, 6, '#e24a8a').r(4, 4, 12, 4, '#1d1830').r(5, 5, 10, 1, '#ffd98a').r(7, 11, 5, 7, '#e2a12f').r(7, 10, 5, 2, '#fff').r(12, 12, 2, 4, '#c8d0d8') },
  chatpile: p => { p.r(0, 0, 20, 20, '#c8a060').r(0, 13, 20, 7, '#6a5a4a'); for (let i = 0; i < 5; i++) p.r(3 + i, 12 - i * 2, 14 - i * 2, 2, i % 2 ? '#9a9088' : '#b0a89c'); p.disc(16, 4, 2, '#fff0c0') },
  backen: p => { p.r(0, 0, 20, 20, '#23202c'); for (let i = 0; i < 4; i++) p.r(3, 5 + i * 3, 14, 1, '#8a94a0'); p.line(5, 18, 8, 13, '#e2653a', 2).line(10, 18, 10, 12, '#ffd98a', 2).line(15, 18, 12, 13, '#e2653a', 2) },
  vince: p => { p.r(0, 0, 20, 20, '#3a6a8a').disc(10, 9, 6, '#6a4230').r(7, 8, 2, 1, '#fff').r(12, 8, 2, 1, '#fff').line(7, 10, 7, 15, '#a8dcf4').line(13, 10, 13, 17, '#a8dcf4') },
  ostraca: p => { p.r(0, 0, 20, 20, '#e8e0d0'); for (let i = 0; i < 6; i++) p.line(1, 3 + i * 3, 18, 17 - i * 3, i % 2 ? '#8a2a30' : '#23202c'); p.disc(10, 10, 2, '#8a2a30') },
  gurriers: p => { p.r(0, 0, 20, 20, '#d8d04a').disc(10, 10, 7, '#e2653a').disc(10, 10, 5, '#fff').disc(10, 10, 3, '#d8d04a').line(3, 17, 17, 3, '#23202c', 2) },
  pioneers: p => { p.r(0, 0, 20, 20, '#8a2a20').disc(10, 13, 5, '#23202c').disc(10, 13, 3, '#8a2a20').line(10, 8, 10, 18, '#23202c').line(5, 13, 15, 13, '#23202c').line(5, 9, 4, 3, '#ffb03a', 2).line(10, 7, 11, 1, '#ffd98a', 2).line(15, 9, 16, 4, '#ffb03a', 2) },
  skiving: p => { p.r(0, 0, 20, 20, '#e8d8c0').r(4, 4, 12, 9, '#7a8a8a').r(6, 6, 8, 5, '#4ae08a').r(5, 14, 10, 3, '#9aa8a8').r(8, 7, 1, 2, INK).r(11, 7, 1, 2, INK) },
  wulyf: p => { p.r(0, 0, 20, 20, '#f0e4cc'); for (let i = 0; i < 20; i++) p.r(i, 11 - Math.sin(i / 3) * 4, 1, 9 + Math.sin(i / 3) * 4, i % 2 ? '#2a5a8a' : '#3a74a8'); p.disc(14, 5, 2, '#e2653a') },
  ogledd: p => { ['#e24a7a', '#ffd98a', '#4ab09a', '#5a4ac0'].forEach((c, i) => p.r((i % 2) * 10, i < 2 ? 0 : 10, 10, 10, c)); p.disc(6, 7, 2, '#fff').disc(14, 12, 3, '#fff').r(6, 7, 1, 1, INK).r(14, 12, 2, 2, INK).line(5, 16, 13, 18, INK) },
  memorials: p => { p.r(0, 0, 20, 20, '#f2b8a0').disc(6, 7, 3, '#fff').disc(10, 6, 4, '#fff').disc(14, 8, 3, '#fff'); for (let i = 0; i < 4; i++) p.disc(4 + i * 4, 15, 1, ['#e2653a', '#ffd98a', '#4ab09a', '#5a4ac0'][i]) },
  modern: p => { p.r(0, 0, 20, 20, '#2a3a2a').r(6, 8, 8, 12, '#c2503a').disc(10, 5, 3, '#f0d2b8').line(3, 3, 5, 1, '#ffd98a').line(15, 2, 17, 4, '#ffd98a').r(2, 16, 3, 4, '#7a9a5a') },
  exxul: p => { p.r(0, 0, 20, 20, '#1c1a28'); for (let i = 0; i < 6; i++) p.r(4 + i, 17 - i * 2, 12 - i * 2, 2, i % 2 ? '#8a7a5a' : '#6a5a44'); p.disc(10, 3, 2, '#c23030') },
  marrow: p => { p.r(0, 0, 20, 20, '#e8b04a').line(4, 16, 15, 4, '#f8f0dc', 3).disc(4, 15, 2, '#f8f0dc').disc(6, 17, 2, '#f8f0dc').disc(14, 3, 2, '#f8f0dc').disc(17, 5, 2, '#f8f0dc').line(7, 14, 14, 6, '#c23030') },
  dja: p => { p.r(0, 0, 20, 20, '#14101c'); for (let i = 0; i < 5; i++) p.line(10, 10, 3 + i * 4, i % 2 ? 2 : 18, ['#8a2a5a', '#c24a7a', '#5a2a8a'][i % 3], 2); p.disc(10, 10, 3, '#e8d8c0').r(9, 9, 1, 2, INK).r(11, 9, 1, 2, INK) },
  deface: p => { p.r(0, 0, 20, 20, '#5a7a5a').r(2, 5, 16, 10, '#c8d8b0').disc(10, 10, 3, '#5a7a5a').line(4, 16, 16, 4, '#c23030', 2) },
  tar: p => { p.r(0, 0, 20, 20, '#c9a86a').r(3, 3, 14, 3, '#1a1620').r(8, 3, 4, 14, '#1a1620').r(5, 6, 1, 4, '#1a1620').r(14, 6, 1, 6, '#1a1620') },
  lavender: p => { p.r(0, 0, 20, 20, '#efe6f4'); for (let i = 0; i < 6; i++) { const x = 2 + i * 3; p.r(x, 9, 1, 10, '#5a8a5a').r(x - 1, 3 + i % 2 * 2, 3, 7, '#8a5ac0') } },
  fever: p => { for (let y = 0; y < 20; y++) p.r(0, y, 20, 1, y % 4 < 2 ? '#e2653a' : '#c23a6a'); p.disc(10, 10, 5, '#ffe2a0').r(7, 9, 2, 1, INK).r(12, 9, 2, 1, INK).r(8, 13, 5, 1, INK) },
  bridge: p => { p.r(0, 0, 20, 20, '#23384a').r(0, 13, 20, 2, '#e2a12f').r(4, 3, 2, 12, '#e2a12f').r(14, 3, 2, 12, '#e2a12f').line(5, 4, 10, 11, '#ffe2a0').line(15, 4, 10, 11, '#ffe2a0').r(0, 17, 20, 3, '#2f8c93') },
  slap: p => { p.r(0, 0, 20, 20, '#4a5a2a').r(6, 7, 8, 9, '#eab68c').r(5, 2, 2, 7, '#eab68c').r(8, 1, 2, 7, '#eab68c').r(11, 2, 2, 7, '#eab68c').r(14, 4, 2, 6, '#eab68c').r(2, 9, 4, 2, '#eab68c') },
  lift: p => { p.r(0, 0, 20, 20, '#d5e4ea').r(5, 6, 10, 12, '#5d7488').r(9, 7, 1, 10, '#23384a').line(10, 0, 10, 5, '#23384a').line(6, 4, 10, 1, '#d64545').line(14, 4, 10, 1, '#d64545') },
  tee: p => { p.r(0, 0, 20, 20, '#1a1a20').r(4, 4, 12, 3, '#e8e2d0').r(9, 4, 3, 13, '#e8e2d0').r(3, 17, 14, 1, '#a3203a') },
  polka: p => { p.r(0, 0, 20, 20, '#f4f0e4'); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) p.disc(3 + x * 5 - y % 2 * 2, 3 + y * 5, 1, '#15151c') },
  crown: p => { p.r(0, 0, 20, 20, '#7a1f2a').r(4, 11, 12, 4, '#ffd98a').r(4, 6, 2, 6, '#ffd98a').r(9, 4, 2, 8, '#ffd98a').r(14, 6, 2, 6, '#ffd98a').r(2, 17, 16, 1, '#ffe9b8') },
  acid: p => { p.r(0, 0, 20, 20, '#1a1030').disc(10, 9, 6, '#d8d04a').disc(12, 8, 5, '#1a1030'); for (let i = 0; i < 6; i++) p.r(1 + i * 3, 16 - i % 2 * 2, 2, 4 + i % 2 * 2, '#5a2a6a') },
} as Record<string, (p: Pen) => void>)
const props: Record<string, { w: number; h: number; draw: (p: Pen) => void }> = {
  banner: { w: 14, h: 34, draw: p => { p.r(2, 1, 1, 33, '#8a6a48').r(3, 3, 9, 20, '#a3203a').r(3, 3, 9, 2, '#d8475a').r(3, 23, 3, 3, '#a3203a').r(9, 23, 3, 3, '#a3203a').r(5, 9, 5, 2, '#ffd98a').r(5, 7, 1, 2, '#ffd98a').r(7, 6, 1, 3, '#ffd98a').r(9, 7, 1, 2, '#ffd98a') } },
  throne: { w: 18, h: 30, draw: p => { p.r(2, 4, 4, 25, '#5a2030').r(3, 1, 2, 3, '#ffd98a').r(5, 6, 3, 13, '#a3203a').r(5, 18, 11, 4, '#c23049').r(5, 22, 11, 7, '#5a2030').r(14, 14, 2, 5, '#ffd98a') } },
  longship: { w: 92, h: 62, draw: p => {
    for (let i = 0; i < 12; i++) p.r(8 + i * 1.6, 46 + i, 76 - i * 3.2, 1, i % 4 === 3 ? '#3a2418' : '#6b4128')
    p.line(9, 46, 3, 28, '#6b4128', 4).line(82, 46, 87, 32, '#6b4128', 4).r(1, 24, 8, 5, '#8a5a38').r(2, 25, 1, 1, '#ffd98a')
    p.r(44, 6, 3, 41, '#4a2e1e').r(22, 9, 46, 2, '#4a2e1e'); for (let x = 0; x < 6; x++) p.r(24 + x * 7, 11, 7, 24 - (x % 3) * 2, x % 2 ? '#d9cdb4' : '#8a2f3a')
    for (let i = 0; i < 7; i++) p.disc(18 + i * 9, 46, 3, i % 2 ? '#c79a3c' : '#5d7488').r(18 + i * 9, 46, 1, 1, INK)
    p.r(4, 58, 84, 3, '#6f8f3f') } },
  lamp: { w: 14, h: 50, draw: p => { p.r(6, 12, 2, 37, '#33424d').r(4, 46, 6, 3, '#33424d').r(3, 2, 8, 2, '#33424d').r(4, 4, 6, 7, '#ffd98a').r(5, 5, 3, 4, '#fff6d0') } },
  lane: { w: 52, h: 46, draw: p => { p.r(24, 24, 3, 22, '#33424d').r(1, 1, 50, 25, '#1f5a4a').r(2, 2, 48, 1, '#d9e8d8').r(2, 24, 48, 1, '#d9e8d8') } },
  duke: { w: 20, h: 48, draw: p => { p.r(6, 1, 7, 7, '#15151c').r(4, 7, 11, 2, '#15151c').r(7, 9, 5, 5, '#c9b49a').r(6, 14, 7, 18, '#1c1c26').r(8, 14, 2, 6, '#e8e2d0').r(5, 15, 1, 14, '#1c1c26').r(7, 32, 2, 14, '#15151c').r(10, 32, 2, 14, '#15151c').r(6, 45, 3, 2, '#3b2a20').r(10, 45, 4, 2, '#3b2a20').line(13, 16, 17, 27, '#1c1c26', 2).r(17, 27, 1, 20, '#8a5a38') } },
  marquee: { w: 140, h: 104, draw: p => {
    p.r(6, 30, 128, 74, '#3a2a44').r(6, 26, 128, 5, '#d5a84a').r(20, 8, 100, 20, '#4a3454').r(14, 5, 112, 4, '#d5a84a')
    for (let i = 0; i < 6; i++) p.r(12 + i * 22, 58, 6, 46, '#6a5478').r(12 + i * 22, 58, 2, 46, '#8a74a0')
    p.r(56, 66, 28, 38, '#a3203a'); for (let i = 0; i < 6; i++) p.r(57 + i * 5, 66, 1, 38, '#d8475a')
    p.r(18, 32, 104, 24, '#1c1422'); for (let i = 0; i < 27; i++) p.r(18 + i * 4, 31, 2, 2, i % 2 ? '#fff6d0' : '#ffb36b').r(18 + i * 4, 55, 2, 2, i % 2 ? '#ffb36b' : '#fff6d0') } },
  justice: { w: 34, h: 116, draw: p => {
    p.r(5, 104, 24, 11, '#6d7785').r(5, 104, 24, 2, '#a3adb8'); for (let y = 0; y < 60; y++) { const w = 10 + y * .16; p.r(17 - w / 2, 44 + y, w, 1, '#b5bfc8').r(17 - w / 2, 44 + y, 2, 1, '#dfe6ec') }
    p.r(12, 30, 10, 14, '#c5ced6').r(13, 20, 8, 9, '#dfe6ec').r(12, 23, 10, 3, '#a3203a').r(16, 2, 2, 20, '#d5a84a').r(15, 9, 4, 4, '#ffe09a').line(12, 32, 15, 12, '#c5ced6', 3).line(22, 32, 19, 12, '#c5ced6', 3) } },
  polka: { w: 40, h: 40, draw: p => { for (const [x, c] of [[3, 0], [22, 1]]) { p.r(x + 2, 14, 12, 18, c ? '#15151c' : '#f4f0e4').r(x + 1, 2, 14, 13, c ? '#f4f0e4' : '#15151c').r(x + 3, 32, 4, 7, '#15151c').r(x + 9, 32, 4, 7, '#15151c'); for (let i = 0; i < 6; i++) p.r(x + 3 + i % 3 * 4, 17 + Math.floor(i / 3) * 6, 2, 2, c ? '#f4f0e4' : '#15151c').r(x + 2 + i % 3 * 4, 4 + Math.floor(i / 3) * 5, 2, 2, c ? '#15151c' : '#f4f0e4'); p.r(x + 5, 8, 9, 2, '#e8dcc0') } } },
  seats: { w: 150, h: 20, draw: p => { for (let i = 0; i < 9; i++) p.r(2 + i * 16, 4, 13, 15, '#6a1428').r(2 + i * 16, 4, 13, 2, '#a3203a').r(1 + i * 16, 11, 2, 8, '#d5a84a') } },
  looking: { w: 40, h: 58, draw: p => { p.disc(20, 18, 16, '#d5a84a').r(4, 18, 33, 32, '#d5a84a').disc(20, 18, 13, '#5fa8c0').r(7, 18, 27, 29, '#5fa8c0').line(11, 30, 26, 12, '#bfe8f0', 2).r(17, 24, 7, 7, '#23384a').r(15, 31, 11, 16, '#23384a').line(26, 33, 30, 24, '#23384a', 3).r(9, 50, 4, 7, '#8a5a28').r(28, 50, 4, 7, '#8a5a28') } },
  wolf: { w: 52, h: 48, draw: p => { const c = '#2c3440', d = '#1d242e', l = '#56657a'
    p.line(12, 42, 3, 38, c, 4).line(3, 38, 1, 32, c, 3).disc(17, 36, 9, c).r(12, 43, 14, 4, d)
    for (let i = 0; i < 24; i++) p.r(15 + i * .55, 38 - i, 17 - i * .28, 2, c)
    p.r(29, 26, 5, 21, c).r(25, 28, 3, 19, d).r(29, 45, 8, 2, c)
    p.disc(32, 14, 5, c).line(33, 13, 41, 3, c, 5).line(37, 15, 43, 8, c, 2).line(27, 13, 22, 9, c, 3).r(43, 2, 3, 3, INK).r(34, 11, 2, 1, '#ffd98a').line(17, 27, 27, 17, l, 1).r(10, 29, 6, 1, l).r(30, 28, 1, 12, l) } },
  pine: { w: 44, h: 84, draw: p => { p.r(20, 70, 4, 13, '#3a2a20'); for (let k = 0; k < 4; k++) for (let y = 0; y < 22; y++) { const w = 6 + y * (.8 + k * .22); p.r(22 - w / 2, 2 + k * 15 + y, w, 1, y < 5 ? '#2f5a50' : '#1c3a38') } } },
  pens: { w: 34, h: 20, draw: p => { p.line(2, 17, 14, 11, '#4a78b0', 2).line(17, 12, 27, 17, '#4a78b0', 2).line(8, 18, 20, 16, '#c23049', 2).line(22, 8, 31, 14, '#c23049', 2).line(12, 6, 18, 10, '#e9dfc7', 2).r(14, 10, 2, 1, INK).r(5, 17, 24, 2, '#c9c2ae') } },
  deadheart: { w: 56, h: 64, draw: p => { p.disc(17, 19, 14, '#565d63').disc(38, 19, 14, '#565d63'); for (let y = 0; y < 34; y++) { const w = 51 - y * 1.45; p.r(28 - w / 2, 23 + y, w, 1, '#565d63') } p.disc(14, 15, 5, '#767e84').line(29, 10, 22, 24, '#c23a3a', 2).line(22, 24, 33, 34, '#c23a3a', 2).line(33, 34, 26, 48, '#c23a3a', 2).r(16, 57, 24, 6, '#3d4348') } },
  choir: { w: 84, h: 40, draw: p => { ['#c2703a', '#3f7a6a', '#7a4a8a', '#b8963a'].forEach((c, i) => { const x = 4 + i * 20, u = i % 2; p.r(x + 2, 16 + u, 11, 14, c).r(x + 3, 6 + u, 9, 10, '#d8b494').r(x + 3, 4 + u, 9, 3, ['#3a2a20', '#8a3a20', '#15151c', '#c9a05a'][i]).r(x + 6, 11 + u, 4, 4 - u, '#4a1c1c').r(x + 5, 8 + u, 1, 1, INK).r(x + 9, 8 + u, 1, 1, INK).r(x + 3, 30 + u, 3, 9 - u, '#23202c').r(x + 9, 30 + u, 3, 9 - u, '#23202c').line(x + 12, 19 + u, x + 15, 12, c, 3).r(x + 13, 4, 5, 8, '#e2a12f').r(x + 13, 3, 5, 2, '#fff6d0') }) } },
  booklets: { w: 38, h: 22, draw: p => { ['#c23049', '#dfe9ee', '#35506a', '#ffd98a', '#7fa0b4'].forEach((c, i) => p.r(5 + (i * 3) % 5, 17 - i * 4, 26, 4, c).r(5 + (i * 3) % 5, 20 - i * 4, 26, 1, '#f8f4e8')) } },
  crt: { w: 58, h: 60, draw: p => { p.r(4, 2, 50, 40, '#d8d2bc').r(4, 2, 50, 3, '#f0ecd8').r(4, 38, 50, 4, '#a8a28c').r(9, 7, 40, 28, '#1c3a5a').r(16, 13, 26, 16, '#e8eef2').r(16, 13, 26, 4, '#5a8ab0').r(23, 21, 5, 6, '#1c3a5a').r(24, 22, 3, 4, '#e8eef2').r(31, 21, 1, 6, '#1c3a5a').line(35, 21, 32, 24, '#1c3a5a').line(32, 24, 35, 26, '#1c3a5a').r(46, 39, 3, 2, '#5ad07a').r(20, 42, 18, 6, '#a8a28c').r(10, 48, 38, 10, '#d8d2bc').r(13, 51, 32, 1, '#8a846e').r(13, 54, 32, 1, '#8a846e') } },
  door: { w: 28, h: 46, draw: p => { p.r(2, 2, 24, 43, '#3a4a5c').r(5, 5, 18, 40, '#5d7084').r(7, 8, 14, 13, '#4a5c70').r(7, 25, 14, 16, '#4a5c70').r(19, 24, 2, 3, '#c9b070') } },
  dooropen: { w: 34, h: 46, draw: p => { p.r(2, 2, 24, 43, '#3a4a5c').r(5, 5, 18, 40, '#e8f6ff').r(8, 8, 12, 37, '#ffffff'); for (let i = 0; i < 9; i++) p.r(23 + i, 5 + i * .6, 1, 40 - i * .5, i % 4 ? '#5d7084' : '#4a5c70'); p.r(30, 25, 2, 3, '#c9b070') } },
  slashes: { w: 96, h: 190, draw: p => { for (let y = 0; y < 186; y++) for (const x of [2, 46]) p.r(x + (186 - y) * .2, 2 + y, 12, 1, '#2a3f58').r(x + (186 - y) * .2, 2 + y, 2, 1, '#6fd0e8') } },
  comment: { w: 24, h: 24, draw: p => { p.r(2, 2, 20, 14, '#101820').line(7, 13, 10, 4, '#6fd0e8', 2).line(13, 13, 16, 4, '#6fd0e8', 2).r(11, 16, 2, 7, '#33424d') } },
  upright: { w: 40, h: 40, draw: p => { p.r(2, 3, 34, 34, '#2a2228').r(2, 3, 34, 3, '#4a3c44').r(2, 21, 36, 5, '#1a1418'); for (let i = 0; i < 11; i++) p.r(4 + i * 3, 21, 2, 3, '#f4f0e4'); p.r(10, 9, 16, 9, '#f4ecd6').r(12, 11, 12, 1, '#6a5a50').r(12, 14, 9, 1, '#6a5a50').r(4, 36, 3, 3, '#1a1418').r(31, 36, 3, 3, '#1a1418') } },
  mainst: { w: 46, h: 62, draw: p => { p.r(21, 14, 4, 48, '#3a4450').r(21, 14, 1, 48, '#6a7684').r(3, 4, 40, 12, '#1f6a48').r(3, 4, 40, 1, '#8ac8a4').r(3, 15, 40, 1, '#8ac8a4'); const g: Record<string, string> = { M: '101111111101101', A: '010101111101101', I: '111010010010111', N: '110101101101101', S: '011100010001110', T: '111010010010010' }; [...'MAIN ST'].forEach((c, k) => [...(g[c] ?? '')].forEach((v, i) => v === '1' && p.r(8 + k * 5 + i % 3, 7 + Math.floor(i / 3), 1, 1, '#fff'))) ; p.line(34, 24, 34, 36, '#ffd98a', 2).line(30, 32, 34, 37, '#ffd98a', 2).line(38, 32, 34, 37, '#ffd98a', 2) } },
  venuesign: { w: 128, h: 78, draw: p => { p.r(6, 30, 5, 48, '#2a2438').r(117, 30, 5, 48, '#2a2438').r(2, 2, 124, 34, '#c23a4a').r(6, 6, 116, 26, '#f8f0d8'); for (let i = 0; i < 21; i++) p.r(4 + i * 6, 3, 2, 2, i % 2 ? '#ffd98a' : '#fff6d0').r(4 + i * 6, 33, 2, 2, i % 2 ? '#fff6d0' : '#ffd98a'); for (let r = 0; r < 3; r++) for (let x = 14; x < 110; x += 7) if (hash(x, r + 671) > .22) p.r(x, 9 + r * 8, 5, 4, r === 1 ? '#c23a4a' : '#2a2438') } },
  puppeteer: { w: 330, h: 156, draw: p => { for (const [ox, d] of [[22, 1], [198, -1]]) { p.r(ox, 0, 108, 26, '#7a2a24').r(ox, 22, 108, 6, '#a84a3a'); for (let i = 0; i < 4; i++) p.r(ox + 10 + i * 24, 26, 15, 34 - Math.abs(i - 1.5) * 8, '#c88a68').r(ox + 10 + i * 24, 26, 4, 34 - Math.abs(i - 1.5) * 8, '#e0a884'); for (const i of d > 0 ? [0, 2] : [1, 3]) p.line(ox + 17 + i * 24, 56, ox + 17 + i * 24, 112, '#f0e8d8') } for (const x of [52, 252]) p.disc(x + 1, 112, 7, '#d8b088').r(x - 5, 119, 13, 16, '#4a5a7a').line(x - 5, 122, x - 14, 116, '#d8b088', 3).line(x + 8, 122, x + 16, 128, '#d8b088', 3).line(x - 2, 135, x - 5, 149, '#2a3450', 4).line(x + 5, 135, x + 9, 147, '#2a3450', 4).r(x - 2, 110, 2, 2, INK).r(x + 3, 110, 2, 2, INK) } },
  cypress: { w: 96, h: 262, draw: p => { for (let y = 40; y < 262; y++) { const w = 10 + Math.max(0, y - 190) * .4; p.r(48 - w / 2, y, w, 1, '#3a3428').r(48 - w / 2, y, 3, 1, '#5a5240') } for (const [x, y, e] of [[10, 44, 60], [88, 34, 56], [22, 20, 44], [74, 12, 40]]) { p.line(48, e, x, y, '#3a3428', 4); for (let i = 0; i < 7; i++) { const t = i / 6, h = 14 + hash(i, x + 681) * 26; p.r(48 + (x - 48) * t, e + (y - e) * t, 3, h, i % 2 ? '#7a8a64' : '#5e6e4e') } } for (let i = 0; i < 26; i++) p.disc(12 + hash(i, 682) * 74, 8 + hash(i, 683) * 26, 5 + hash(i, 684) * 4, i % 2 ? '#3e5238' : '#4e6644') } },
  balcony: { w: 66, h: 26, draw: p => { p.r(1, 3, 64, 3, '#15151c').r(1, 22, 64, 3, '#15151c'); for (let i = 0; i < 9; i++) p.r(2 + i * 7.6, 3, 2, 22, '#15151c').disc(6 + i * 7.6, 12, 2, '#15151c'); for (let i = 0; i < 14; i++) p.r(3 + i * 4.4, 1 + hash(i, 691) * 4, 3, 3, ['#8a4ac8', '#4ab06a', '#ffc03a'][i % 3]) } },
  fibonacci: { w: 340, h: 240, draw: p => { let a = 3.3; for (let i = 0; i < 1100; i++) { a += .0125; const r = 5.4 * Math.exp(.3063 * (a - 3.3) * .78), x = 238 + Math.cos(-a) * r, y = 72 + Math.sin(-a) * r; if (x < 2 || x > 336 || y < 2 || y > 236) continue; p.disc(x, y, 1 + r * .016, i % 90 < 45 ? '#8a4a9a' : '#c86a4a') } p.disc(238, 72, 6, '#ffd98a').disc(238, 72, 3, '#1a1030') } },
  riser: { w: 58, h: 64, draw: p => { p.r(4, 46, 50, 18, '#2a2438').r(4, 46, 50, 2, '#6a5e7a').r(12, 10, 3, 36, '#8a8494').r(43, 10, 3, 36, '#8a8494').r(6, 8, 15, 3, '#d5a84a').r(37, 8, 15, 3, '#d5a84a'); for (let i = 0; i < 4; i++) p.r(10 + i * 12, 40, 2, 7, '#c8d0d8').r(9 + i * 12, 39, 4, 2, '#fff') } },
  beacon: { w: 60, h: 148, draw: p => { for (let y = 0; y < 100; y++) { const w = 22 + y * .16; p.r(30 - w / 2, 46 + y, w, 1, Math.floor(y / 17) % 2 ? '#c8d0d0' : '#a83a44').r(30 + w / 2 - 5, 46 + y, 5, 1, Math.floor(y / 17) % 2 ? '#8a969c' : '#6e2434') } p.r(16, 42, 28, 5, '#3a4450').r(20, 24, 20, 18, '#ffe9a8').r(20, 24, 2, 18, '#3a4450').r(29, 24, 2, 18, '#3a4450').r(38, 24, 2, 18, '#3a4450').r(17, 20, 26, 5, '#3a4450').r(23, 14, 14, 6, '#a83a44').r(29, 6, 2, 8, '#3a4450').r(26, 126, 9, 21, '#2a2230') } },
  coffee: { w: 54, h: 58, draw: p => { p.r(4, 30, 46, 27, '#5a4030').r(2, 28, 50, 4, '#a8743e').r(4, 6, 3, 24, '#5a4030').r(47, 6, 3, 24, '#5a4030'); for (let i = 0; i < 6; i++) p.r(1 + i * 9, 2, 9, 8, i % 2 ? '#e8dcc8' : '#3a7a80'); p.r(20, 18, 12, 10, '#f4ecd6').r(32, 20, 4, 6, '#f4ecd6').r(21, 19, 10, 2, '#2a1810').line(24, 16, 25, 12, '#c8d8d8').line(28, 16, 27, 12, '#c8d8d8') } },
  burning: { w: 64, h: 78, draw: p => { p.r(26, 66, 12, 11, '#3a3440').r(20, 73, 24, 4, '#3a3440').disc(32, 46, 21, '#2a4a5a'); for (const [x, y, r] of [[24, 40, 7], [39, 50, 8], [30, 58, 5], [41, 36, 4]]) p.disc(x, y, r, '#5a7a5a'); for (let i = 0; i < 11; i++) { const x = 12 + i * 4, h = 14 + hash(i, 511) * 18, y = 34 - Math.sqrt(Math.max(0, 400 - (x - 32) ** 2)) * .5; p.line(x, y + 6, x + 2, y + 6 - h, '#e2653a', 4).line(x + 1, y + 6, x + 2, y + 10 - h, '#ffb03a', 2) } } },
  weeper: { w: 170, h: 132, draw: p => { p.disc(85, 60, 52, '#4a5a66').disc(82, 57, 48, '#5e707c').r(52, 100, 66, 31, '#4a5a66').r(58, 100, 50, 31, '#5e707c'); for (const x of [60, 100]) p.r(x - 11, 50, 24, 5, '#2a343c').r(x - 9, 55, 20, 3, '#3c4a54').r(x - 2, 58, 6, 58, '#6aa8d8').r(x - 1, 58, 2, 58, '#a8d4f0'); p.line(80, 58, 76, 80, '#465660', 4).r(70, 90, 26, 8, '#2a343c').r(74, 96, 18, 3, '#3c4a54'); for (let i = 0; i < 40; i++) p.r(40 + hash(i, 521) * 88, 18 + hash(i, 522) * 100, 3, 1, '#4f606b') } },
  mast: { w: 120, h: 176, draw: p => { p.r(58, 6, 6, 169, '#5a4030').r(58, 6, 2, 169, '#8a6448').line(24, 40, 100, 34, '#5a4030', 4).line(61, 10, 8, 172, '#3a3440').line(61, 10, 114, 172, '#3a3440').disc(48, 62, 13, '#a83044').disc(74, 62, 13, '#a83044'); for (let i = 0; i < 34; i++) p.r(35 + i * .76, 66 + i, 52 - i * 1.52, 1, '#a83044'); p.line(62, 50, 54, 64, '#1a2430', 2).line(54, 64, 68, 76, '#1a2430', 2).line(68, 76, 60, 98, '#1a2430', 2); for (let i = 0; i < 5; i++) p.r(36 + i * 11, 58 + (i % 2) * 7, 5, 3, '#7a2034') } },
  twomoons: { w: 180, h: 186, draw: p => { p.disc(96, 60, 46, '#7a8898').disc(92, 57, 42, '#a8b4c0').disc(80, 46, 7, '#94a2b0').disc(104, 66, 10, '#94a2b0').disc(92, 80, 5, '#94a2b0'); for (const [x, h, c] of [[118, 74, '#3c4856'], [88, 92, '#2a333f'], [56, 112, '#171d27']] as const) p.disc(x, 186 - h, 8, c).r(x - 10, 192 - h, 21, h - 6, c).line(x - 9, 198 - h, x - 17, 226 - h, c, 5).line(x + 7, 198 - h, x + 14, 226 - h, c, 5) } },
  counter: { w: 44, h: 48, draw: p => { p.r(20, 24, 4, 23, '#4a4450').r(3, 4, 38, 22, '#2a2630').r(6, 7, 32, 16, '#120e14'); const seg = (x: number, o: number[]) => { const c = '#ff5a3a'; if (o[0]) p.r(x + 1, 9, 6, 2, c); if (o[1]) p.r(x, 10, 2, 5, c); if (o[2]) p.r(x + 6, 10, 2, 5, c); if (o[3]) p.r(x + 1, 14, 6, 2, c); if (o[4]) p.r(x + 6, 15, 2, 5, c); if (o[5]) p.r(x + 1, 19, 6, 2, c) }; seg(11, [1, 1, 1, 1, 1, 1]); seg(23, [1, 0, 1, 0, 1, 0]) } },
  arrows: { w: 46, h: 70, draw: p => { p.r(21, 6, 4, 63, '#4a4450'); for (const [y, d, c] of [[6, 1, '#ffd98a'], [19, -1, '#e2653a'], [32, 1, '#7fd6c4'], [45, 1, '#e24a8a']] as const) { p.r(8, y, 30, 9, c); for (let i = 0; i < 5; i++) d > 0 ? p.r(38 + i, y + i, 1, 9 - i * 2, c) : p.r(7 - i, y + i, 1, 9 - i * 2, c); p.r(13, y + 4, 20, 1, '#23202c') } } },
  clockface: { w: 206, h: 206, draw: p => { p.disc(103, 103, 98, '#3a3038').disc(103, 103, 92, '#54434a').disc(103, 103, 88, '#443840'); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; p.line(103 + Math.cos(a) * 70, 103 + Math.sin(a) * 70, 103 + Math.cos(a) * 82, 103 + Math.sin(a) * 82, i % 3 ? '#8a7070' : '#d5a84a', i % 3 ? 2 : 4) } p.disc(103, 103, 12, '#d5a84a').disc(103, 103, 6, '#3a3038') } },
  spiral: { w: 150, h: 150, draw: p => { for (let a = 0; a < 900; a++) { const r = 70 - a * .076, t = a * .032; p.r(75 + Math.cos(t) * r, 75 + Math.sin(t) * r, 5, 4, a % 60 < 30 ? '#6a4a3a' : '#54382e') } } },
  joy: { w: 96, h: 42, draw: p => { ['#e24a8a', '#4a9ad0', '#ffd98a', '#7fd6c4', '#e2653a', '#a06ad0'].forEach((c, i) => { const x = 5 + i * 15, y = 14 + (i % 2) * 3; p.r(x, y, 11, 14, c).disc(x + 5, y - 5, 4, ['#c8906a', '#6a4230', '#e8c0a0'][i % 3]).r(x + 3, y - 6, 1, 1, INK).r(x + 7, y - 6, 1, 1, INK).r(x + 3, y - 3, 5, 1, '#fff').line(x, y + 3, x - 3, y - 6, c, 2).line(x + 10, y + 3, x + 13, y - 6, c, 2).r(x + 1, y + 14, 4, 41 - y - 14, '#23202c').r(x + 6, y + 14, 4, 41 - y - 14, '#23202c') }) } },
  discoball: { w: 56, h: 190, draw: p => { p.r(27, 0, 2, 134, '#6a6470').disc(28, 160, 25, '#8a94a8'); for (let y = -24; y < 25; y += 5) for (let x = -24; x < 25; x += 5) if (x * x + y * y < 540) p.r(28 + x, 160 + y, 4, 4, ['#d8e4f0', '#a8b8d0', '#f0a8d0', '#a8e8e0', '#6a7488', '#fff0c0'][Math.floor(hash(x + 30, y + 30) * 6)]) } },
  house: { w: 80, h: 80, draw: p => { p.r(4, 4, 72, 76, '#d98a6a').r(4, 4, 72, 3, '#7a3a34'); for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) p.r(12 + x * 23, 14 + y * 20, 11, 13, '#5a3a4a').r(14 + x * 23, 16 + y * 20, 7, 9, (x + y) % 3 ? '#3a4a6a' : '#ffd98a').r(17 + x * 23, 16 + y * 20, 1, 9, '#5a3a4a'); for (let y = 10; y < 78; y += 6) p.r(4, y, 3, 1, '#b86a54').r(73, y, 3, 1, '#b86a54') } },
  eraser: { w: 40, h: 24, draw: p => { p.r(3, 6, 22, 16, '#f0a0b0').r(3, 6, 22, 3, '#ffc8d0').r(18, 6, 19, 16, '#4a7ac0').r(18, 6, 19, 3, '#7aa4e0').r(24, 11, 9, 6, '#f4ecd6'); for (let i = 0; i < 5; i++) p.r(1 + i * 4, 22 - i % 2, 2, 1, '#d88090') } },
  hand: { w: 20, h: 26, draw: p => { p.r(6, 13, 9, 9, '#c2503a'); [[5, 7], [8, 4], [11, 4], [14, 7]].forEach(([x, y]) => p.r(x, y, 2, 10, '#c2503a')); p.line(4, 17, 1, 13, '#c2503a', 2) } },
  heritage: { w: 110, h: 124, draw: p => { p.r(48, 60, 14, 63, '#6a4630').r(48, 60, 4, 63, '#8a6040').line(50, 66, 28, 44, '#6a4630', 5).line(58, 64, 82, 40, '#6a4630', 5); for (const [x, y, r, c] of [[30, 34, 20, '#4f8a5a'], [78, 32, 21, '#3f7a54'], [54, 24, 22, '#62a066'], [54, 44, 16, '#4f8a5a']] as const) p.disc(x, y, r, c); for (const [x, y] of [[24, 46], [42, 36], [66, 46], [86, 42], [54, 20], [74, 22]]) p.disc(x, y, 3, '#e2653a').r(x - 1, y - 1, 1, 1, INK).r(x + 1, y - 1, 1, 1, INK) } },
  roots: { w: 258, h: 96, draw: p => { p.r(0, 0, 258, 96, '#4a2a34'); for (let i = 0; i < 40; i++) p.r(hash(i, 301) * 250, hash(i, 302) * 92, 3, 1, '#6a404a'); const go = (x: number, y: number, a: number, l: number, w: number, k: number) => { if (l < 6) return; const x1 = x + Math.cos(a) * l, y1 = y + Math.sin(a) * l; p.line(x, y, x1, y1, w > 2 ? '#a8784a' : '#c8985a', Math.max(1, w)); go(x1, y1, a + .35 + hash(k, 303) * .4, l * .72, w - 1, k * 2 + 1); go(x1, y1, a - .35 - hash(k, 304) * .4, l * .72, w - 1, k * 2 + 2) }; for (let i = 0; i < 5; i++) go(80 + i * 7, 0, .5 + i * .5, 34, 5, i + 3) } },
  chest: { w: 34, h: 28, draw: p => { p.r(3, 10, 28, 16, '#8a5a34').r(3, 4, 28, 7, '#a87244').r(3, 10, 28, 2, '#4a2e1c').r(7, 4, 3, 22, '#d5a84a').r(24, 4, 3, 22, '#d5a84a').r(15, 9, 5, 6, '#ffd98a').r(17, 11, 1, 2, INK).disc(5, 25, 1, '#ffd98a').disc(30, 25, 1, '#ffd98a') } },
  skycrack: { w: 130, h: 130, draw: p => { const pts = [[70, 2], [56, 26], [74, 44], [50, 70], [66, 92], [52, 126]]; for (const [t, c] of [[11, '#6a3a9a'], [7, '#e2653a'], [3, '#ffe2a0']] as const) for (let i = 0; i < 5; i++) p.line(pts[i][0] - t / 2, pts[i][1], pts[i + 1][0] - t / 2, pts[i + 1][1], c, t); for (const [a, b, c, d] of [[56, 26, 24, 16], [74, 44, 106, 36], [50, 70, 18, 80], [66, 92, 98, 104]]) p.line(a, b, c, d, '#6a3a9a', 3).line(a, b, c, d, '#ffd98a', 1) } },
  crystal: { w: 28, h: 34, draw: p => { p.disc(14, 13, 10, '#5aa4c8').disc(12, 11, 6, '#8accE4'.toLowerCase()).disc(10, 8, 2, '#fff').r(8, 24, 12, 3, '#d5a84a').r(6, 27, 16, 6, '#7a4a2a') } },
  stone: { w: 26, h: 46, draw: p => { for (let y = 0; y < 44; y++) { const w = 13 + Math.sin(y / 14) * 4 + y / 9; p.r(13 - w / 2, 1 + y, w, 1, '#76868c').r(13 - w / 2, 1 + y, 3, 1, '#a3b1b3') } for (let i = 0; i < 8; i++) p.r(9, 8 + i * 4, 4 + hash(i, 97) * 6, 1, '#35454e'); p.r(4, 42, 18, 3, '#6f8f3f') } },
}

export function makeSprites(s: Phaser.Scene) {
  // Rookie: 0 idle, 1 idle-breath, 2-5 run, 6 jump, 7 fall, 8 throw, 9 bass
  sheet(s, 'hero', 26, 29, [
    p => rookie(p, [0, 0, 0, 0]), p => rookie(p, [0, 0, 0, 0], { bob: 1 }),
    p => rookie(p, [-4, 2, 3, 0]), p => rookie(p, [0, 0, 0, 2], { bob: -1 }), p => rookie(p, [4, 0, -5, 2]), p => rookie(p, [0, 2, 0, 0], { bob: -1 }),
    p => rookie(p, [-2, 2, 2, 3], { arm: 'up' }), p => rookie(p, [-3, 0, 3, 1], { arm: 'up' }),
    p => rookie(p, [-2, 0, 2, 0], { arm: 'throw' }), p => rookie(p, [-2, 0, 2, 0], { arm: 'bass' }),
  ])
  sheet(s, 'walker', 26, 28, [p => metronome(p, -1, 0), p => metronome(p, 1, 2)])
  const gull = (up: boolean) => (p: Pen) => {
    p.r(7, 8, 13, 5, '#eef2f0').r(3, 9, 5, 2, '#9fb0b8').r(18, 5, 6, 6, '#eef2f0').r(24, 8, 4, 2, '#e6a23c').r(19, 6, 6, 3, '#2a3947').r(20, 7, 1, 1, '#ff5a4a').r(23, 7, 1, 1, '#ff5a4a')
    if (up) p.line(11, 8, 6, 1, '#c4d0d3', 4); else p.line(11, 11, 6, 17, '#c4d0d3', 4)
  }
  sheet(s, 'gull', 30, 22, [gull(true), gull(false)])
  const quant = (mad: boolean) => (p: Pen) => {
    p.r(1, 1, 30, 30, '#5d7488').r(1, 1, 30, 3, '#9db4c2').r(1, 28, 30, 3, '#384a5b')
    for (let i = 8; i < 30; i += 8) p.r(i, 1, 1, 30, '#465b6d').r(1, i, 30, 1, '#465b6d')
    p.r(7, 11, 6, mad ? 6 : 2, '#ffe9a8').r(19, 11, 6, mad ? 6 : 2, '#ffe9a8'); if (mad) p.r(9, 13, 3, 3, '#d64545').r(20, 13, 3, 3, '#d64545')
    p.r(9, 22, 14, mad ? 4 : 2, INK); if (mad) for (let i = 10; i < 22; i += 3) p.r(i, 22, 2, 2, '#fff')
  }
  sheet(s, 'quant', 32, 32, [quant(false), quant(true)])
  sheet(s, 'block', 16, 16, [p => p.r(0, 0, 16, 16, '#3c5468').r(1, 1, 14, 14, '#7c97a8').r(1, 1, 14, 2, '#b4cbd3').r(3, 7, 10, 1, '#3c5468').r(3, 10, 10, 1, '#3c5468').r(9, 4, 1, 7, INK).r(6, 10, 4, 2, INK)], false)
  const river = (awake: boolean) => (p: Pen) => {
    p.r(3, 3, 44, 16, '#5f7f7a').r(1, 6, 48, 11, '#5f7f7a').r(3, 3, 44, 3, '#93b58e').r(6, 1, 12, 3, '#6d9a5a').r(26, 1, 17, 3, '#6d9a5a').r(5, 16, 40, 3, '#3f5c5e')
    p.r(12, 8, 7, 1, '#34504f').r(31, 8, 7, 1, '#34504f').r(23, 9, 4, 5, '#7d9d92').r(23, 13, 4, 1, '#34504f')
    if (awake) p.r(12, 9, 7, 3, '#d9fff2').r(31, 9, 7, 3, '#d9fff2').r(15, 9, 2, 3, '#1c8f8a').r(34, 9, 2, 3, '#1c8f8a').r(19, 15, 12, 3, '#1b3437')
    else p.r(12, 10, 7, 1, INK).r(31, 10, 7, 1, INK).r(20, 16, 10, 1, '#1b3437')
    for (let i = 0; i < 12; i++) p.r(3 + hash(i, 5) * 42, 5 + hash(i, 6) * 12, 2, 1, '#4d6b68')
  }
  sheet(s, 'river', 50, 22, [river(false), river(true)])
  const die = (n: number) => (p: Pen) => {
    p.r(1, 1, 46, 14, '#e9dfc7').r(1, 1, 46, 2, '#fffaf0').r(1, 12, 46, 3, '#b7a684')
    const pip = (x: number, y: number) => p.r(x, y, 3, 3, n > 4 ? '#c43d3d' : INK)
    if (n % 2) pip(23, 6); if (n > 1) { pip(12, 3); pip(34, 9) } if (n > 3) { pip(12, 9); pip(34, 3) } if (n > 5) { pip(23, 3); pip(23, 9) }
  }
  sheet(s, 'dice', 48, 16, [1, 2, 3, 4, 5, 6].map(die))
  sheet(s, 'vinyl', 13, 13, [0, 1].map(i => (p: Pen) => { p.disc(6, 6, 5, '#23202c').disc(6, 6, 2, '#e2653a').r(6, 6, 1, 1, '#fff'); i ? p.r(3, 3, 2, 1, '#8b86a0').r(8, 9, 2, 1, '#8b86a0') : p.r(8, 3, 2, 1, '#8b86a0').r(3, 9, 2, 1, '#8b86a0') }))
  for (const k in covers) sheet(s, 'cover-' + k, 18, 18, [covers[k]])
  sheet(s, 'cover-none', 18, 18, [p => p.r(1, 1, 16, 16, '#1d2c38').disc(9, 9, 5, '#2b3f4e').r(9, 9, 1, 1, '#1d2c38')])
  sheet(s, 'usher', 26, 28, [0, 1].map(k => (p: Pen) => {
    p.r(8, 9, 11, 12, '#a3203a').r(8, 9, 3, 12, '#7a1830').r(13, 10, 1, 10, '#ffd98a').r(10, 12, 1, 1, '#ffd98a').r(9, 3, 9, 7, '#d8c4ae').r(8, 1, 11, 3, '#a3203a').r(8, 3, 11, 1, '#ffd98a')
    p.r(14, 6, 2, 1, INK).r(11, 6, 2, 1, INK).r(11, 8, 5, 1, '#6a4038').r(18, 12 + k, 5, 2, '#a3203a').r(22, 10 + k, 3, 4, '#5d6b74').r(23, 9 + k, 2, 1, '#fff6d0')
    p.r(9 + k, 21, 4, 6, '#23202c').r(15 - k, 21, 4, 6, '#23202c')
  }))
  sheet(s, 'carnival', 30, 22, [0, 1].map(k => (p: Pen) => {
    p.r(8, 4, 14, 13, '#f4f0e4').r(9, 17, 12, 2, '#f4f0e4'); for (let i = 0; i < 9; i++) p.r(9 + (i * 5) % 12, 5 + Math.floor(i / 3) * 4 + i % 2, 2, 2, '#15151c')
    p.r(14, 9, 10, 3, '#e8dcc0').r(11, 8, 2, 2, '#d64545').r(17, 7, 2, 2, '#d64545')
    p.line(8, 9, 2, k ? 3 : 15, '#e2653a', 3).line(21, 9, 27, k ? 3 : 15, '#7a3a8a', 3)
  }))
  sheet(s, 'spot', 32, 32, [false, true].map(on => (p: Pen) => {
    p.r(14, 0, 4, 6, '#5d6b74').r(6, 5, 20, 17, '#3b4654').r(6, 5, 20, 3, '#6d7c8a').r(4, 21, 24, 8, '#2a333d').r(7, 24, 18, 5, on ? '#fff6d0' : '#c9a860').r(3, 10, 3, 8, '#2a333d').r(26, 10, 3, 8, '#2a333d')
    p.r(10, 12, 4, on ? 4 : 2, on ? '#d64545' : INK).r(18, 12, 4, on ? 4 : 2, on ? '#d64545' : INK)
  }))
  sheet(s, 'hand', 32, 32, [0, 1].map(k => (p: Pen) => { p.r(11, 0, 10, 8, '#4a5a2a').r(6, 7, 20, 15, '#eab68c').r(6, 7, 20, 3, '#c98e66').r(1, 9 + k, 6, 5, '#eab68c'); for (let i = 0; i < 4; i++) p.r(6 + i * 5, 21, 4, 8 - (i === 3 ? 2 : 0), '#eab68c').r(10 + i * 5, 21, 1, 7, '#a86a48') }))
  // Kourelis: what a night of gigs throws at a reporter.
  sheet(s, 'combo', 26, 28, [0, 1].map(k => (p: Pen) => p.r(3, 3, 20, 18, '#2a2438').r(5, 5, 16, 3, '#c8a058').r(5, 9, 16, 11, '#4a4058').disc(13, 14, 4, '#1a1420').disc(13, 14, 2, '#6a5e7a').r(7, 6, 1, 1, '#c23a3a').r(10, 6, 1, 1, INK).r(13, 6, 1, 1, INK).r(8, 10, 3, 2, '#ff6a4a').r(15, 10, 3, 2, '#ff6a4a').r(k ? 5 : 7, 21, 4, 6, '#15151c').r(k ? 17 : 15, 21, 4, 6, '#15151c').r(10, 1, 6, 2, '#8a8494')))
  sheet(s, 'setlist', 30, 22, [0, 1].map(k => (p: Pen) => { p.r(9, 3, 12, 16, '#f8f4e8'); for (let i = 0; i < 5; i++) p.r(11, 8 + i * 2, 5 + (i * 3) % 4, 1, '#2a2438'); p.r(11, 5, 2, 2, '#c23a3a').r(17, 5, 2, 2, '#c23a3a').line(9, 9, 2, k ? 3 : 15, '#d8d0bc', 3).line(21, 9, 28, k ? 3 : 15, '#d8d0bc', 3) }))
  sheet(s, 'gigspot', 32, 32, [false, true].map(on => (p: Pen) => p.r(13, 1, 6, 6, '#6a6478').r(7, 6, 18, 14, '#2a2438').r(7, 6, 18, 2, '#6a6478').r(5, 20, 22, 6, '#3a3448').r(7, 24, 18, 5, on ? '#ff6a4a' : '#ffe9a8')))
  sheet(s, 'jack', 34, 24, [p => { for (let i = 0; i < 20; i++) { const a = i * .33; p.disc(13 + Math.cos(a) * 9, 13 + Math.sin(a) * 8, 1, '#c23a4a') } p.r(20, 8, 7, 5, '#2a2438').r(27, 9, 6, 3, '#e8d8a0').r(32, 10, 2, 1, '#e8d8a0') }])
  sheet(s, 'socket', 30, 24, [0, 1].map(k => (p: Pen) => p.r(13, 0, 4, 5, '#6a6478').r(3, 5, 24, 15, '#2a2438').r(3, 5, 24, 2, '#8a8494').r(5, 9, 8, 8, '#4a4058').disc(9, 13, 2, '#15151c').disc(20, 13, 3, '#c8d0d8').disc(20, 13, 1, '#15151c').r(23, 8, 2, 2, k ? '#7fff9a' : '#c23a3a')))
  sheet(s, 'plugs', 14, 13, [p => p.r(1, 4, 5, 7, '#ff9a3a').r(1, 3, 4, 2, '#ffc07a').r(8, 4, 5, 7, '#ff9a3a').r(9, 3, 4, 2, '#ffc07a').line(4, 11, 7, 12, '#4a8ad0').line(7, 12, 10, 11, '#4a8ad0')])
  sheet(s, 'raven', 34, 26, [0, 1, 2].map(k => (p: Pen) => { p.disc(14, 14, 6, '#1a1a26').disc(21, 9, 4, '#1a1a26').line(24, 9, 30, k === 2 ? 7 : 11, '#4a4a5a', 2).r(22, 7, 1, 1, '#ffd98a').line(9, 16, 2, 20, '#1a1a26', 3); if (k === 1) p.line(13, 12, 5, 2, '#2a2a3a', 5).line(15, 12, 13, 1, '#2a2a3a', 4); else p.r(10, 12, 7, 5, '#2a2a3a').r(12, 20, 1, 4, '#8a7a4a').r(16, 20, 1, 4, '#8a7a4a'); if (k === 2) p.line(24, 11, 29, 14, '#4a4a5a', 1) }))
  sheet(s, 'cymbal', 26, 14, [0, 1].map(k => (p: Pen) => p.disc(13, 7, 3, '#ffe2a0').r(2, k ? 5 : 7, 22, 3, '#d5a84a').r(2, k ? 5 : 7, 22, 1, '#ffe2a0').r(12, 6, 2, 2, '#4a3a20')))
  sheet(s, 'kit', 124, 98, [0, 1, 2].map(k => (p: Pen) => {
    for (const [x, y, t] of [[14, 22, -1], [110, 22, 1], [34, 8, 0], [90, 8, 0]]) { const u = k === 1 ? 5 : 0; p.r(x, y + u, 2, 90 - y - u, '#8a8494').line(x - 13, y + u + t * 3, x + 14, y + u - t * 3, '#d5a84a', 3).line(x - 13, y + u + t * 3 - 1, x + 14, y + u - t * 3 - 1, '#ffe2a0') }
    for (const x of [40, 66]) p.r(x, 32, 20, 16, '#7a1c2c').r(x, 32, 20, 3, '#f0e8d8').r(x, 45, 20, 2, '#c8d0d8')
    p.r(6, 56, 24, 34, '#7a1c2c').r(6, 56, 24, 3, '#f0e8d8').r(94, 56, 24, 34, '#7a1c2c').r(94, 56, 24, 3, '#f0e8d8')
    p.disc(62, 68, 27, '#c8d0d8').disc(62, 68, 24, '#1a1420').disc(62, 68, 21, k === 1 ? '#6a4a4a' : '#e8dcc8')
    if (k === 1) p.r(48, 62, 9, 2, INK).r(67, 62, 9, 2, INK).disc(62, 76, 5, INK).disc(62, 76, 3, '#c25a5a')
    else { p.line(46, 56, 57, 62, INK, 4).line(78, 56, 67, 62, INK, 4).disc(52, 65, 3, '#ff3a2a').disc(72, 65, 3, '#ff3a2a').r(47, 74, 30, 9, INK); for (let i = 0; i < 6; i++) p.r(48 + i * 5, 74, 3, k ? 5 : 3, '#fff') }
    p.r(36, 91, 10, 6, '#4a4058').r(78, 91, 10, 6, '#4a4058')
  }))
  // Faceless as well: a laminate for every night, a notebook, and plugs in.
  sheet(s, 'reporter', 40, 42, [0, 1].map(b => (p: Pen) => {
    p.r(14, 32, 5, 8, '#2a3450').r(21, 32, 5, 8, '#2a3450').r(13, 38, 7, 3, '#f0e8d8').r(21, 38, 7, 3, '#f0e8d8').r(11, 15 + b, 18, 18 - b, '#1a1a24').r(11, 15 + b, 4, 18 - b, '#0e0e16').r(12, 3 + b, 16, 13, '#2a2a38').r(16, 7 + b, 11, 8, '#0e0a12').r(19, 10 + b, 1, 1, '#ffe2a0').r(24, 10 + b, 1, 1, '#ffe2a0').r(13, 9 + b, 3, 3, '#ff9a3a')
    for (const [x, c] of [[15, '#e24a8a'], [19, '#ffc03a'], [23, '#4ac8a0']] as const) p.line(20, 15 + b, x + 1, 21 + b, c).r(x, 21 + b, 4, 6, c).r(x + 1, 23 + b, 2, 2, '#fff')
    p.line(28, 20 + b, 32, 23 + b, '#1a1a24', 4).r(30, 17 + b, 9, 11, '#f8f4e8').r(30, 17 + b, 9, 2, '#c23a4a'); for (let i = 0; i < 3; i++) p.r(32, 21 + b + i * 2, 5, 1, '#6a6478'); p.line(29, 26 + b, 35, 20 + b, '#ffc03a')
  }))
  // Tatsi: noise with legs, a storm, and a plank.
  sheet(s, 'hiss', 26, 28, [0, 1].map(k => (p: Pen) => { p.r(4, 5, 18, 15, '#2a3440').r(6, 7, 14, 11, '#0e141a'); for (let i = 0; i < 34; i++) p.r(6 + hash(i, 531 + k) * 13, 7 + hash(i, 541 + k) * 10, 2, 1, ['#e8f0f0', '#8aa0a8', '#4a5a64'][i % 3]); p.r(8, 10, 3, 3, '#ff6a4a').r(15, 10, 3, 3, '#ff6a4a').line(9, 5, 5, 0, '#8aa0a8').line(16, 5, 20, 0, '#8aa0a8').r(k ? 6 : 8, 20, 4, 7, '#2a3440').r(k ? 16 : 14, 20, 4, 7, '#2a3440') }))
  sheet(s, 'shriek', 30, 22, [0, 1].map(k => (p: Pen) => { p.disc(15, 12, 5, '#d8e0e0').r(13, 11, 2, 2, INK).r(18, 11, 2, 2, INK).r(14, 15, 5, 3, '#c23a3a').line(10, 12, 1, k ? 4 : 17, '#d8e0e0', 3).line(20, 12, 28, k ? 4 : 17, '#d8e0e0', 3) }))
  sheet(s, 'anchor', 32, 32, [false, true].map(on => (p: Pen) => { const c = on ? '#d85a3a' : '#5e707c'; p.disc(16, 5, 4, c).disc(16, 5, 1, '#0e141a').r(14, 8, 4, 20, c).r(8, 11, 16, 3, c).line(4, 19, 14, 28, c, 4).line(27, 19, 17, 28, c, 4) }))
  sheet(s, 'plankicon', 44, 18, [p => p.r(3, 6, 38, 7, '#a8743e').r(3, 6, 38, 2, '#d5a05a').r(3, 12, 38, 2, '#6b4634').r(10, 5, 4, 10, '#e8dcc8').r(30, 5, 4, 10, '#e8dcc8')])
  sheet(s, 'board', 50, 14, [p => p.r(1, 2, 48, 7, '#a8743e').r(1, 2, 48, 2, '#e0b070').r(1, 9, 48, 2, '#6b4634').r(24, 4, 1, 5, '#6b4634').r(9, 1, 4, 11, '#e8dcc8').r(37, 1, 4, 11, '#e8dcc8')])
  sheet(s, 'mug', 13, 13, [p => p.r(1, 4, 8, 8, '#f4ecd6').r(9, 5, 3, 5, '#f4ecd6').r(9, 6, 2, 3, '#8a6448').r(2, 4, 6, 2, '#2a1810').r(3, 1, 1, 2, '#c8d8d8').r(6, 1, 1, 2, '#c8d8d8')])
  sheet(s, 'castaway', 34, 30, [0, 1].map(k => (p: Pen) => { p.disc(17, 22, 7, '#e2653a').disc(17, 22, 3, '#1d3a48').r(15, 15, 4, 3, '#f4ecd6').r(10, 21, 3, 3, '#f4ecd6').r(22, 21, 3, 3, '#f4ecd6').r(13, 12, 9, 9, '#3a5a7a').disc(17, 8, 4, '#c8906a').r(13, 4, 9, 3, '#4a2a20').line(21, 14, k ? 27 : 24, k ? 4 : 2, '#c8906a', 2) }))
  sheet(s, 'scream', 20, 20, [0, 1].map(k => (p: Pen) => { p.disc(10, 10, 7 + k, '#e8f0f0').disc(10, 10, 4 + k, '#1a2430'); for (let i = 0; i < 9; i++) p.r(6 + hash(i, 551 + k) * 8, 6 + hash(i, 552 + k) * 8, 2, 1, '#ff8a6a') }))
  sheet(s, 'howler', 112, 100, [0, 1].map(k => (p: Pen) => {
    for (let i = 0; i < 9; i++) p.line(56, 60, 10 + i * 11.5, k ? 40 + (i % 2) * 8 : 6 + (i % 2) * 14, '#22303c', 6)
    p.disc(56, 56, 38, '#22303c'); for (let i = 0; i < (k ? 130 : 420); i++) { const a = hash(i, 561) * 6.28, r = Math.sqrt(hash(i, 562)) * 36; p.r(56 + Math.cos(a) * r, 56 + Math.sin(a) * r, 3, 1, ['#e8f0f0', '#6a8290', '#3c4e5a', '#9ab0ba'][i % 4]) }
    if (k) p.r(30, 48, 18, 3, '#e8f0f0').r(64, 48, 18, 3, '#e8f0f0').disc(56, 74, 9, '#0a0e14').disc(56, 74, 5, '#ffd98a')
    else p.disc(39, 44, 9, '#0a0e14').disc(73, 44, 9, '#0a0e14').disc(40, 45, 4, '#ff5a3a').disc(72, 45, 4, '#ff5a3a').r(32, 62, 48, 24, '#0a0e14').line(28, 34, 48, 40, '#0a0e14', 4).line(82, 34, 63, 40, '#0a0e14', 4)
    if (!k) for (let i = 0; i < 6; i++) p.r(34 + i * 8, 62, 4, 6, '#e8f0f0').r(38 + i * 7, 80, 4, 6, '#e8f0f0')
  }))
  // Faceless like the rest: a yellow raincoat and a very large black coffee.
  sheet(s, 'keeper', 40, 42, [0, 1].map(b => (p: Pen) => {
    p.r(14, 33, 5, 7, '#1d2a34').r(21, 33, 5, 7, '#1d2a34').r(13, 38, 7, 3, '#c23a3a').r(21, 38, 7, 3, '#c23a3a').r(11, 14 + b, 18, 21 - b, '#e2b43a').r(11, 14 + b, 4, 21 - b, '#b0842a').r(19, 16 + b, 1, 17 - b, '#b0842a').r(12, 3 + b, 16, 13, '#e2b43a').r(16, 7 + b, 11, 8, '#0e0a12').r(19, 10 + b, 1, 1, '#ffe2a0').r(24, 10 + b, 1, 1, '#ffe2a0')
    p.line(27, 20 + b, 32, 22 + b, '#e2b43a', 4).r(31, 15 + b, 7, 9, '#f4ecd6').r(32, 15 + b, 5, 2, '#2a1810').line(33, 13 + b, 34, 9 + b, '#c8d8d8').disc(7, 24 + b, 6, '#e2653a').disc(7, 24 + b, 2, '#b0842a').r(6, 18 + b, 3, 3, '#f4ecd6').r(6, 28 + b, 3, 3, '#f4ecd6')
  }))
  // Antoniadis: factory machines that would rather dance.
  sheet(s, 'mech', 26, 28, [0, 1].map(k => (p: Pen) => { p.r(5, 4, 16, 13, '#8a8490').r(5, 4, 16, 3, '#b0a8b4').r(8, 9, 10, 4, '#23202c').r(k ? 9 : 13, 10, 4, 2, '#ff5a3a').r(12, 0, 2, 4, '#6a6470').r(7, 17, 12, 5, '#5a5460').r(k ? 5 : 8, 22, 5, 5, '#3a3440').r(k ? 16 : 13, 22, 5, 5, '#3a3440').r(2, 8 + k * 2, 3, 7, '#6a6470').r(21, 10 - k * 2, 3, 7, '#6a6470') }))
  sheet(s, 'drone', 30, 22, [0, 1].map(k => (p: Pen) => { p.r(8, 8, 14, 9, '#5a5460').r(8, 8, 14, 2, '#8a8490').disc(15, 13, 3, '#ff9a3a').r(14, 12, 2, 2, '#fff0c0').r(k ? 2 : 5, 4, k ? 11 : 5, 2, '#c8c0cc').r(k ? 17 : 20, 4, k ? 11 : 5, 2, '#c8c0cc').r(7, 5, 2, 4, '#3a3440').r(21, 5, 2, 4, '#3a3440') }))
  sheet(s, 'anvil', 32, 32, [false, true].map(on => (p: Pen) => { const c = on ? '#d85a3a' : '#6a6470'; p.r(3, 8, 26, 7, c).r(3, 8, 26, 2, on ? '#ffb080' : '#9a94a0').r(11, 15, 10, 8, c).r(7, 23, 18, 6, c).r(1, 9, 3, 4, c) }))
  sheet(s, 'mirrorball', 44, 18, [p => { p.disc(22, 9, 7, '#8a94a8'); for (let y = -6; y < 7; y += 3) for (let x = -6; x < 7; x += 3) if (x * x + y * y < 44) p.r(22 + x, 9 + y, 2, 2, ['#e8f0f8', '#f0a8d0', '#a8e8e0', '#fff0c0'][Math.abs(x + y * 3) % 4]) }])
  sheet(s, 'cog', 52, 14, [0, 1].map(() => (p: Pen) => { p.r(1, 2, 50, 7, '#d5a84a').r(1, 2, 50, 2, '#ffe2a0').r(1, 8, 50, 2, '#7a5a2a'); for (let i = 0; i < 6; i++) p.r(4 + i * 8, 10, 4, 3, '#a87a34') }))
  sheet(s, 'spark', 20, 18, [0, 1].map(k => (p: Pen) => { p.line(10, 16, 5 + k * 3, 5, '#ff9a3a', 3).line(10, 16, 14 - k * 2, 3, '#ffd98a', 2).disc(10, 13, 3, '#fff0c0') }))
  sheet(s, 'bigpress', 100, 84, [0, 1, 2].map(k => (p: Pen) => {
    p.r(38, 0, 24, 14, '#4a4450').r(6, 12, 88, 58, '#5a5460').r(6, 12, 88, 4, '#8a8490').r(2, 68, 96, 12, '#3a3440'); for (let i = 0; i < 12; i++) p.r(2 + i * 8, 74, 4, 6, '#ffd03a')
    if (k) for (let y = 0; y < 10; y++) for (let x = 0; x < 16; x++) if (hash(x, y + 401) < (k === 1 ? .42 : .97)) p.r(9 + x * 5.2, 17 + y * 5, 4, 4, ['#d8e4f0', '#a8b8d0', '#f0a8d0', '#a8e8e0', '#8a94b8', '#fff0c0'][Math.floor(hash(x, y + 411) * 6)])
    p.r(22, 28, 20, 13, '#120e14').r(58, 28, 20, 13, '#120e14').r(28, 32, 7, 6, k === 2 ? '#ff5ac0' : '#ff5a3a').r(65, 32, 7, 6, k === 2 ? '#5ae0ff' : '#ff5a3a').r(32, 52, 36, 7, '#120e14'); for (let i = 0; i < 6; i++) p.r(33 + i * 6, 52 + (i % 2) * 3, 4, 4, '#c8c0cc')
  }))
  // Faceless too, with an endless list and one arm up.
  sheet(s, 'raver', 40, 42, [0, 1].map(b => (p: Pen) => {
    p.r(14, 30, 5, 10, '#23202c').r(21, 30, 5, 10, '#23202c').r(13, 38, 7, 3, '#e8e4ec').r(21, 38, 7, 3, '#e8e4ec').r(12, 14 + b, 16, 20 - b, '#3a3046').r(12, 14 + b, 4, 20 - b, '#2a2234').r(13, 3 + b, 14, 12, '#2a2234').r(17, 7 + b, 9, 7, '#0e0a12').r(19, 9 + b, 1, 1, '#ffe2a0').r(23, 9 + b, 1, 1, '#ffe2a0').line(26, 16 + b, 34, 4 + b, '#3a3046', 4).disc(35, 3 + b, 2, '#e24a8a')
    p.r(3, 18 + b, 8, 18 - b, '#f4ecd6'); for (let i = 0; i < 5; i++) p.r(4, 20 + b + i * 3, 5, 1, i % 2 ? '#c23030' : '#6a5a50')
  }))
  // Orfanoudakis: a storybook map and the tools that drew it.
  sheet(s, 'legs', 26, 28, [0, 1].map(k => (p: Pen) => { p.line(13, 7, k ? 5 : 9, 25, '#8a94a0', 2).line(13, 7, k ? 20 : 16, 25, '#b8c4cc', 2).disc(13, 7, 5, '#d5a84a').disc(13, 7, 2, '#ffe2a0').r(11, 5, 1, 2, INK).r(14, 5, 1, 2, INK).r(12, 0, 2, 3, '#d5a84a') }))
  sheet(s, 'zephyr', 30, 22, [0, 1].map(k => (p: Pen) => { p.disc(18, 11, 8, '#a8d0e8').disc(22, 6, 4, '#d8ecf6').disc(14, 4, 3, '#d8ecf6').r(13, 8, 2, 2, INK).r(19, 8, 2, 2, INK).r(9, 12, 4, 3, '#e88b9a').r(1 + k, 11, 6, 1, '#fff').r(2 - k, 14, 7, 1, '#fff').r(1 + k, 17, 5, 1, '#fff') }))
  sheet(s, 'pin', 32, 32, [false, true].map(on => (p: Pen) => { p.r(15, 16, 2, 14, '#b8c4cc').disc(16, 11, 8, on ? '#e23a3a' : '#c26a5a').disc(13, 8, 2, on ? '#ffb0a0' : '#e0a090') }))
  sheet(s, 'map', 44, 18, [p => p.r(6, 3, 11, 13, '#f4e4b8').r(17, 2, 11, 13, '#e4cc94').r(28, 3, 11, 13, '#f4e4b8').line(9, 12, 20, 7, '#c23030').line(20, 7, 33, 10, '#c23030').line(32, 8, 35, 11, '#c23030').line(35, 8, 32, 11, '#c23030').r(8, 5, 4, 2, '#6aa870').r(22, 10, 4, 2, '#6a9ac8')])
  sheet(s, 'sketch', 52, 26, [0, 1].map(k => (p: Pen) => { p.r(1, 1, 50, 8, k ? '#ecdcc0' : '#f8ecc8').r(1, 1, 50, 2, k ? '#b8a8a0' : '#7a5a8a'); for (let i = 0; i < 9; i++) if (!k || i % 2) p.line(4 + i * 5, 8, 8 + i * 5, 4, '#9a7aa8') }))
  sheet(s, 'ink', 20, 18, [0, 1].map(k => (p: Pen) => { p.disc(10, 13, 4, '#2a3a7a').disc(6 + k * 6, 9, 3, '#2a3a7a').disc(10, 6 - k, 2, '#4a62b0').r(8, 11, 2, 2, '#8a9ae0') }))
  sheet(s, 'hinge', 44, 44, [0, 1].map(k => (p: Pen) => { p.r(19, 1, 6, 10, '#d5a84a').r(17, 1, 10, 3, '#ffe2a0').disc(22, 24, 15, '#b8863a').disc(22, 24, 12, '#e8c46a').disc(22, 24, 5, '#7a4a2a').disc(16, 20, 3, '#fff').disc(28, 20, 3, '#fff').r(k ? 15 : 17, 20, 2, 2, INK).r(k ? 27 : 29, 20, 2, 2, INK).line(13, 15, 19, 17, INK, 2).line(31, 15, 25, 17, INK, 2) }))
  // Faceless too, book under one arm, unfolded map in hand.
  sheet(s, 'mapper', 40, 42, [0, 1].map(b => (p: Pen) => {
    p.r(14, 30, 5, 10, '#3a2a34').r(21, 30, 5, 10, '#3a2a34').r(13, 38, 7, 3, '#1c141a').r(21, 38, 7, 3, '#1c141a').r(12, 14 + b, 16, 20 - b, '#8a3a5a').r(12, 14 + b, 4, 20 - b, '#6a2a48').r(12, 26 + b, 16, 2, '#d5a84a').r(13, 3 + b, 14, 12, '#6a2a48').r(17, 7 + b, 9, 7, '#140c12').r(19, 9 + b, 1, 1, '#ffe2a0').r(23, 9 + b, 1, 1, '#ffe2a0')
    p.r(8, 19 + b, 5, 9, '#4ab09a').r(8, 19 + b, 1, 9, '#f4ecd6').r(25, 18 + b, 5, 3, '#8a3a5a').r(28, 13 + b, 5, 12, '#f4e4b8').r(33, 12 + b, 5, 12, '#e4cc94').line(29, 22 + b, 36, 15 + b, '#c23030')
  }))
  sheet(s, 'bug', 26, 28, [0, 1].map(k => (p: Pen) => { p.r(6, 9, 14, 14, '#c23a5a').r(6, 9, 14, 3, '#e86a80').r(12, 12, 2, 11, '#7a1c34').r(8, 14, 3, 3, '#7a1c34').r(16, 14, 3, 3, '#7a1c34').r(8, 4, 10, 6, '#23202c').r(10, 6, 2, 2, '#fff').r(15, 6, 2, 2, '#fff').line(9, 4, 6, 1, '#23202c').line(17, 4, 20, 1, '#23202c'); for (let i = 0; i < 3; i++) p.line(6, 13 + i * 4, 2, 15 + i * 4 + (i + k) % 2 * 2, '#23202c', 2).line(19, 13 + i * 4, 22, 15 + i * 4 + (i + k + 1) % 2 * 2, '#23202c', 2) }))
  sheet(s, 'cursor', 30, 22, [0, 1].map(k => (p: Pen) => { for (let y = 0; y < 15; y++) p.r(17 - y * .9, 2 + y, 1 + y * .9, 1, '#fff'); p.r(15, 14, 3, 6, '#fff').r(19 + k, 3, 5, 1, '#6fd0e8').r(20 + k, 7, 6, 1, '#6fd0e8').r(19 + k, 11, 4, 1, '#6fd0e8') }))
  sheet(s, 'error', 32, 32, [false, true].map(on => (p: Pen) => { p.r(2, 4, 28, 24, '#e8eef2').r(2, 4, 28, 6, on ? '#c23030' : '#5a8ab0').r(25, 5, 3, 3, '#fff').disc(16, 18, 6, on ? '#e23a3a' : '#c26a6a').line(13, 15, 18, 20, '#fff', 2).line(18, 15, 13, 20, '#fff', 2) }))
  sheet(s, 'booklet', 44, 18, [p => p.r(8, 3, 14, 13, '#f8f4e8').r(22, 3, 14, 13, '#e4dcc4').r(21, 2, 2, 15, '#c23049').r(10, 6, 9, 1, '#6a7a8a').r(10, 9, 10, 1, '#6a7a8a').r(10, 12, 7, 1, '#6a7a8a').r(25, 5, 8, 8, '#5a8ab0')])
  sheet(s, 'leaf', 52, 14, [0, 1].map(k => (p: Pen) => p.r(1, 2, 50, 7, k ? '#e8c8b0' : '#fffaf0').r(1, 8, 50, 2, '#b8a888').r(25, 1, 2, 10, '#c23049').r(5, 4, 16, 1, '#8a9aa8').r(5, 6, 12, 1, '#8a9aa8').r(30, 4, 17, 1, '#8a9aa8').r(30, 6, 9, 1, '#8a9aa8')))
  sheet(s, 'popup', 52, 26, [0, 1].map(k => (p: Pen) => { p.r(1, 1, 50, 23, '#e8eef2').r(1, 1, 50, 6, k ? '#c23049' : '#4a80a8').r(45, 2, 4, 3, '#fff').r(17, 10, 18, 11, k ? '#a9b8c4' : '#cfdbe4').r(17, 20, 18, 1, '#6a7f90').r(21, 12, 5, 6, '#23384a').r(23, 14, 1, 2, '#e8eef2').r(28, 12, 1, 6, '#23384a').line(32, 12, 29, 15, '#23384a').line(29, 15, 32, 17, '#23384a') }))
  sheet(s, 'algo', 96, 76, [0, 1].map(k => (p: Pen) => {
    p.r(4, 6, 88, 58, '#1a2430').r(4, 6, 88, 3, '#3a4c60').r(9, 12, 78, 46, k ? '#5a1230' : '#0a1a2c'); for (let i = 0; i < 9; i++) p.r(14 + i * 8, 52 - hash(i, 201 + k) * 12, 5, 4 + hash(i, 201 + k) * 12, k ? '#a83a5a' : '#1f5a78')
    p.disc(48, 32, 13, '#e8f6ff').disc(48, 32, 7, k ? '#e23a4a' : '#2f9ac0').disc(48, 32, 3, INK).r(45, 28, 2, 2, '#fff').r(18, 18, 12, 2, '#6fd0e8').r(18, 24, 9, 2, '#6fd0e8').line(68, 18, 78, 26, '#6fd0e8', 2).line(68, 26, 78, 18, '#6fd0e8', 2)
    p.r(18, 64, 6, 8, '#3a4c60').r(72, 64, 6, 8, '#3a4c60').r(30, 66, 36, 4, k ? '#ff5a8a' : '#6fd0e8')
  }))
  // Faceless too, nose in the booklet.
  sheet(s, 'reader', 40, 42, [0, 1].map(b => (p: Pen) => {
    p.r(14, 30, 5, 10, '#22262e').r(21, 30, 5, 10, '#22262e').r(13, 38, 7, 3, '#101218').r(21, 38, 7, 3, '#101218').r(12, 14 + b, 16, 20 - b, '#35506a').r(12, 14 + b, 4, 20 - b, '#263c52').r(13, 3 + b, 14, 12, '#263c52').r(17, 7 + b, 9, 7, '#0e1116').r(19, 9 + b, 1, 1, '#ffe2a0').r(23, 9 + b, 1, 1, '#ffe2a0')
    p.r(24, 18 + b, 7, 3, '#35506a').r(27, 15 + b, 6, 9, '#f8f4e8').r(33, 15 + b, 5, 9, '#e4dcc4').r(32, 14 + b, 1, 11, '#c23049').r(28, 17 + b, 4, 1, '#6a7a8a').r(28, 20 + b, 3, 1, '#6a7a8a')
  }))
  sheet(s, 'tuner', 26, 28, [0, 1].map(k => (p: Pen) => { p.r(4, 2, 18, 18, '#3a4650').r(4, 2, 18, 3, '#5d6f7c').r(6, 6, 14, 9, '#bfe8b0').line(13, 14, k ? 17 : 9, 8, '#c23030').r(12, 7, 2, 1, INK).r(8, 17, 2, 2, '#c23030').r(12, 17, 2, 2, '#7fd66a').r(16, 17, 2, 2, '#c23030').r(6 + k, 20, 4, 7, '#23202c').r(16 - k, 20, 4, 7, '#23202c') }))
  sheet(s, 'delta', 30, 22, [0, 1].map(k => (p: Pen) => { for (let y = 0; y < 14; y++) p.r(15 - y * .55, 3 + y, 1 + y * 1.1, 1, '#ffd98a'); for (let y = 0; y < 6; y++) p.r(15 - y * .5, 8 + y, 1 + y, 1, '#3a4650'); p.line(9, 11, 2, k ? 4 : 16, '#e8f4ec', 2).line(21, 11, 28, k ? 4 : 16, '#e8f4ec', 2) }))
  sheet(s, 'root', 32, 32, [false, true].map(on => (p: Pen) => { p.r(3, 5, 26, 23, on ? '#8a3a3a' : '#40505a').r(3, 5, 26, 2, on ? '#c25a4a' : '#6d8290').line(7, 18, 10, 23, '#f0f4ea', 2).line(10, 23, 14, 10, '#f0f4ea', 2).r(14, 10, 12, 2, '#f0f4ea').r(17, 15, 6, 2, '#f0f4ea').r(19, 15, 2, 8, '#f0f4ea') }))
  sheet(s, 'glass', 44, 18, [p => p.r(15, 4, 11, 13, '#e2a12f').r(16, 5, 3, 10, '#ffcf6a').r(14, 1, 13, 4, '#fff6e0').r(26, 7, 4, 2, '#d8e4e8').r(29, 7, 2, 7, '#d8e4e8').r(26, 12, 4, 2, '#d8e4e8')])
  sheet(s, 'plate', 34, 12, [0, 1].map(k => (p: Pen) => p.r(1, 1, 32, 7, k ? '#ffb36b' : '#8fd6c4').r(1, 1, 32, 2, k ? '#ffe2a0' : '#e4fff4').r(1, 7, 32, 2, k ? '#a8443f' : '#2f6a66').r(16, 3, 2, 4, k ? '#a8443f' : '#2f6a66')))
  sheet(s, 'keg', 40, 26, [0, 1].map(k => (p: Pen) => p.r(2, 1 + k * 3, 36, 3, '#e9dfc7').r(4, 4 + k * 3, 32, 20 - k * 3, '#8a2420').r(4, 9, 32, 2, '#c9ccd0').r(4, 18, 32, 2, '#c9ccd0').r(6, 4 + k * 3, 3, 20 - k * 3, '#b83a30')))
  sheet(s, 'irongate', 16, 16, [0, 1, 2, 3].map(i => (p: Pen) => { const c = i < 2 ? ['#a9b8b4', '#5f6f6c'] : ['#e0a04a', '#7a4a20']; if (i % 2) for (let y = 0; y < 16; y += 5) p.r(4, y, 1, 2, c[0]).r(11, y, 1, 2, c[0]); else p.r(1, 0, 3, 16, c[0]).r(6, 0, 3, 16, c[0]).r(11, 0, 3, 16, c[0]).r(3, 0, 1, 16, c[1]).r(8, 0, 1, 16, c[1]).r(13, 0, 1, 16, c[1]).r(0, 6, 16, 3, c[1]) }), false)
  sheet(s, 'tone', 16, 18, [0, 1].map(k => (p: Pen) => p.r(4, 11, 6, 5, k ? '#ffb36b' : '#bfe8b0').r(9, 2, 2, 12, k ? '#ffb36b' : '#bfe8b0').r(10, 2, 4, 3, k ? '#ffb36b' : '#bfe8b0')))
  sheet(s, 'bigtuner', 88, 72, [0, 1].map(k => (p: Pen) => {
    p.r(6, 6, 76, 56, '#33414c').r(6, 6, 76, 5, '#5d6f7c').r(6, 57, 76, 5, '#1c252d').r(12, 14, 64, 30, k ? '#f0b8a0' : '#cfeec0')
    for (let i = 0; i < 9; i++) p.r(16 + i * 7, 16 + Math.abs(i - 4), 1, i % 4 ? 3 : 6, INK); p.r(43, 38, 3, 4, INK)
    p.r(22, 25, 10, 4, INK).r(57, 25, 10, 4, INK).r(26, 26, 3, 6, '#c23030').r(60, 26, 3, 6, '#c23030').line(20, 20, 32, 24, INK, 2).line(68, 20, 57, 24, INK, 2)
    p.r(16, 48, 8, 6, k ? '#ff6a4a' : '#6a2a24').r(40, 48, 8, 6, k ? '#2a4a2a' : '#7fe06a').r(64, 48, 8, 6, k ? '#ff6a4a' : '#6a2a24').r(28, 62, 8, 9, '#23202c').r(52, 62, 8, 9, '#23202c')
  }))
  // Faceless again, glass up.
  sheet(s, 'toaster', 40, 42, [0, 1].map(b => (p: Pen) => {
    p.r(13, 30, 5, 10, '#2a2f45').r(21, 30, 5, 10, '#2a2f45').r(12, 38, 7, 3, '#101218').r(21, 38, 7, 3, '#101218').r(11, 14 + b, 16, 20 - b, '#2f6a5c').r(11, 14 + b, 4, 20 - b, '#214c42').r(12, 3 + b, 14, 12, '#214c42').r(16, 7 + b, 9, 7, '#0e1411').r(18, 9 + b, 1, 1, '#ffe2a0').r(22, 9 + b, 1, 1, '#ffe2a0')
    p.line(26, 18 + b, 32, 11, '#2f6a5c', 3).r(29, 2, 8, 9, '#e2a12f').r(29, 1, 8, 2, '#fff6e0').r(30, 3, 2, 7, '#ffcf6a')
  }))
  sheet(s, 'lantern', 44, 18, [p => { p.r(14, 3, 16, 12, '#d5a84a').r(17, 5, 10, 8, '#fff6d0').r(12, 2, 20, 2, '#8a5a28').r(12, 14, 20, 2, '#8a5a28').r(20, 0, 4, 2, '#8a5a28').r(2, 8, 7, 1, '#ffe9a8').r(35, 8, 7, 1, '#ffe9a8') }])
  sheet(s, 'lift', 50, 22, [false, true].map(on => (p: Pen) => { p.r(1, 3, 48, 6, '#d5a84a').r(1, 3, 48, 2, '#ffe09a').r(4, 9, 42, 9, '#4a2e3a').r(21, 11, 8, 5, on ? '#7fd6c4' : '#a3203a').r(6, 11, 4, 5, '#6a4656').r(40, 11, 4, 5, '#6a4656') }))
  sheet(s, 'bird', 50, 22, [false, true].map(on => (p: Pen) => {
    p.r(10, 5, 30, 9, '#1c1c28').r(12, 3, 26, 3, '#2e2e42').r(37, 2, 9, 8, '#1c1c28').r(45, 5, 4, 2, '#e6a23c').r(42, 4, 2, 2, on ? '#ffe2a0' : '#5a5a70').r(2, 7, 9, 4, '#1c1c28').r(1, 9, 5, 3, '#1c1c28')
    if (on) p.line(18, 12, 10, 20, '#2e2e42', 3).line(30, 12, 38, 20, '#2e2e42', 3); else p.r(15, 9, 18, 4, '#2e2e42')
  }))
  // Two-world pieces: 0 grey solid, 1 grey ghost, 2 dream solid, 3 dream ghost
  const ghost = (c: string) => (p: Pen) => { for (let i = 0; i < 16; i += 4) p.r(i, 1, 2, 1, c).r(i, 9, 2, 1, c) }
  sheet(s, 'plank', 16, 12, [p => p.r(0, 0, 16, 10, '#7d8890').r(0, 0, 16, 2, '#c3ccd1').r(0, 9, 16, 2, '#4a545c').r(15, 2, 1, 7, '#5c6770'), ghost('#aab4ba'), p => p.r(0, 0, 16, 10, '#d8674a').r(0, 0, 16, 2, '#ffd98a').r(0, 9, 16, 2, '#8a2f4a').r(15, 2, 1, 7, '#a8443f').r(6, 4, 4, 3, '#ffb36b'), ghost('#ffb36b')], false)
  const wallGhost = (c: string) => (p: Pen) => { for (let i = 0; i < 16; i += 4) p.r(1, i, 1, 2, c).r(14, i + 2, 1, 2, c) }
  sheet(s, 'pwall', 16, 16, [p => { p.r(0, 0, 16, 16, '#77828a').r(0, 0, 16, 1, '#b5bfc5').r(0, 15, 16, 1, '#434d55').r(2, 3, 2, 2, '#434d55').r(12, 3, 2, 2, '#434d55') }, wallGhost('#aab4ba'), p => { p.r(0, 0, 16, 16, '#a3203a'); for (let i = 0; i < 16; i += 5) p.r(i, 0, 2, 16, '#d8475a').r(i + 3, 0, 1, 16, '#6a1428') }, wallGhost('#ff8b7a')], false)
  sheet(s, 'pan', 50, 12, [p => p.r(1, 2, 48, 3, '#ffe09a').r(4, 5, 42, 3, '#d5a84a').r(10, 8, 30, 2, '#8a6a28')])
  sheet(s, 'page', 16, 18, [p => p.r(1, 1, 14, 16, '#f4ecd6').r(3, 4, 10, 1, '#6a5a50').r(3, 7, 8, 1, '#6a5a50').r(3, 10, 10, 1, '#6a5a50').r(3, 13, 5, 1, '#a3203a')])
  sheet(s, 'prompter', 84, 100, [0, 1].map(joy => (p: Pen) => {
    for (let y = 0; y < 62; y++) { const w = 34 + y * .7; p.r(42 - w / 2, 36 + y, w, 1, joy ? '#8a2f6a' : '#4a5260'); for (let k = 0; k < 6; k++) p.r(42 - w / 2 + k * w / 6, 36 + y, 2, 1, joy ? '#c24a8a' : '#6d7785') }
    for (let k = 0; k < 9; k++) p.r(5 + k * 9, 94 + (k % 2) * 3, 5, 3, joy ? '#ffd98a' : '#8f99a5')
    p.disc(42, 26, 21, joy ? '#ffe9b8' : '#dfe4e8').r(24, 30, 36, 8, joy ? '#ffe9b8' : '#dfe4e8')
    if (joy) p.line(29, 22, 33, 18, INK, 3).line(33, 18, 37, 22, INK, 3).line(47, 22, 51, 18, INK, 3).line(51, 18, 55, 22, INK, 3).r(31, 31, 23, 3, INK).r(33, 34, 19, 3, INK).r(36, 37, 13, 2, INK).r(28, 28, 4, 2, '#e2653a').r(53, 28, 4, 2, '#e2653a')
    else p.line(29, 18, 37, 23, INK, 3).line(55, 18, 47, 23, INK, 3).r(31, 40, 4, 4, INK).r(34, 37, 17, 3, INK).r(50, 40, 4, 4, INK).r(31, 27, 2, 9, '#6a9ac8').r(52, 27, 2, 9, '#6a9ac8')
    p.r(2, 52, 14, 20, '#f4ecd6').r(4, 56, 10, 1, '#6a5a50').r(4, 60, 8, 1, '#6a5a50').r(4, 64, 10, 1, '#6a5a50').line(16, 62, 26, 56, joy ? '#8a2f6a' : '#4a5260', 5)
  }))
  // Also faceless on purpose.
  sheet(s, 'patron', 40, 42, [0, 1].map(b => (p: Pen) => {
    p.r(14, 30, 5, 10, '#23262e').r(21, 30, 5, 10, '#23262e').r(13, 38, 7, 3, '#101218').r(21, 38, 7, 3, '#101218')
    p.r(12, 14 + b, 16, 20 - b, '#7d8792').r(12, 14 + b, 4, 20 - b, '#626c77').r(12, 13 + b, 16, 3, '#a3203a').r(23, 15 + b, 3, 9, '#a3203a').r(14, 4 + b, 12, 10, '#23262e').r(18, 7 + b, 8, 6, '#0e1116').r(20, 9 + b, 1, 1, '#ffe2a0').r(23, 9 + b, 1, 1, '#ffe2a0')
    p.r(27, 19 + b, 6, 3, '#7d8792').r(32, 16 + b, 6, 9, '#d5a84a').r(33, 18 + b, 4, 5, '#fff6d0')
  }))
  const wd = new Pen(64, 64); for (let i = 0; i < 26; i++) { const x = hash(i, 111) * 62, y = hash(i, 112) * 64, h = 8 + hash(i, 113) * 18; wd.r(x, y, 1, h, '#e8f4ff').r(x, y - 64, 1, h, '#e8f4ff') } s.textures.addCanvas('wind', wd.cv)
  const sc = new Pen(40, 24); sc.line(4, 0, 35, 23, '#8a94a0', 2).line(35, 0, 4, 23, '#6a747f', 2).r(18, 10, 4, 4, '#d5a84a'); s.textures.addCanvas('scissor', sc.cv)
  const heart = (c: string, l: string) => (p: Pen) => p.r(2, 2, 3, 2, c).r(6, 2, 3, 2, c).r(1, 3, 9, 3, c).r(2, 6, 7, 1, c).r(3, 7, 5, 1, c).r(4, 8, 3, 1, c).r(5, 9, 1, 1, c).r(2, 3, 2, 1, l)
  sheet(s, 'heart', 11, 11, [heart('#e04a4a', '#ffb3a6'), heart('#2b3f4e', '#3a5263')])
  sheet(s, 'flag', 18, 34, [false, true].map(on => (p: Pen) => { p.r(3, 2, 2, 31, '#8a6a48').r(5, 3, 11, 8, on ? '#e2653a' : '#5a6b75').r(5, 3, 11, 2, on ? '#ffa569' : '#7c8d96'); if (on) p.disc(10, 7, 1, '#fff') }))
  sheet(s, 'sign', 20, 20, [p => p.r(9, 9, 3, 11, '#6b4a30').r(1, 2, 18, 9, '#9a7048').r(1, 2, 18, 1, '#c79a68').r(4, 5, 12, 1, '#4a3020').r(4, 8, 8, 1, '#4a3020')])
  sheet(s, 'bass', 44, 18, [p => { p.line(12, 9, 38, 5, '#6b3d1f', 3); p.r(3, 5, 13, 10, '#2f8f86').r(5, 3, 5, 3, '#2f8f86').r(5, 14, 5, 2, '#2f8f86').r(5, 6, 6, 3, '#7fd6c4').line(9, 10, 38, 6, '#f2ead0').r(37, 3, 5, 6, '#e8d9a8') }])
  sheet(s, 'wave', 20, 20, [0, 1].map(i => (p: Pen) => { for (let k = 0; k < 4; k++) p.r(2 + k * 4, 18 - (k + 1) * 4 + i, 4, (k + 1) * 4, k % 2 ? '#ffd98a' : '#f0a53a') }))
  sheet(s, 'boss', 80, 108, [false, true].map(open => (p: Pen) => {
    for (let y = 0; y < 92; y++) { const w = 30 + Math.floor(y * .46); p.r(40 - w / 2, 4 + y, w, 1, y % 16 > 13 ? '#4a2a20' : '#7a4329'); p.r(40 - w / 2, 4 + y, 4, 1, '#a5643b'); p.r(40 + w / 2 - 6, 4 + y, 6, 1, '#55301f') }
    p.r(24, 2, 32, 5, '#d5a84a').r(3, 94, 74, 10, '#d5a84a').r(3, 94, 74, 3, '#ffe09a').r(8, 104, 14, 3, '#3b2a20').r(58, 104, 14, 3, '#3b2a20')
    p.r(30, 14, 20, 60, '#ece2c6'); for (let y = 18; y < 72; y += 5) p.r(y % 2 ? 32 : 36, y, 8, 1, '#8b7a5a')
    if (open) { p.r(20, 74, 40, 18, '#1a0f18').disc(40, 83, 7, '#e2653a').disc(40, 83, 4, '#ffd98a'); p.r(26, 30, 9, 2, INK).r(46, 30, 9, 2, INK) }
    else { p.r(20, 76, 40, 14, '#5d7488').r(20, 76, 40, 2, '#9db4c2'); for (let x = 24; x < 60; x += 6) p.r(x, 76, 1, 14, '#384a5b'); p.r(25, 28, 10, 8, '#ffe9a8').r(46, 28, 10, 8, '#ffe9a8').r(29, 30, 4, 5, '#c43d3d').r(48, 30, 4, 5, '#c43d3d').line(24, 24, 35, 28, INK, 2).line(56, 24, 46, 28, INK, 2) }
  }))
  sheet(s, 'arm', 12, 78, [p => p.r(5, 1, 2, 76, '#f6f1df').r(1, 16, 10, 12, '#d5a84a').r(1, 16, 10, 2, '#ffe09a')])
  // The rescued bassist: hooded and faceless on purpose, not a likeness.
  sheet(s, 'bassist', 40, 42, [0, 1].map(b => (p: Pen) => {
    p.r(13, 30, 5, 10, '#2a3947').r(20, 30, 5, 10, '#2a3947').r(12, 38, 7, 3, '#171d26').r(20, 38, 7, 3, '#171d26')
    p.r(11, 14 + b, 16, 19 - b, '#2f6f78').r(11, 14 + b, 4, 19 - b, '#235560').r(12, 4 + b, 13, 12, '#2f6f78').r(12, 4 + b, 4, 12, '#235560').r(17, 7 + b, 8, 8, '#101a22').r(19, 10 + b, 1, 1, '#d9fff2').r(22, 10 + b, 1, 1, '#d9fff2')
    p.line(12, 28 + b, 36, 14 + b, '#6b3d1f', 3); p.r(8, 23 + b, 12, 9, '#a83a3a').r(10, 25 + b, 5, 3, '#e88b7a').r(34, 11 + b, 4, 5, '#e8d9a8').r(16, 25 + b, 4, 3, '#eab68c')
  }))
  sheet(s, 'mirror', 32, 32, [false, true].map(mad => (p: Pen) => {
    p.r(1, 1, 30, 30, '#b98a3c').r(1, 1, 30, 2, '#f0cf7a').r(1, 28, 30, 3, '#7a5522').r(5, 5, 22, 22, '#86aebb').r(5, 5, 22, 8, '#a9cdd6').line(7, 20, 18, 6, '#e4f6f8', 2).line(12, 24, 24, 9, '#c9e6ea')
    p.r(10, 13, 3, mad ? 4 : 2, INK).r(19, 13, 3, mad ? 4 : 2, INK).r(12, 21, 8, mad ? 3 : 1, INK)
  }))
  for (const k in posters) poster(s, k, posters[k])
  for (const k in props) sheet(s, 'prop-' + k, props[k].w, props[k].h, [props[k].draw])
  const dot = new Pen(4, 4); dot.r(0, 0, 4, 4, '#ffffff'); s.textures.addCanvas('dot', dot.cv)
  const rain = new Pen(3, 10); rain.line(2, 0, 0, 9, '#cfe6ee'); s.textures.addCanvas('rain', rain.cv)
  const col = new Pen(64, 64); col.r(0, 0, 64, 64, '#2f8c93')
  for (let i = 0; i < 90; i++) { const x = Math.floor(hash(i, 1) * 64), y = Math.floor(hash(i, 2) * 64), h = 5 + Math.floor(hash(i, 3) * 14), c = hash(i, 4) > .6 ? '#c9f3ea' : hash(i, 4) > .3 ? '#59b8b4' : '#22707b'; col.r(x, y, 1, h, c).r(x, y - 64, 1, h, c) }
  s.textures.addCanvas('water', col.cv)
}

export const mix = (a: number[], b: number[], t: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join()})`

export function makeBackdrops(s: Phaser.Scene) {
  const W = 480, H = 270, sky = new Pen(W, H)
  const stops = [[28, 45, 72], [58, 86, 110], [126, 132, 134], [226, 160, 104], [246, 205, 146]]
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x += 2) {
    const v = Math.min(3.99, y / 205 * 4) + ((x / 2 + y) % 2 ? .1 : -.1), q = Math.max(0, Math.min(3.99, Math.round(v * 5) / 5)), i = Math.floor(q)
    sky.r(x, y, 2, 1, mix(stops[i], stops[i + 1], q - i))
  }
  sky.disc(330, 168, 24, '#ffe6b0'); for (let y = 172; y < 194; y += 5) sky.r(300, y, 62, 1 + (y - 172) / 8, '#f0b77c')
  s.textures.addCanvas('sky', sky.cv)
  const cl = new Pen(512, 128)
  for (let i = 0; i < 9; i++) {
    const cx = hash(i, 11) * 512, cy = 24 + hash(i, 12) * 72, n = 5 + hash(i, 13) * 5
    for (let k = 0; k < n; k++) { const x = cx + k * 11, r = 5 + Math.floor(Math.sin(k / n * 3.1) * 9); for (const o of [0, -512]) cl.disc(Math.round(x + o), Math.round(cy), r, '#4f6679') }
    for (let k = 0; k < n; k++) { const x = cx + k * 11 - 2, r = 3 + Math.floor(Math.sin(k / n * 3.1) * 8); for (const o of [0, -512]) cl.disc(Math.round(x + o), Math.round(cy - 3), r, '#8296a0') }
  }
  s.textures.addCanvas('clouds', cl.cv)
  const cliffs = (key: string, seed: number, tones: string[], amp: number, base: number, step: number) => {
    const p = new Pen(512, 256)
    for (let x = 0; x < 512; x += step) {
      const a = x / 512 * Math.PI * 2, h = base + amp * (Math.sin(a * 2 + seed) * .5 + Math.sin(a * 5 + seed * 2) * .3) + hash(x, seed) * 12
      const gone = Math.sin(a * 3 + seed * 3) < -.35; if (gone) continue
      p.r(x, 256 - h, step, h, tones[Math.floor(hash(x, seed + 1) * 2)]).r(x, 256 - h, 1, h, tones[2]).r(x, 256 - h, step, 3, tones[3])
      for (let k = 0; k < 4; k++) p.r(x, 256 - h + 10 + hash(x, k + 9) * h, step, 1, tones[2])
    }
    s.textures.addCanvas(key, p.cv)
  }
  cliffs('far', 3, ['#6d8290', '#677c8b', '#5f7482', '#8d9b97'], 60, 92, 8)
  cliffs('mid', 8, ['#3f5866', '#3a5260', '#2f4552', '#5c7a68'], 66, 78, 12)
  // Theatre stage: night over a city, then roofs and domes.
  const ks = new Pen(W, H), kst = [[16, 18, 44], [34, 30, 74], [78, 52, 104], [150, 84, 110], [214, 134, 108]]
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x += 2) { const v = Math.min(3.99, y / 230 * 4) + ((x / 2 + y) % 2 ? .1 : -.1), q = Math.max(0, Math.min(3.99, Math.round(v * 5) / 5)), i = Math.floor(q); ks.r(x, y, 2, 1, mix(kst[i], kst[i + 1], q - i)) }
  for (let i = 0; i < 70; i++) ks.r(hash(i, 121) * 480, hash(i, 122) * 120, 1, 1, i % 4 ? '#8a86b8' : '#fff6d0')
  ks.disc(110, 52, 17, '#fff0cc').disc(104, 47, 3, '#e6d2a6').disc(115, 58, 4, '#e6d2a6'); s.textures.addCanvas('k-sky', ks.cv)
  const city = (key: string, seed: number, base: number, amp: number, c: string, hi: string, lit: string) => {
    const p = new Pen(512, 256)
    for (let x = 0, i = 0; x < 512; i++) { const w = Math.min(512 - x, 22 + Math.floor(hash(i, seed) * 26)), h = base + hash(i, seed + 1) * amp; p.r(x, 256 - h, w, h, c).r(x, 256 - h, w, 2, hi)
      if (hash(i, seed + 2) > .66) p.disc(Math.round(x + w / 2), Math.round(256 - h), Math.floor(w / 3), c).r(x + w / 2, 256 - h - w / 3 - 7, 1, 8, hi)
      for (let a = 4; a < w - 4; a += 6) for (let y = 9; y < h - 6; y += 10) if (hash(x + a, y + seed) > .62) p.r(x + a, 256 - h + y, 2, 4, lit); x += w }
    s.textures.addCanvas(key, p.cv)
  }
  city('k-far', 131, 96, 60, '#3a3060', '#5a4a86', '#a87a88'); city('k-mid', 141, 64, 54, '#241c3e', '#43345e', '#ffc878')
  const pit = new Pen(512, 64); for (let y = 0; y < 64; y++) pit.r(0, y, 512, 1, mix([70, 44, 96], [14, 10, 26], y / 40 > 1 ? 1 : y / 40))
  for (let i = 0; i < 60; i++) pit.r(hash(i, 151) * 470, hash(i, 152) * 26, 14 + hash(i, 153) * 28, 1, '#8a64a8'); s.textures.addCanvas('k-pit', pit.cv)
  // Lettas: a night drawn on graph paper.
  const night = (key: string, st: number[][], moon: [number, number, number]) => {
    const p = new Pen(W, H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x += 2) { const v = Math.min(st.length - 1.01, y / 240 * (st.length - 1)) + ((x / 2 + y) % 2 ? .08 : -.08), q = Math.max(0, Math.min(st.length - 1.01, Math.round(v * 5) / 5)), i = Math.floor(q); p.r(x, y, 2, 1, mix(st[i], st[i + 1], q - i)) }
    p.disc(...moon, '#f4f0d8').disc(moon[0] - 5, moon[1] - 4, Math.round(moon[2] / 6), '#dcd6b4').disc(moon[0] + 6, moon[1] + 5, Math.round(moon[2] / 4), '#dcd6b4')
    p.g.globalAlpha = .1; for (let x = 0; x < W; x += 24) p.r(x, 0, 1, H, '#d8fff0'); for (let y = 6; y < H; y += 24) p.r(0, y, W, 1, '#d8fff0'); p.g.globalAlpha = 1; s.textures.addCanvas(key, p.cv)
  }
  night('l-sky', [[8, 22, 30], [14, 44, 52], [32, 84, 84], [96, 142, 120]], [372, 60, 13]); night('sky-moon', [[10, 14, 34], [22, 34, 66], [60, 82, 116], [136, 150, 158]], [270, 92, 44])
  const pines = (key: string, seed: number, base: number, amp: number, c: string, hi: string) => { const p = new Pen(512, 256); p.r(0, 256 - base * .55, 512, base, c); for (let i = 0; i < 46; i++) { const x = hash(i, seed) * 500 + 6, h = base + hash(i, seed + 1) * amp; for (let y = 0; y < h; y++) { const w = 1 + (y % 13) * .75 + y * .13; p.r(x - w / 2, 256 - h + y, w, 1, y % 13 < 2 ? hi : c) } } s.textures.addCanvas(key, p.cv) }
  pines('l-far', 161, 92, 58, '#1c4a4c', '#2f6664'); pines('l-mid', 171, 58, 56, '#0f2c32', '#1f484a')
  // Marinis: a pale morning inside the machine.
  const ms = new Pen(W, H), mst = [[126, 164, 190], [168, 198, 214], [208, 225, 232], [238, 240, 234]]
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x += 2) { const v = Math.min(2.99, y / 210 * 3) + ((x / 2 + y) % 2 ? .08 : -.08), q = Math.max(0, Math.min(2.99, Math.round(v * 6) / 6)), i = Math.floor(q); ms.r(x, y, 2, 1, mix(mst[i], mst[i + 1], q - i)) }
  const bit = (p: Pen, x: number, y: number, one: boolean, c: string) => one ? p.r(x + 1, y, 1, 5, c) : p.r(x, y, 3, 1, c).r(x, y + 4, 3, 1, c).r(x, y, 1, 5, c).r(x + 2, y, 1, 5, c)
  ms.g.globalAlpha = .35; for (let c = 0; c < 26; c++) for (let r = 0; r < 9; r++) if (hash(c, r + 210) > .45) bit(ms, 8 + c * 19, 6 + r * 13 + hash(c, 209) * 14, hash(c, r + 230) > .5, '#5f8aa4'); ms.g.globalAlpha = 1; s.textures.addCanvas('m-sky', ms.cv)
  const chips = (key: string, seed: number, base: number, amp: number, c: string, hi: string, led: string) => { const p = new Pen(512, 256); for (let x = 0, i = 0; x < 512; i++) { const w = Math.min(512 - x, 26 + Math.floor(hash(i, seed) * 34)), h = base + hash(i, seed + 1) * amp; p.r(x + 2, 256 - h, w - 4, h, c).r(x + 2, 256 - h, w - 4, 2, hi); for (let k = 6; k < w - 6; k += 5) p.r(x + k, 256 - h - 4, 2, 4, hi); for (let y = 10; y < h - 4; y += 8) { p.r(x + 6, 256 - h + y, Math.max(2, w - 18), 1, hi); if (hash(x, y + seed) > .5) p.r(x + w - 9, 256 - h + y, 2, 2, led) } x += w } s.textures.addCanvas(key, p.cv) }
  chips('m-far', 241, 92, 60, '#a4c0d0', '#bdd4e0', '#eef6f8'); chips('m-mid', 251, 60, 52, '#6488a0', '#7ea2b8', '#ffd98a')
  const bits = new Pen(512, 64); for (let y = 0; y < 64; y++) bits.r(0, y, 512, 1, mix([44, 84, 112], [12, 24, 40], Math.min(1, y / 40))); for (let c = 0; c < 85; c++) for (let r = 0; r < 6; r++) if (hash(c, r + 260) > .4) bit(bits, 1 + c * 6, 3 + r * 8, hash(c, r + 270) > .5, r < 2 ? '#8fd8ec' : '#3f7a98'); s.textures.addCanvas('m-bits', bits.cv)
  // Kourelis: Athens after dark, with the hill and its chapel, and heads and hands where other stages have a sea.
  const rs = new Pen(W, H), rst = [[10, 8, 26], [34, 20, 58], [92, 40, 82], [196, 98, 84]]
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x += 2) { const v = Math.min(2.99, y / 230 * 3) + ((x / 2 + y) % 2 ? .08 : -.08), q = Math.max(0, Math.min(2.99, Math.round(v * 6) / 6)), i = Math.floor(q); rs.r(x, y, 2, 1, mix(rst[i], rst[i + 1], q - i)) } for (let i = 0; i < 70; i++) rs.r(hash(i, 701) * W, hash(i, 702) * 130, 1, 1, i % 4 ? '#8a80b0' : '#fff'); rs.disc(388, 48, 13, '#f4e8c8').disc(383, 45, 11, '#1c1238'); s.textures.addCanvas('r-sky', rs.cv)
  const kf = new Pen(512, 256); for (let x = 0; x < 512; x++) { const h = 62 + 96 * Math.exp(-(((x - 250) / 62) ** 2)) + Math.sin(x * .3) * 2; kf.r(x, 256 - h, 1, h, '#33234e') } kf.r(238, 90, 22, 12, '#f0e4d0').disc(249, 90, 6, '#f0e4d0').r(248, 78, 2, 7, '#f0e4d0').r(247, 80, 4, 1, '#f0e4d0').r(264, 86, 5, 16, '#d8c8b0'); for (let i = 0; i < 90; i++) kf.r(hash(i, 711) * 512, 196 + hash(i, 712) * 56, 2, 1, i % 3 ? '#e2a060' : '#ffe2a0'); s.textures.addCanvas('r-far', kf.cv)
  const km = new Pen(512, 256); for (let i = 0; i < 15; i++) { const x = i * 34 + hash(i, 721) * 5, h = 58 + hash(i, 722) * 62, w = 32; km.r(x, 256 - h, w, h, '#1c1430').r(x, 256 - h, w, 2, '#3a2c58').r(x + 6, 246 - h, 1, 10, '#1c1430').r(x + 3, 247 - h, 7, 1, '#1c1430'); for (let y = 0; y < h - 12; y += 10) { km.r(x + 2, 264 - h + y + 5, w - 4, 1, '#3a2c58'); for (let k = 0; k < 4; k++) if (hash(i * 7 + k, y + 723) > .62) km.r(x + 4 + k * 7, 262 - h + y, 4, 4, hash(k, y + i) > .5 ? '#e8b060' : '#8a6ad0') } } s.textures.addCanvas('r-mid', km.cv)
  const kb = new Pen(480, 128); for (const [x, d, c] of [[60, 1, '#ffe9a8'], [210, -1, '#c88aff'], [370, 1, '#8ad8ff']] as const) for (let i = 0; i < 128; i++) { kb.g.globalAlpha = .13 * (i / 128); const w = 4 + (128 - i) * .28; kb.r(x + d * (128 - i) * .5 - w / 2, i, w, 1, c) } kb.g.globalAlpha = 1; s.textures.addCanvas('r-beams', kb.cv)
  const kc = new Pen(512, 64); kc.r(0, 22, 512, 42, '#120c1e'); for (let r = 0; r < 3; r++) for (let i = 0; i < 40; i++) { const x = i * 12.8 + r * 5, y = 16 + r * 13 + hash(i, r + 731) * 5, c = ['#4a3a66', '#33284a', '#221a34'][r]; if (hash(i, r + 741) > .5) kc.r(x + 7, y - 13, 3, 15, c).r(x + 6, y - 15, 1, 3, c).r(x + 10, y - 15, 1, 3, c); kc.disc(x + 3, y, 5, c).r(x - 3, y + 4, 13, 14, c) } s.textures.addCanvas('crowd', kc.cv)
  // Tatsi: the last light before a storm.
  const ts = new Pen(W, H), tst = [[14, 22, 34], [30, 46, 60], [74, 96, 104], [168, 176, 160]]
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x += 2) { const v = Math.min(2.99, y / 215 * 3) + ((x / 2 + y) % 2 ? .08 : -.08), q = Math.max(0, Math.min(2.99, Math.round(v * 6) / 6)), i = Math.floor(q); ts.r(x, y, 2, 1, mix(tst[i], tst[i + 1], q - i)) } s.textures.addCanvas('t-sky', ts.cv)
  const stacks = (key: string, seed: number, base: number, amp: number, c: string, hi: string, lamp: boolean) => { const p = new Pen(512, 256); p.r(0, 226, 512, 30, c); for (let i = 0; i < 7; i++) { const x = i * 73 + hash(i, seed) * 26, w = 24 + hash(i, seed + 1) * 34, h = base + hash(i, seed + 2) * amp; for (let y = 0; y < h; y++) { const k = w * (.55 + .45 * y / h) + Math.sin(y * .5 + i) * 2; p.r(x + (w - k) / 2, 256 - h + y, k, 1, c); if (y % 3) p.r(x + (w - k) / 2, 256 - h + y, 2, 1, hi) } } if (lamp) { p.r(300, 104, 9, 130, c).r(298, 98, 13, 7, '#ffe9a8').r(299, 94, 11, 4, c); for (let i = 0; i < 90; i++) { p.g.globalAlpha = .22 * (1 - i / 90); p.r(298 - i * 2, 101 - i * .16, 2, 3 + i * .3, '#ffe9a8') } p.g.globalAlpha = 1 } s.textures.addCanvas(key, p.cv) }
  stacks('t-far', 571, 60, 50, '#41565f', '#5c727a', true); stacks('t-mid', 581, 46, 44, '#1e2d38', '#30444f', false)
  const tc = new Pen(480, 128); tc.g.globalAlpha = .75; for (let i = 0; i < 26; i++) tc.disc(20 + i * 17.5, 20 + hash(i, 591) * 34, 12 + Math.floor(hash(i, 592) * 14), i % 2 ? '#1c2a36' : '#263846'); s.textures.addCanvas('t-clouds', tc.cv)
  // Antoniadis: a night shift under orange smog.
  const fs = new Pen(W, H), fst = [[24, 18, 34], [62, 32, 50], [138, 58, 50], [226, 126, 62]]
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x += 2) { const v = Math.min(2.99, y / 215 * 3) + ((x / 2 + y) % 2 ? .08 : -.08), q = Math.max(0, Math.min(2.99, Math.round(v * 6) / 6)), i = Math.floor(q); fs.r(x, y, 2, 1, mix(fst[i], fst[i + 1], q - i)) } s.textures.addCanvas('f-sky', fs.cv)
  const works = (key: string, seed: number, base: number, amp: number, c: string, hi: string, lit: string) => { const p = new Pen(512, 256); for (let x = 0, i = 0; x < 512; i++) { const w = Math.min(512 - x, 34 + Math.floor(hash(i, seed) * 40)), h = base + hash(i, seed + 1) * amp, y = 256 - h; p.r(x, y, w, h, c).r(x, y, w, 2, hi); if (i % 3 === 0 && w > 26) { p.r(x + 8, y - 54, 9, 54, c).r(x + 8, y - 54, 2, 54, hi).r(x + 6, y - 56, 13, 4, hi) } else if (i % 3 === 1) for (let k = 0; k < w - 10; k += 12) for (let j = 0; j < 10; j++) p.r(x + k + j, y - j * .8, 1, j * .8, c); for (let r = 10; r < h - 6; r += 13) for (let k = 5; k < w - 6; k += 9) if (hash(x + k, r + seed) > .55) p.r(x + k, y + r, 5, 6, lit); x += w } s.textures.addCanvas(key, p.cv) }
  works('f-far', 421, 96, 44, '#6a3440', '#8a4a4a', '#c8784a'); works('f-mid', 431, 58, 40, '#33202e', '#54343e', '#ffb45a')
  const fse = new Pen(512, 64); for (let y = 0; y < 64; y++) fse.r(0, y, 512, 1, mix([255, 190, 80], [168, 40, 30], Math.min(1, y / 34))); for (let i = 0; i < 70; i++) fse.r(hash(i, 441) * 500, 3 + hash(i, 442) * 56, 6 + hash(i, 443) * 16, 1, i % 3 ? '#ffe2a0' : '#d8502a'); s.textures.addCanvas('f-sea', fse.cv)
  const fc = new Pen(480, 128); fc.g.globalAlpha = .55; for (const [x, y, r] of [[50, 60, 12], [68, 50, 17], [92, 44, 20], [118, 48, 14], [240, 88, 10], [258, 80, 15], [282, 76, 17], [380, 42, 13], [400, 34, 18], [426, 32, 15]]) fc.disc(x, y, r, '#5a3848'); s.textures.addCanvas('f-clouds', fc.cv)
  // Orfanoudakis: an old map painted in too many colours.
  const cs = new Pen(W, H), cst = [[112, 92, 168], [214, 132, 170], [250, 190, 150], [252, 232, 184]]
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x += 2) { const v = Math.min(2.99, y / 215 * 3) + ((x / 2 + y) % 2 ? .07 : -.07), q = Math.max(0, Math.min(2.99, Math.round(v * 6) / 6)), i = Math.floor(q); cs.r(x, y, 2, 1, mix(cst[i], cst[i + 1], q - i)) }
  cs.g.globalAlpha = .3; for (let x = 24; x < W; x += 48) cs.r(x, 0, 1, H, '#fff4d0'); for (let y = 24; y < H; y += 48) cs.r(0, y, W, 1, '#fff4d0')
  cs.g.globalAlpha = .75; for (let a = 0; a < 16; a++) { const l = a % 4 === 0 ? 40 : a % 2 ? 18 : 28, r = a * Math.PI / 8; cs.line(384, 72, 384 + Math.cos(r) * l, 72 + Math.sin(r) * l, a % 4 ? '#ffe2a0' : '#fff4d0', a % 4 ? 1 : 2) } cs.disc(384, 72, 6, '#e2653a').disc(384, 72, 2, '#fff4d0'); cs.g.globalAlpha = 1; s.textures.addCanvas('c-sky', cs.cv)
  const hills = (key: string, base: number, amp: number, cols: string[], line: string, extra: (p: Pen, x: number, y: number, i: number) => void) => { const p = new Pen(512, 256), top = (x: number) => 256 - base - amp * (Math.sin(x / 512 * Math.PI * 6) * .6 + Math.sin(x / 512 * Math.PI * 10 + 1) * .4); for (let x = 0; x < 512; x++) { const y = Math.round(top(x)); p.r(x, y, 1, 256 - y, cols[Math.floor(x / 512 * cols.length)]).r(x, y, 1, 2, line); for (let k = y + 9; k < 256; k += 12) if ((x + k) % 9 < 5) p.r(x, k + Math.sin(x / 14) * 2, 1, 1, line) } for (let i = 0; i < 9; i++) { const x = 24 + i * 56; extra(p, x, Math.round(top(x)), i) } s.textures.addCanvas(key, p.cv) }
  hills('c-far', 104, 26, ['#c890b8', '#d8a0a8', '#b898c8', '#d0a0b8'], '#a878a8', (p, x, y, i) => { if (i % 3 === 0) { p.r(x - 14, y - 26, 28, 30, '#b080b0').r(x - 14, y - 30, 6, 6, '#b080b0').r(x - 3, y - 30, 6, 6, '#b080b0').r(x + 8, y - 30, 6, 6, '#b080b0').r(x - 3, y - 52, 6, 24, '#b080b0'); for (let k = 0; k < 8; k++) p.r(x - 7 + k * .9, y - 52 - k * 2, 14 - k * 1.8, 2, '#e2857a'); p.r(x - 1, y - 14, 4, 8, '#ffe2a0') } })
  hills('c-mid', 62, 18, ['#5aa48a', '#7ab070', '#e0a85a', '#58a0a0'], '#3f7a78', (p, x, y, i) => { const c = ['#e2857a', '#4a9a8a', '#e8b85a', '#a06ab0', '#6ab07a'][i % 5]; p.r(x - 2, y - 16, 4, 20, '#7a5040').disc(x, y - 26, 13, c).disc(x - 4, y - 30, 6, mix([255, 240, 200], [200, 150, 150], .5)) })
  const cse = new Pen(512, 64); for (let y = 0; y < 64; y++) cse.r(0, y, 512, 1, mix([74, 150, 170], [40, 60, 120], Math.min(1, y / 44))); for (let r = 0; r < 6; r++) for (let c = 0; c < 22; c++) { const x = c * 24 + (r % 2) * 12, y = 5 + r * 10; cse.line(x, y + 3, x + 4, y, '#d8f0e8').line(x + 4, y, x + 8, y + 3, '#d8f0e8') } s.textures.addCanvas('c-sea', cse.cv)
  const cc = new Pen(480, 128); for (const [x, y, r] of [[60, 50, 13], [80, 42, 17], [102, 50, 13], [250, 84, 10], [266, 78, 14], [284, 85, 10], [396, 36, 11], [414, 28, 15], [434, 36, 11]]) cc.disc(x, y + 2, r, '#f0b8c8'); for (const [x, y, r] of [[60, 50, 12], [80, 41, 16], [102, 50, 12], [250, 83, 9], [266, 76, 13], [284, 84, 9], [396, 35, 10], [414, 26, 14], [434, 35, 10]]) cc.disc(x, y, r, '#fff0e4'); s.textures.addCanvas('c-clouds', cc.cv)
  const fog = new Pen(512, 64); for (let y = 0; y < 64; y++) fog.r(0, y, 512, 1, mix([78, 124, 118], [10, 26, 32], Math.min(1, y / 38))); for (let i = 0; i < 60; i++) fog.r(hash(i, 181) * 470, hash(i, 182) * 26, 18 + hash(i, 183) * 30, 1, '#a9d6c8'); s.textures.addCanvas('l-fog', fog.cv)
  const sea = new Pen(512, 64)
  for (let y = 0; y < 64; y++) sea.r(0, y, 512, 1, mix([92, 138, 146], [24, 52, 72], y / 64))
  for (let i = 0; i < 170; i++) { const y = Math.floor(hash(i, 21) ** 1.6 * 62), w = 4 + Math.floor(y / 5 + hash(i, 23) * 10), x = Math.floor(hash(i, 22) * (512 - w)); sea.r(x, y, w, 1, hash(i, 24) > .5 ? '#a8c9c4' : '#2c5a6c') }
  // Sky overlays, faded in over parts of a stage.
  const red = new Pen(480, 270); red.g.globalAlpha = .34; red.r(0, 0, 480, 270, '#a3203a'); red.g.globalAlpha = 1; red.disc(330, 168, 25, '#d8304a').disc(324, 162, 9, '#f0606a')
  s.textures.addCanvas('sky-crimson', red.cv)
  const au = new Pen(480, 270); au.g.globalAlpha = .5; au.r(0, 0, 480, 270, '#141a3a')
  for (let x = 0; x < 480; x += 3) { const top = 34 + Math.sin(x / 46) * 16 + Math.sin(x / 17) * 5, len = 52 + hash(x, 98) * 34; for (let i = 0; i < 8; i++) { au.g.globalAlpha = .5 * (1 - i / 8); au.r(x, top + i * len / 8, 3, len / 8 + 1, i < 3 ? '#8affc9' : i < 6 ? '#4fb8b0' : '#7a5ac0') } }
  s.textures.addCanvas('sky-aurora', au.cv)
  sea.r(0, 0, 512, 1, '#d8c79c'); s.textures.addCanvas('sea', sea.cv)
}

/** Pavement outside, black boards inside, brick behind the small room and drapes behind the big one. */
function venueChunk(p: Pen, d: StageData, ox: number, CW: number, H: number) {
  const [c0, c1] = d.cave.map(v => v * T), hall = (d.boss.x0 - 4) * T
  for (let x = Math.max(ox, c0); x < Math.min(ox + CW, c1); x += 8) for (let y = 5 * T; y < H; y += 8) { const o = (y % 16 ? 8 : 0); p.r(x - ox, y, 8, 8, mix([74, 38, 44], [40, 20, 32], hash(Math.floor((x + o) / 16), y / 8 + 751))).r(x - ox, y + 7, 8, 1, '#1a1020'); if ((x + o) % 16 === 0) p.r(x - ox, y, 1, 7, '#1a1020') }
  if (ox < c1 && ox + CW > c0) p.r(c0 - ox, 5 * T - 6, c1 - c0, 8, '#15101e')
  for (let x = Math.max(ox, hall); x < ox + CW; x += 4) { const v = .5 + .5 * Math.sin(x / 9); p.r(x - ox, 0, 4, H, mix([34, 14, 34], [66, 20, 44], v)) }
  if (ox < 20 * T) for (let y = 14 * T; y < 17 * T; y += 8) for (let x = ox; x < Math.min(ox + CW, 20 * T); x += 8) p.r(x - ox, y, 8, 8, mix([52, 40, 34], [32, 24, 26], hash(x / 8, y / 8 + 761)))
  for (const [sx, sy, sw, sh] of d.solids) for (let bx = sx * T; bx < (sx + sw) * T; bx += 8) {
    if (bx + 8 < ox || bx > ox + CW) continue
    const X = bx - ox, top = sy * T, h = sh * T, stage = sx * T >= c0 && (sx * T < c1 || sx * T >= hall - 32) || sw === 4, amp = sw === 4
    for (let y = 0; y < h; y += 8) {
      const dk = Math.min(.8, y / 150), n = hash(bx / 8, y / 8 + sy + 771)
      if (amp) { const r = Math.floor(y / 32), e = bx - sx * T; p.r(X, top + y, 8, 8, y % 32 < 8 ? '#c8a058' : e % 32 < 8 || e % 32 >= 24 ? '#2a2438' : '#3e3650'); if (y % 32 === 8 && e % 32 === 8) p.disc(X + 8, top + y + 10, 8, '#15101e').disc(X + 8, top + y + 10, 4, '#5a4e70'); if (y % 32 === 0) p.r(X, top + y, 8, 1, '#15101e').r(X + 3, top + y + 3, 2, 2, r % 2 ? '#c23a3a' : INK); continue }
      p.r(X, top + y, 8, 8, mix(stage ? [58 + n * 8, 46 + n * 8, 70 + n * 8] : [84 + n * 14, 78 + n * 14, 98 + n * 14], [20, 14, 28], dk)); if (y % 16 === 8) p.r(X, top + y, 8, 1, mix([44, 34, 54], [14, 10, 20], dk))
    }
    if (!amp) p.r(X, top, 8, stage ? 5 : 4, stage ? '#4a3a50' : '#b0a8b8').r(X, top, 8, 1, stage ? '#a89ab8' : '#e8e0ec'); if (!stage && bx % 32 === 0) p.r(X, top, 1, 4, '#6a6478')
    if (stage && !amp && bx % 48 === 0) p.r(X, top + 2, 5, 1, '#ffc03a')
  }
  for (const [sx, sy, sw] of d.slabs) { const X = sx * T - ox, y = sy * T, w = sw * T; p.r(X, y, w, 3, '#c8c0d4').r(X, y + 9, w, 2, '#8a8494'); for (let i = 0; i < w - 4; i += 8) p.line(X + i, y + 9, X + i + 4, y + 3, '#8a8494').line(X + i + 4, y + 3, X + i + 8, y + 9, '#8a8494') }
}

/** Wet rock under old decking; verses worn into the wall of the sea cave. */
function reefChunk(p: Pen, d: StageData, ox: number, CW: number, H: number) {
  const [c0, c1] = d.cave.map(v => v * T)
  for (let y = 12 * T; y < H; y += 8) for (let x = Math.max(ox, c0); x < Math.min(ox + CW, c1); x += 8) p.r(x - ox, y, 8, 8, mix([34, 54, 62], [16, 26, 34], hash(x / 8, y / 8 + 601)))
  for (let r = 0; r < 7; r++) for (let x = c0 + 14; x < c1 - 14; x += 6) if (hash(x, r + 611) > .3 && x >= ox && x < ox + CW) p.r(x - ox, 18 * T + r * 7, 2 + hash(x, r) * 4, 2, r % 3 ? '#5fa99b' : '#d5a84a')
  for (const [sx, sy, sw, sh] of d.solids) for (let bx = sx * T; bx < (sx + sw) * T; bx += 8) {
    if (bx + 8 < ox || bx > ox + CW) continue
    const X = bx - ox, top = sy * T, h = sh * T
    for (let y = 0; y < h; y += 8) { const n = hash(Math.floor((bx + (y % 16 ? 6 : 0)) / 16), y / 8 + 621), dk = Math.min(.75, y / 170); p.r(X, top + y, 8, 8, mix([70 + n * 22, 90 + n * 22, 100 + n * 20], [20, 30, 40], dk)); if (hash(bx, y + 631) > .7) p.r(X + 1, top + y + 2, 5, 1, mix([130, 152, 158], [40, 54, 64], dk)); if (hash(bx, y + 641) > .86) p.r(X + 3, top + y + 5, 2, 2, '#1a2630') }
    if (sh === Math.floor(sh)) p.r(X, top, 8, 6, '#7a5a40').r(X, top, 8, 1, '#c09a70').r(X, top + 5, 8, 2, '#3a2a24').r(X + (bx % 24 ? 0 : 7), top + 1, 1, 4, '#4a3428'); else { p.r(X, top, 8, 3, '#9ab0b4'); const k = 3 + hash(bx, 651) * 7; p.r(X + 2, top + h, 3, k, '#2a3c46') }
  }
  for (const [sx, sy, sw] of d.slabs) { const X = sx * T - ox, y = sy * T, w = sw * T; p.r(X, y, w, 7, '#6b4c36').r(X, y, w, 2, '#c09a70').r(X, y + 6, w, 1, '#2a1e1a'); for (let i = 11; i < w; i += 17) p.r(X + i, y + 2, 1, 4, '#3a2a20') }
}

/** Riveted plate with a hazard edge; brick and pipes on the walls indoors. */
function plantChunk(p: Pen, d: StageData, ox: number, CW: number, H: number) {
  const [c0, c1] = d.cave.map(v => v * T), hall = d.boss.x0 * T - 32
  for (let y = 0; y < H; y += 8) for (let x = ox; x < ox + CW; x += 8) { const boss = x >= hall; if (!(x >= c0 && x < c1) && !boss) continue; const n = hash(Math.floor((x + (y % 16 ? 8 : 0)) / 16), y / 8 + 451); p.r(x - ox, y, 8, 8, mix(boss ? [44, 30, 52] : [58, 36, 42], [26, 18, 30], n * .6)).r(x - ox, y + 7, 8, 1, '#1a121c'); if ((x + (y % 16 ? 8 : 0)) % 16 === 0) p.r(x - ox, y, 1, 7, '#1a121c'); if (x % 128 === 0) p.r(x - ox, y, 6, 8, '#6a5a5e').r(x - ox, y, 2, 8, '#8a787a') }
  for (const [sx, sy, sw, sh] of d.solids) for (let bx = sx * T; bx < (sx + sw) * T; bx += 8) {
    if (bx + 8 < ox || bx > ox + CW) continue
    const X = bx - ox, top = sy * T, h = sh * T
    for (let y = 0; y < h; y += 8) { const dk = Math.min(.8, y / 150), v = hash(Math.floor(bx / 32), Math.floor(y / 32) + sy + 461) * 12; p.r(X, top + y, 8, 8, mix([96 + v, 84 + v, 96 + v], [30, 20, 30], dk)); if (y % 32 === 0) p.r(X, top + y, 8, 1, mix([140, 126, 138], [48, 34, 44], dk)); if (bx % 32 === 0) p.r(X, top + y, 1, 8, mix([54, 44, 56], [18, 12, 20], dk)); if (bx % 32 === 0 && y % 32 === 0) p.r(X + 3, top + y + 3, 2, 2, mix([190, 176, 186], [70, 54, 64], dk)) }
    p.r(X, top, 8, 5, '#2a2230').r(X, top, 8, 1, '#c8bcc8'); for (let i = 0; i < 4; i++) p.r(X + i, top + 1 + i, 4, 1, bx % 16 ? '#2a2230' : '#ffc03a')
  }
  for (const [sx, sy, sw] of d.slabs) { if (d.belts?.some(b => b.crowd && b.x === sx)) continue; const X = sx * T - ox, y = sy * T, w = sw * T; p.r(X, y, w, 7, '#6a5e6c').r(X, y, w, 2, '#c8bcc8').r(X, y + 6, w, 1, '#2a2230'); for (let i = 3; i < w; i += 8) p.r(X + i, y + 3, 3, 2, '#2a2230') }
}

/** Parchment cut into coloured provinces, with ink contours and hatching. */
function mapChunk(p: Pen, d: StageData, ox: number, CW: number, H: number) {
  const hall = d.boss.x0 * T - 32, tops = ['#6ab07a', '#e2857a', '#e8b85a', '#5aa4b8', '#a87ab8']
  for (let x = ox; x < ox + CW; x += 2) if (x >= hall) { const e = (x - hall) % 72, shelf = e > 5; p.r(x - ox, 0, 2, H, shelf ? '#3a2638' : '#5a3a44'); if (!shelf) continue; for (let y = 8; y < H; y += 34) { const bk = Math.floor(x / 6), h = 16 + hash(bk, y) * 10; p.r(x - ox, y + 28 - h, 2, h, x % 6 ? ['#7a3a4a', '#3f6a6a', '#a87a3a', '#4a4a7a', '#6a4a6a'][Math.floor(hash(bk, y + 1) * 5)] : '#2a1a2a').r(x - ox, y + 28, 2, 3, '#6a4a4a') } }
  for (const [sx, sy, sw, sh] of d.solids) for (let bx = sx * T; bx < (sx + sw) * T; bx += 8) {
    if (bx + 8 < ox || bx > ox + CW) continue
    const X = bx - ox, top = sy * T, h = sh * T, inner = d.solids.some(o => o !== d.solids[0] && o[1] + o[3] === sy && o[0] <= bx / T && o[0] + o[2] > bx / T)
    for (let y = 0; y < h; y += 8) { const dk = Math.min(.75, y / 170), n = hash(Math.floor(bx / 8), Math.floor(y / 8) + sy * 17); p.r(X, top + y, 8, 8, mix([240, 216, 164], [150, 96, 92], dk)); const c = mix([196, 150, 110], [110, 66, 74], dk), wy = Math.round(3 + Math.sin(bx / 21 + y / 30) * 3); if (y % 16 === 0) p.r(X, top + y + wy, 8, 1, c); if (n > .86) p.line(X + 1, top + y + 6, X + 5, top + y + 2, c); if (n < .07) p.r(X + 2, top + y + 3, 2, 2, mix([194, 48, 48], [110, 40, 50], dk)) }
    if (bx === sx * T) p.r(X, top, 1, h, '#7a4a44'); if (bx + 8 === (sx + sw) * T) p.r(X + 7, top, 1, h, '#7a4a44')
    if (!inner) { const c = tops[Math.floor(bx / 112) % 5]; p.r(X, top, 8, 5, c).r(X, top, 8, 1, '#fff4d0').r(X, top + 5, 8, 1, '#5a3a4a'); if (hash(bx, 311) > .55) p.r(X + 3, top - 3, 1, 3, c).r(X + 5, top - 2, 1, 2, c); if (hash(bx, 312) > .88) p.r(X + 2, top - 5, 1, 5, '#3f7a54').r(X + 1, top - 7, 3, 3, '#fff0e4').r(X + 2, top - 6, 1, 1, '#e2653a') }
  }
  for (const [sx, sy, sw] of d.slabs) { const X = sx * T - ox, y = sy * T, w = sw * T; p.r(X, y, w, 8, '#f0d8a4').r(X, y, w, 3, '#6ab07a').r(X, y, w, 1, '#fff4d0').r(X, y + 8, w, 1, '#5a3a4a').r(X, y, 1, 8, '#5a3a4a').r(X + w - 1, y, 1, 8, '#5a3a4a'); for (let i = 4; i < w - 4; i += 6) p.line(X + i, y + 7, X + i + 3, y + 4, '#b88a6a') }
}

/** Dark board with copper traces, and rack shelves on the walls indoors. */
function circuitChunk(p: Pen, d: StageData, ox: number, CW: number, H: number) {
  const [c0, c1] = d.cave.map(v => v * T), hall = d.boss.x0 * T - 32
  for (let x = ox; x < ox + CW; x += 2) {
    const boss = x >= hall; if (!(x >= c0 && x < c1) && !boss) continue
    const rack = Math.floor(x / 64), e = x % 64; p.r(x - ox, 0, 2, H, e < 4 ? '#0b131c' : boss ? '#14202e' : '#16222e'); if (e < 4) continue
    for (let y = 6; y < H; y += 14) { p.r(x - ox, y, 2, 1, '#223446'); if (e > 8 && e < 30 && e % 4 === 0) p.r(x - ox, y + 5, 2, 3, '#1c2c3c'); if (e > 40 && e % 6 === 0 && hash(x, y) > .55) p.r(x - ox, y + 5, 2, 2, hash(y, rack) > .5 ? '#4ac08a' : boss ? '#ff5a8a' : '#6fd0e8') }
  }
  for (const [sx, sy, sw, sh] of d.solids) for (let bx = sx * T; bx < (sx + sw) * T; bx += 8) {
    if (bx + 8 < ox || bx > ox + CW) continue
    const X = bx - ox, top = sy * T, h = sh * T, ceil = sy === 0
    for (let y = 0; y < h; y += 8) { const dk = ceil ? .5 : Math.min(.8, y / 170), n = hash(Math.floor(bx / 8), Math.floor(y / 8) + sy * 31), tr = mix([94, 190, 204], [28, 58, 76], dk); p.r(X, top + y, 8, 8, mix([34, 62, 84], [12, 20, 32], dk)); if (n > .74) p.r(X, top + y + 3, 8, 1, tr); else if (n > .56) p.r(X + 3, top + y, 1, 8, tr); else if (n > .48) p.r(X + 2, top + y + 2, 3, 3, mix([224, 170, 90], [70, 52, 40], dk)) }
    if (ceil) p.r(X, top + h - 3, 8, 3, '#c9d8e0'); else p.r(X, top, 8, 4, '#eef4f4').r(X, top + 3, 8, 1, '#9ab4c2').r(X, top + 4, 8, 1, '#0f1c28'); if (!ceil && bx % 16 === 0) p.r(X + 2, top + 5, 4, 2, '#e0aa5a')
  }
  for (const [sx, sy, sw] of d.slabs) { const X = sx * T - ox, y = sy * T, w = sw * T; p.r(X, y, w, 6, '#35506a').r(X, y, w, 2, '#eef4f4'); for (let i = 3; i < w; i += 8) p.r(X + i, y + 6, 2, 3, '#e0aa5a') }
}

/** Slate blocks ruled like graph paper, with a chalk edge and axis ticks. */
function chalkChunk(p: Pen, d: StageData, ox: number, CW: number, H: number) {
  const [c0, c1] = d.cave.map(v => v * T), hall = d.boss.x0 * T - 32
  for (let x = ox; x < ox + CW; x += 2) {
    const boss = x >= hall; if (!(x >= c0 && x < c1) && !boss) continue
    p.r(x - ox, 0, 2, H, boss ? '#142a34' : '#1a2226')
    for (let y = 0; y < H; y += 24) p.r(x - ox, y, 2, 1, boss ? '#1f4450' : '#253136'); if (x % 24 === 0) p.r(x - ox, 0, 1, H, boss ? '#1f4450' : '#253136')
    // Curves somebody left on the board
    const y1 = 118 + Math.sin(x / 31) * 34, y2 = 104 + Math.cos(x / 47) * 22 + Math.sin(x / 13) * 6
    if (x % 6) p.r(x - ox, y1, 2, 1, boss ? '#4f9a94' : '#465a58'); if (x % 10 < 5) p.r(x - ox, y2, 2, 1, boss ? '#b8864a' : '#54504a')
  }
  for (const [sx, sy, sw, sh] of d.solids) for (let bx = sx * T; bx < (sx + sw) * T; bx += 8) {
    if (bx + 8 < ox || bx > ox + CW) continue
    const X = bx - ox, top = sy * T, h = sh * T, ceil = sy === 0
    for (let y = 0; y < h; y += 8) { const dk = ceil ? .5 : Math.min(.8, y / 150), v = hash(Math.floor(bx / 16), Math.floor(y / 16) + sy) * 8; p.r(X, top + y, 8, 8, mix([44 + v, 82 + v, 76 + v], [10, 22, 28], dk)); if (y % 16 === 0) p.r(X, top + y, 8, 1, mix([92, 140, 128], [22, 40, 46], dk)); if (bx % 16 === 0) p.r(X, top + y, 1, 8, mix([92, 140, 128], [22, 40, 46], dk)) }
    if (ceil) p.r(X, top + h - 2, 8, 2, '#d8efe2'); else { p.r(X, top, 8, 2, '#eef8ee').r(X, top + 2, 8, 1, '#8fb8a8'); if (bx % 16 === 0) p.r(X, top + 2, 1, 4, '#eef8ee'); if (hash(bx, 191) > .6) p.r(X + 3, top - 3, 1, 3, '#7fc0a0').r(X + 5, top - 2, 1, 2, '#5f9a84') }
  }
  for (const [sx, sy, sw] of d.slabs) { const X = sx * T - ox, y = sy * T, w = sw * T; p.r(X, y, w, 6, '#3f726a').r(X, y, w, 2, '#eef8ee').r(X, y + 5, w, 2, '#16302e'); for (let i = 0; i < w; i += 8) p.r(X + i, y + 2, 1, 2, '#eef8ee') }
}

/** Brick, boards and drapes. Inside the building the floor is wood, outside it is paving. */
function theatreChunk(p: Pen, d: StageData, ox: number, CW: number, H: number) {
  const [c0, c1] = d.cave.map(v => v * T), inside = (x: number) => x >= c0 && x < c1 || x >= d.boss.x0 * T - 32
  const bossX = d.boss.x0 * T - 32
  for (let x = ox; x < ox + CW; x++) {
    if (!(x >= c0 && x < c1) && x < bossX) continue
    const fold = x % 22, k = Math.floor(x / 22), boss = x >= bossX, base = boss ? [122, 24, 46] : k % 9 === 0 ? [120, 92, 60] : [58, 34, 58], sh = Math.sin(fold / 22 * Math.PI)
    p.r(x - ox, 0, 1, H, mix([18, 12, 24], base, .3 + sh * .5))
    if (!boss && k % 9) p.r(x - ox, 150, 1, 3, '#8a6a3c').r(x - ox, 156, 1, 1, '#5a4030')
    if (boss) p.r(x - ox, 0, 1, 26 + Math.round(Math.abs(Math.sin(x / 40)) * 16), mix([90, 14, 34], [190, 50, 70], sh)).r(x - ox, 26 + Math.round(Math.abs(Math.sin(x / 40)) * 16), 1, 3, '#d5a84a')
  }
  for (const [sx, sy, sw, sh] of d.solids) for (let bx = sx * T; bx < (sx + sw) * T; bx += 8) {
    if (bx + 8 < ox || bx > ox + CW) continue
    const X = bx - ox, top = sy * T, h = sh * T, ceil = sy === 0
    for (let y = 0; y < h; y += 8) { const off = (y / 8) % 2 * 4, dk = ceil ? .45 : Math.min(.75, y / 170), v = hash(Math.floor((bx + off) / 16), y + sy) * 14; p.r(X, top + y, 8, 8, mix([92 + v, 66 + v / 2, 82], [18, 12, 28], dk)).r(X, top + y + 7, 8, 1, mix([44, 30, 48], [12, 8, 20], dk)); if ((bx + off * 2) % 16 === 0) p.r(X, top + y, 1, 8, mix([44, 30, 48], [12, 8, 20], dk)) }
    if (ceil) p.r(X, top + h - 5, 8, 5, '#6a4a34').r(X, top + h - 2, 8, 1, '#d5a84a')
    else if (inside(bx)) p.r(X, top, 8, 7, bx / 8 % 3 ? '#9a6540' : '#885636').r(X, top, 8, 1, '#d99a62').r(X, top + 6, 8, 1, '#4a2c22').r(X + 7, top + 1, 1, 5, '#6a4230')
    else p.r(X, top, 8, 6, bx / 8 % 2 ? '#8a86a0' : '#7a7690').r(X, top, 8, 1, '#b8b4cc').r(X, top + 5, 8, 1, '#3a3450').r(X + 7, top + 1, 1, 4, '#5a5672')
  }
  for (const [sx, sy, sw] of d.slabs) { const X = sx * T - ox, y = sy * T, w = sw * T; p.r(X, y, w, 7, '#6a4a5a').r(X, y, w, 2, '#d5a84a').r(X, y + 6, w, 2, '#3a2434'); for (let i = 4; i < w; i += 16) p.r(X + i, y + 8, 2, 4, '#8a6a3c') }
}

/** Paints basalt terrain into 512px chunks. Returns the chunk keys. */
export function makeTerrain(s: Phaser.Scene, d: StageData) {
  const CW = 512, H = d.height * T, n = Math.ceil(d.width * T / CW), keys: string[] = []
  for (let c = 0; c < n; c++) {
    const key = `terrain-${d.id}-${c}`; keys.push(key); if (s.textures.exists(key)) continue
    const p = new Pen(CW, H), ox = c * CW
    if (d.mod) { d.mod.terrain(p, d, ox, CW, H); s.textures.addCanvas(key, p.cv); continue }
    if (d.skin.terrain === 'venue') { venueChunk(p, d, ox, CW, H); s.textures.addCanvas(key, p.cv); continue }
    if (d.skin.terrain === 'reef') { reefChunk(p, d, ox, CW, H); s.textures.addCanvas(key, p.cv); continue }
    if (d.skin.terrain === 'plant') { plantChunk(p, d, ox, CW, H); s.textures.addCanvas(key, p.cv); continue }
    if (d.skin.terrain === 'parchment') { mapChunk(p, d, ox, CW, H); s.textures.addCanvas(key, p.cv); continue }
    if (d.skin.terrain === 'circuit') { circuitChunk(p, d, ox, CW, H); s.textures.addCanvas(key, p.cv); continue }
    if (d.skin.terrain === 'chalk') { chalkChunk(p, d, ox, CW, H); s.textures.addCanvas(key, p.cv); continue }
    if (d.skin.terrain === 'theatre') { theatreChunk(p, d, ox, CW, H); s.textures.addCanvas(key, p.cv); continue }
    // Cave back wall
    const [c0, c1] = d.cave.map(v => v * T)
    for (let x = Math.max(c0, ox); x < Math.min(c1, ox + CW); x++) {
      const e = Math.min(x - c0, c1 - 1 - x), k = Math.floor(x / 10)
      p.g.globalAlpha = Math.min(1, .45 + Math.floor(e / 8) * .14)
      p.r(x - ox, 0, 1, H, x % 10 === 0 ? '#0f1b25' : hash(k, 40) > .5 ? '#182935' : '#1b2e3a')
    }
    p.g.globalAlpha = 1
    for (const [sx, sy, sw, sh] of d.solids) {
      const ceil = sy === 0, x0 = sx * T, x1 = x0 + sw * T
      for (let bx = Math.floor(x0 / 8) * 8; bx < x1; bx += 8) {
        if (bx + 8 < ox || bx > ox + CW) continue
        const k = bx / 8, tone = hash(k, sy), top = sy * T, extra = ceil ? Math.floor(hash(k, 77) * 14) : 0, h = sh * T + extra, X = bx - ox
        const base = tone > .66 ? [82, 96, 104] : tone > .33 ? [72, 86, 96] : [64, 77, 88]
        for (let y = 0; y < h; y += 4) { const dk = ceil ? .55 : Math.min(.72, Math.max(0, (y - 24) / 190)); p.r(X, top + y, 8, 4, mix(base, [16, 27, 38], dk)); p.r(X, top + y, 1, 4, mix([124, 140, 144], [22, 35, 46], dk)); p.r(X + 6, top + y, 2, 4, mix([44, 56, 68], [12, 21, 30], dk)) }
        for (let j = 0; j < h / 22; j++) p.r(X, top + 12 + j * 22 + Math.floor(hash(k, j + 3) * 14), 7, 1, '#1a2833')
        if (ceil) p.r(X, top + h - 2, 7, 2, '#101c26')
        else {
          const cave = bx >= c0 && bx < c1
          const g = cave ? ['#3d6a66', '#5d9a8c', '#2a4b4b'] : ['#6f8f3f', '#a9bf5a', '#46632f']
          const depth = 5 + Math.floor(hash(k, 50) * 5)
          p.r(X, top, 8, depth, g[0]).r(X, top, 8, 2, g[1]).r(X, top + depth, 8, 1, g[2]).r(X + 2 + Math.floor(hash(k, 51) * 4), top + depth, 1, 3, g[2])
          for (let t = 0; t < 3; t++) { const hx = X + Math.floor(hash(k, 52 + t) * 8), hh = 1 + Math.floor(hash(k, 55 + t) * 4); p.r(hx, top - hh, 1, hh, t ? g[1] : g[0]) }
          if (!cave && hash(k, 60) > .86) p.r(X + 3, top - 4, 1, 4, g[2]).r(X + 2, top - 6, 3, 2, hash(k, 61) > .5 ? '#e8b7d0' : '#f3e3a0')
        }
      }
    }
    for (const [sx, sy, sw] of d.slabs) {
      const X = sx * T - ox, y = sy * T, w = sw * T; if (X > CW || X + w < 0) continue
      for (let i = 0; i < w; i += 8) p.r(X + i, y, 8, 7 + Math.floor(hash(sx + i, 70) * 5), '#4d606c').r(X + i, y, 1, 8, '#7c8f95').r(X + i + 7, y, 1, 8, '#2b3b47')
      p.r(X, y, w, 3, '#86a24c').r(X, y, w, 1, '#c0d070'); for (let i = 3; i < w; i += 13) p.r(X + i, y + 8, 1, 3 + Math.floor(hash(i, sx) * 7), '#46632f')
    }
    s.textures.addCanvas(key, p.cv)
  }
  return keys
}
