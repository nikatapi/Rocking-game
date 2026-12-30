import type Phaser from 'phaser'
import type { StageData } from '../stages/types'

/** All graphics are painted here in code, one pixel rectangle at a time. */
const INK = '#0d1620'
export const T = 16
export const hash = (a: number, b = 0) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296 }

class Pen {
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

/** Frames side by side, named 0..n-1. */
function sheet(s: Phaser.Scene, key: string, w: number, h: number, frames: ((p: Pen) => void)[], outline = true) {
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
  for (const k in posters) sheet(s, 'poster-' + k, 24, 40, [p => {
    p.r(11, 28, 2, 12, '#6b4a30').r(1, 1, 22, 28, '#efe4cb'); const q = new Pen(20, 20); posters[k](q); p.g.drawImage(q.cv, 2, 2)
    p.r(3, 24, 18, 1, '#3a2a30').r(5, 26, 14, 1, '#8a7560').r(11, 1, 2, 1, '#d64545')
  }])
  for (const k in props) sheet(s, 'prop-' + k, props[k].w, props[k].h, [props[k].draw])
  const dot = new Pen(4, 4); dot.r(0, 0, 4, 4, '#ffffff'); s.textures.addCanvas('dot', dot.cv)
  const rain = new Pen(3, 10); rain.line(2, 0, 0, 9, '#cfe6ee'); s.textures.addCanvas('rain', rain.cv)
  const col = new Pen(64, 64); col.r(0, 0, 64, 64, '#2f8c93')
  for (let i = 0; i < 90; i++) { const x = Math.floor(hash(i, 1) * 64), y = Math.floor(hash(i, 2) * 64), h = 5 + Math.floor(hash(i, 3) * 14), c = hash(i, 4) > .6 ? '#c9f3ea' : hash(i, 4) > .3 ? '#59b8b4' : '#22707b'; col.r(x, y, 1, h, c).r(x, y - 64, 1, h, c) }
  s.textures.addCanvas('water', col.cv)
}

const mix = (a: number[], b: number[], t: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join()})`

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

/** Paints basalt terrain into 512px chunks. Returns the chunk keys. */
export function makeTerrain(s: Phaser.Scene, d: StageData) {
  const CW = 512, H = d.height * T, n = Math.ceil(d.width * T / CW), keys: string[] = []
  for (let c = 0; c < n; c++) {
    const key = `terrain-${d.id}-${c}`; keys.push(key); if (s.textures.exists(key)) continue
    const p = new Pen(CW, H), ox = c * CW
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
