import type { StageData } from './types'
import type { Mod, Rules } from '../engine/mod'
import type { Spr, StageScene } from '../engine/StageScene'
import type { Pen } from '../engine/art'
import * as audio from '../engine/audio'
import { poster, sheet, skyOf } from '../engine/art'
import { Fight, INK, T, editor, ground, hash, pool, puffs, skyline, song, throwAt } from '../engine/kit'

const _ = null
const covers: Record<string, (p: Pen) => void> = {
  'sr-cavalcade': p => { p.r(1, 1, 16, 16, '#e85a3a').r(1, 5, 16, 3, '#3ac8b8').r(1, 11, 16, 3, '#ffd83a').disc(6, 7, 3, '#7a3ab0').disc(12, 11, 3, '#fff') },
  'sr-trout': p => { p.r(1, 1, 16, 16, '#d8285a').disc(8, 9, 5, '#8ac8b0').line(12, 9, 16, 5, '#8ac8b0', 2).line(12, 9, 16, 13, '#8ac8b0', 2).r(5, 7, 2, 2, INK) },
  'sr-court': p => { p.r(1, 1, 16, 16, '#3a4ab0').r(4, 6, 10, 9, '#c8283a').r(4, 3, 2, 4, '#ffd040').r(8, 2, 2, 5, '#ffd040').r(12, 3, 2, 4, '#ffd040') },
  'sr-sands': p => { p.r(1, 1, 16, 16, '#2a2434'); for (let i = 0; i < 5; i++) p.r(2 + i, 14 - i * 2, 14 - i * 2, 2, ['#e85a3a', '#ffd83a', '#3ac8b8', '#7a5ad8', '#fff'][i]) },
  'sr-eyes': p => { p.r(1, 1, 16, 16, '#4a5ac8'); for (const [x, y] of [[5, 5], [13, 5], [9, 9], [5, 13], [13, 13]]) p.disc(x, y, 2.6, '#fff').r(x - 1, y - 1, 2, 2, INK) },
}

const mod: Mod = {
  badge(s) {
    for (const k in covers) sheet(s, 'cover-' + k, 18, 18, [covers[k]])
    editor(s, 'sr-ed', '#7a2a4a', '#581c34', '#1c1c24', (p, b) => { p.disc(20, 25 + b, 4, '#e8dcc0').disc(20, 25 + b, 1.5, INK).disc(30, 27 + b, 4, '#e8dcc0').disc(30, 27 + b, 1.5, INK).line(20, 29 + b, 30, 31 + b, '#6a4a34') })
    skyOf(s, 'sr-sky', [[18, 44, 62], [32, 110, 118], [240, 160, 96], [255, 216, 150]], p => { p.disc(120, 90, 34, '#ffdf9a'); for (let i = 0; i < 12; i++) p.line(120, 90, 120 + Math.cos(i / 12 * 6.283) * 28, 90 + Math.sin(i / 12 * 6.283) * 28, '#c88a5a'); p.line(120, 90, 120, 66, '#7a3a34', 3).line(120, 90, 138, 98, '#7a3a34', 3) })
    skyline(s, 'sr-far', '#2a7a80', '#48a09a', x => 34 + Math.sin(x / 512 * Math.PI * 6) * 14 + Math.sin(x / 512 * Math.PI * 2) * 12, (p, y) => { for (let i = 0; i < 6; i++) { const x = 40 + i * 84; for (let j = 0; j < 30; j++) p.r(x - 15 + j / 2, y(x) - 34 + j, 30 - j, 1, Math.floor((j + i * 5) / 5) % 2 ? '#e8dcc0' : '#c85a4a'); p.r(x - 1, y(x) - 40, 2, 7, '#e8dcc0') } })
  },
  art(s) {
    skyline(s, 'sr-mid', '#174a58', '#2a6a74', x => 16 + Math.abs(Math.sin(x / 512 * Math.PI * 4)) * 14, (p, y) => { for (let i = 0; i < 9; i++) { const x = 24 + i * 56, h = 22 + hash(i, 1701) * 20; p.r(x, y(x) - h, 3, h + 4, '#174a58').disc(x + 1, y(x) - h - 6, 8, '#174a58').disc(x + 1, y(x) - h - 6, 5, i % 2 ? '#ffd87a' : '#e85a3a') } })
    pool(s, 'sr-sea', [30, 60, 84], [14, 30, 52], '#ffd8a0', 1711); puffs(s, 'sr-clouds', '#e8a888', '#ffe0c0', 1715)
    sheet(s, 'sr-pick', 26, 20, [p => p.disc(7, 9, 7, '#e8dcc0').disc(7, 9, 2.5, INK).disc(19, 9, 7, '#e8dcc0').disc(19, 9, 2.5, INK).r(6, 16, 14, 2, '#7a4a34')])
    // A teapot that walks, a flying ear, a falling grand piano.
    sheet(s, 'sr-pot', 28, 26, [0, 1].map(k => (p: Pen) => p.disc(14, 13, 8, '#3ac8b8').line(20, 13, 26, 7, '#3ac8b8', 3).disc(4, 13, 3, '#3ac8b8').disc(4, 13, 1.5, '#174a58').r(10, 3, 8, 3, '#e8dcc0').r(13, 1, 2, 2, '#e8dcc0').r(11, 11, 3, 3, INK).r(17, 11, 3, 3, INK).r(9 - k, 20, 3, 6, '#7a2a4a').r(16 + k, 20, 3, 6, '#7a2a4a')))
    sheet(s, 'sr-ear', 30, 24, [0, 1].map(k => (p: Pen) => p.disc(15, 10, 7, '#f0b89a').disc(15, 17, 4, '#f0b89a').disc(15, 10, 4, '#c87a64').r(14, 13, 3, 5, '#c87a64').line(9, 10, 1, k ? 3 : 15, '#e8dcc0', 3).line(21, 10, 29, k ? 3 : 15, '#e8dcc0', 3)))
    sheet(s, 'sr-piano', 34, 30, [0, 1].map(k => (p: Pen) => { p.r(1, 4 - k, 32, 17, '#2a1c24').r(3, 6 - k, 28, 5, '#4a3440').r(1, 20, 32, 5, '#f4ece0'); for (let i = 0; i < 9; i++) p.r(3 + i * 3.4, 20, 2, 3, INK); p.r(3, 25, 3, 5, '#2a1c24').r(28, 25, 3, 5, '#2a1c24') }))
    sheet(s, 'sr-horse', 54, 44, [0, 1].map(k => (p: Pen) => p.r(26, 0, 3, 44, '#ffd040').r(12, 16, 30, 11, '#f4ece0').line(40, 18, 47, 8, '#f4ece0', 7).r(44, 5, 9, 6, '#f4ece0').r(49, 6, 2, 2, INK).line(38, 9, 34, 17, '#e85a3a', 3).r(20, 13, 14, 5, '#7a3ab0').line(12, 18, 5, 26 + k * 2, '#e85a3a', 3).line(15, 27, 11 - k * 3, 40, '#f4ece0', 3).line(37, 27, 41 + k * 3, 40, '#f4ece0', 3)))
    sheet(s, 'sr-sand', 40, 12, ['#e85a3a', '#ffd83a', '#3ac8b8'].map(c => (p: Pen) => { p.r(0, 0, 40, 9, c).r(0, 0, 40, 2, '#fff4d8'); for (let i = 0; i < 9; i++) p.r(2 + i * 4.3, 9, 2, 1 + i % 3, c) }))
    sheet(s, 'sr-fish', 70, 44, [0, 1].map(k => (p: Pen) => p.disc(28, 24, 18, '#8ac8b0').disc(38, 24, 14, '#8ac8b0').line(50, 24, 66, 9, '#5a9a8a', 7).line(50, 24, 66, 39, '#5a9a8a', 7).disc(20, 18, 5, '#fff').disc(20, 18, 2, INK).r(9, 26, 14, k ? 9 : 3, '#7a2a4a')))
    sheet(s, 'sr-cage', 40, 44, [p => { p.r(1, 1, 38, 3, '#ffd040').r(1, 40, 38, 3, '#ffd040'); for (let i = 0; i < 6; i++) p.r(2 + i * 7, 3, 2, 38, '#c89a2a') }, p => p.r(1, 1, 38, 3, '#ffd040').r(1, 40, 38, 3, '#ffd040').r(2, 3, 2, 38, '#c89a2a').r(37, 3, 2, 38, '#c89a2a')])
    sheet(s, 'sr-plate', 32, 7, [p => p.r(1, 0, 30, 7, '#c8283a').r(1, 0, 30, 2, '#ff7a7a'), p => p.r(1, 4, 30, 3, '#8aff9a')])
    sheet(s, 'sr-stare', 30, 22, [p => p.disc(15, 11, 9, '#fff').disc(15, 11, 5, '#4a5ac8').disc(15, 11, 2, INK), p => p.r(5, 10, 20, 3, '#c87a64')])
    sheet(s, 'sr-tape', 20, 20, [0, 1].map(k => (p: Pen) => { p.disc(10, 10, 9, '#4a2a24').disc(10, 10, 6, '#ff9a5a').disc(10, 10, 4, '#4a2a24').r(k ? 9 : 3, k ? 3 : 9, k ? 2 : 14, k ? 14 : 2, '#ff9a5a') }))
    sheet(s, 'sr-deck', 92, 96, [0, 1, 2].map(k => (p: Pen) => { p.r(2, 6, 88, 84, '#8a8478').r(2, 6, 88, 4, '#c8c0b0').r(6, 12, 80, 44, '#4a443c'); for (const x of [26, 66]) { p.disc(x, 32, 17, '#e8dcc0').disc(x, 32, 4, INK); for (let i = 0; i < 3; i++) { const a = i * 2.094 + k * .7; p.disc(x + Math.cos(a) * 10, 32 + Math.sin(a) * 10, 3.5, '#4a443c') } } p.r(14, 62, 28, 14, '#f4ecd0').line(28, 76, k === 1 ? 38 : 19, 65, '#c8283a', 2).disc(76, 68, 6, k === 1 ? '#ff3a3a' : '#5a2420').r(48, 64, 18, 10, '#2a2620').r(12, 90, 12, 6, INK).r(68, 90, 12, 6, INK); if (k === 2) for (let i = 0; i < 14; i++) p.line(10 + hash(i, 1721) * 70, 20 + hash(i, 1722) * 60, 10 + hash(i, 1723) * 70, 20 + hash(i, 1724) * 60, '#6a4030', 2) }))
    const props: Record<string, [number, number, (p: Pen) => void]> = {
      throne: [50, 92, p => p.r(8, 14, 34, 78, '#8a1c2c').r(12, 20, 26, 44, '#c8283a').r(4, 56, 42, 10, '#ffd040').r(4, 66, 6, 26, '#c89a2a').r(40, 66, 6, 26, '#c89a2a').r(8, 4, 5, 12, '#ffd040').r(22, 0, 6, 16, '#ffd040').r(37, 4, 5, 12, '#ffd040')],
      tent: [90, 84, p => { for (let i = 0; i < 40; i++) p.r(45 - i, 8 + i, i * 2 + 2, 1, Math.floor(i / 6) % 2 ? '#e8dcc0' : '#c85a4a'); for (let i = 0; i < 9; i++) p.r(6 + i * 9, 48, 9, 36, i % 2 ? '#e8dcc0' : '#c85a4a'); p.r(36, 54, 18, 30, INK).r(44, 0, 2, 9, '#ffd040') }],
      clock: [40, 76, p => p.r(17, 38, 6, 38, '#5a3a34').disc(20, 20, 18, '#e8dcc0').disc(20, 20, 15, '#fff8e8').line(20, 20, 20, 8, INK, 2).line(20, 20, 11, 24, INK, 2)],
      sax: [36, 56, p => p.line(24, 4, 22, 38, '#ffc83a', 6).line(22, 40, 10, 44, '#ffc83a', 7).line(9, 44, 6, 26, '#ffc83a', 8).line(24, 4, 32, 6, '#5a3a24', 3)],
    }
    for (const k in props) sheet(s, 'prop-sr-' + k, props[k][0], props[k][1], [props[k][2]])
    const ps: Record<string, (p: Pen) => void> = {
      burning: p => { p.r(0, 0, 20, 20, '#2a1a1a').disc(10, 11, 6, '#e8541c').disc(10, 12, 3, '#ffd83a') },
      midnight: p => { p.r(0, 0, 20, 20, '#2a0c14').disc(10, 9, 6, '#e8dcc0').line(10, 9, 10, 4, INK, 2).line(10, 9, 10, 5, INK, 2).r(0, 16, 20, 4, '#c8283a') },
      wheels: p => { p.r(0, 0, 20, 20, '#e8dcc0'); for (const [x, y, c] of [[6, 7, '#e85a3a'], [14, 7, '#3ac8b8'], [10, 14, '#7a5ad8']] as const) p.disc(x, y, 4, c).disc(x, y, 1.5, '#fff') },
      hen: p => { p.r(0, 0, 20, 20, '#5a9a6a').disc(9, 12, 5, '#fff').disc(13, 7, 3, '#fff').r(15, 7, 3, 1, '#ffb03a').r(12, 3, 3, 2, '#e83a3a') },
      reign: p => { p.r(0, 0, 20, 20, '#8ad83a').disc(10, 10, 6, '#ffd83a').r(7, 8, 2, 2, INK).r(12, 8, 2, 2, INK).r(7, 12, 7, 2, INK).line(3, 2, 1, 7, '#3a7a1a', 2) },
      god: p => { p.r(0, 0, 20, 20, '#1c1c3a').disc(14, 6, 4, '#e8e0f0').line(4, 19, 4, 9, '#5a5a7a', 3).line(1, 11, 7, 11, '#5a5a7a', 2) },
      crown: p => { p.r(0, 0, 20, 20, '#e8783a').r(4, 11, 12, 5, '#ffd83a').line(5, 11, 4, 5, '#ffd83a', 2).line(10, 11, 10, 4, '#ffd83a', 2).line(15, 11, 16, 5, '#ffd83a', 2) },
      fever: p => { p.r(0, 0, 20, 20, '#7a1c1c').r(9, 3, 3, 11, '#fff').disc(10, 15, 3, '#ff5a3a').r(10, 7, 1, 8, '#ff5a3a') },
      poly: p => { p.r(0, 0, 20, 20, '#1c3a4a').line(4, 15, 7, 5, '#ffd83a', 2).line(7, 5, 16, 8, '#ffd83a', 2).line(16, 8, 13, 17, '#ffd83a', 2).line(13, 17, 4, 15, '#ffd83a', 2).disc(10, 11, 2, '#ff7a5a') },
      dark: p => { p.r(0, 0, 20, 20, '#14141c').disc(10, 8, 4, '#c8bcc8').line(6, 7, 3, 18, '#2a2430', 4).line(14, 7, 17, 18, '#2a2430', 4) },
    }
    for (const k in ps) poster(s, 'sr-' + k, ps[k])
  },
  terrain(p, d, ox, CW) {
    ground(p, d, ox, CW, {
      block(p, x, y, bx, dy) { const c = (Math.floor(bx / 16) + Math.floor(dy / 16)) % 2 === 0, f = Math.max(.32, 1 - dy / 150), [r, g, b] = c ? [196, 98, 82] : [214, 188, 150]; p.r(x, y, 8, 8, `rgb(${Math.round(r * f)},${Math.round(g * f)},${Math.round(b * f)})`); if (hash(bx, dy) > .85) p.r(x + 3, y + 3, 2, 2, `rgba(0,0,0,.18)`) },
      cap(p, x, y, bx) { p.r(x, y, 8, 5, Math.floor(bx / 8) % 2 ? '#ffd040' : '#174a58').r(x, y, 8, 1, '#fff4d8') },
      slab(p, x, y, w) { p.r(x, y, w, 7, '#7a2a4a').r(x, y, w, 2, '#e87a9a'); for (let i = 4; i < w; i += 8) p.r(x + i, y + 4, 2, 2, '#ffd040') },
    })
  },
  songs: {
    parade: song({ bar: 11, lv: [.02, 0], kick: 'X..x..X.x..', snare: '..x..X...X.', hat: 'x.xx.xx.x.x', low: [[43, _, 50, 44, _, 51, 43, _, 49, _, 42], [41, _, 48, 42, _, 49, 43, _, 47, _, 46]], lead: [[79, 80, _, 74, _, 85, _, 82, _, 73, _], [_, 86, 77, _, 80, _, 71, _, 84, 83, _], [79, _, 80, 74, _, 73, _, 88, _, 87, 78]], pad: [[55, 62, 68], [53, 60, 66]], voice: 'square', vol: .06, long: .8 }),
    deck1: song({ bar: 7, kick: 'X..x...', snare: '..X..X.', hat: 'x.x.x.x', loud: true, low: [[38, _, 39, _, 44, _, 43], [38, _, 39, _, 45, 44, _]], lead: [[74, _, 80, _, 75, _, 81]], voice: 'square', vol: .06, long: .8 }),
    deck2: song({ bar: 9, kick: 'X.xX.x.X.', snare: '..X..X..x', hat: 'xxxxxxxxx', loud: true, low: [[38, 38, _, 44, _, 43, _, 39, _], [38, 38, _, 45, _, 44, 41, _, 40]], lead: [[86, _, 81, 80, _, 75, _, 87, _], [_, 74, 80, _, 88, _, 81, 75, 74]], voice: 'square', vol: .06, long: .8 }),
    deck3: song({ bar: 13, kick: 'X.xXx.X.xXx.X', snare: '.X..X..X..X..', hat: 'XxXxXxXxXxXxX', loud: true, low: [[38, 38, 44, 43, 38, 39, 38, 45, 44, 38, 41, 40, 39]], lead: [[86, 80, 75, 87, 81, 74, 88, 82, 75, 89, 83, 76, 90], [90, 84, 78, 89, 83, 77, 88, 81, 74, 86, 80, 75, 73]], voice: 'square', vol: .06, long: .7 }),
  },
  rules: s => new Rewind(s),
  help(s) { audio.sfx.scream(); s.hp = 5; s.inv = 3; s.pop(s.p.x, s.p.y - 30, 'ΑΠΟ ΤΗΝ ΑΡΧΗ', '#ffd87a') },
}

/** How far back it goes, in seconds, and how long the trip takes. */
const BACK = 2.6, TRIP = .45, PIT = [34, 42] as const, PLATE = 60, CAGE = 71, SANDS = [[86.6, 16.2], [90.5, 14.6], [94.4, 16.2]] as const, WALL = [131, 142] as const
class Rewind implements Rules {
  past: { x: number; y: number; t: number }[] = []; trip?: { path: { x: number; y: number }[]; t: number }; g: Phaser.GameObjects.Graphics; plate: Phaser.GameObjects.Sprite; cage: Phaser.GameObjects.Sprite; open = -1; fish: Phaser.GameObjects.Sprite; pit = 0
  sand: { s: Spr; y: number; t: number }[]; ride: Spr[]; eyes: Phaser.GameObjects.Sprite[]; clean = false; look = false; f?: Fight; dir = -1
  constructor(public s: StageScene) {
    const solid = (k: Spr) => { s.platform(k); s.physics.add.collider(s.p, k); return k }
    this.g = s.add.graphics().setDepth(4.5); this.plate = s.add.sprite(PLATE * T, 17 * T - 3, 'sr-plate').setDepth(2); this.cage = s.add.sprite(CAGE * T, 17 * T - 22, 'sr-cage').setDepth(3.2); this.fish = s.add.sprite(35.8 * T, 23 * T - 20, 'sr-fish').setDepth(1.4).setFlipX(true)
    this.sand = SANDS.map(([x, y], i) => { const k = solid(s.physics.add.sprite(x * T, y * T + 6, 'sr-sand', i).setDepth(2) as Spr); k.body.setSize(40, 12); return { s: k, y: y * T + 6, t: 0 } })
    this.ride = [0, 1, 2, 3].map(i => { const k = solid(s.physics.add.sprite((103 + i * 6) * T, 15 * T, 'sr-horse').setDepth(2) as Spr); k.body.setSize(30, 12).setOffset(12, 14); return k })
    this.eyes = Array.from({ length: 12 }, (_, i) => s.add.sprite((WALL[0] + .6 + (i % 6) * 2) * T, (12.6 + Math.floor(i / 6) * 2.1 + (i % 2) * .4) * T, 'sr-stare').setDepth(.9))
  }
  sound() { audio.sfx.scream() }
  use() {
    const { s } = this; if (this.trip || this.past.length < 20) return
    s.bassCd = 1.1; this.trip = { path: this.past.slice(), t: 0 }; this.past = []; this.sound(); const f = this.f; s.pop(s.p.x, s.p.y - 26, '◄◄', '#ffd87a')
    if (f && f.state === 'rec' && !s.busy) { f.state = 'jam'; f.t = 0; f.open = 3; audio.sfx.slam(); s.cameras.main.shake(180, .006); s.pop(f.b.s.x, f.b.s.y - 60, 'ΜΠΛΕΧΤΗΚΕ Η ΤΑΙΝΙΑ!', '#ffd87a') }
  }
  placed() { this.past = []; this.trip = undefined; this.pit = 0 }
  locked(i: number) { return i === 2 ? this.open <= 0 : i === 4 ? !this.clean : false }
  on(k: Spr) { const b = this.s.p.body; return (b.touching.down || b.blocked.down) && Math.abs(b.bottom - k.body.top) < 5 && b.right > k.body.left && b.left < k.body.right }
  update(dt: number) {
    const { s } = this, p = s.p; this.g.clear()
    if (this.trip) {
      const q = this.trip; q.t += dt / TRIP; const n = q.path.length - 1, i = Math.max(0, Math.round(n * (1 - q.t))), o = q.path[i]; p.setPosition(o.x, o.y).setVelocity(0, 0); s.inv = Math.max(s.inv, .25)
      this.g.lineStyle(3, 0x6a4030, .8); for (let j = 1; j <= i; j += 3) this.g.lineBetween(q.path[Math.max(0, j - 3)].x, q.path[Math.max(0, j - 3)].y, q.path[j].x, q.path[j].y); if (q.t >= 1 || s.busy) { this.trip = undefined; p.body.reset(o.x, o.y) }
    } else if (!s.busy) { this.past.push({ x: p.x, y: p.y, t: s.clock }); while (this.past.length && s.clock - this.past[0].t > BACK) this.past.shift(); if (s.hasBass && this.past.length > 20 && s.bassCd <= 0) this.g.fillStyle(0xffd87a, .45).fillCircle(this.past[0].x, this.past[0].y, 3) }
    // The pond: the fish spits out whoever stays too long.
    const inPit = p.x > PIT[0] * T && p.x < PIT[1] * T && p.y > 19 * T; this.pit = inPit && !this.trip ? this.pit + dt : 0; this.fish.setFrame(this.pit > 3.6 ? 1 : 0); if (this.pit > 4.2 && !s.busy) { this.pit = 0; p.body.maxVelocity.y = 560; p.setVelocityY(-520); audio.sfx.splash(); s.pop(p.x, p.y - 20, 'ΦΤΟΥ!', '#8ac8b0') } if (p.body.velocity.y >= 0) p.body.maxVelocity.y = 420
    // The cage stays open for less time than the walk to it takes.
    const pressed = Math.abs(p.x - PLATE * T) < 18 && p.body.bottom > 16.8 * T && !s.busy; if (pressed && this.open <= 0) audio.sfx.door(); this.open = pressed ? .8 : this.open - dt; this.plate.setFrame(pressed ? 1 : 0); this.cage.setFrame(this.open > 0 ? 1 : 0)
    for (const k of this.sand) { if (this.on(k.s)) k.t = 1.5; k.t -= dt; k.s.setVelocityY(this.on(k.s) ? 34 : k.t <= 0 && k.s.y > k.y ? -40 : 0); if (k.s.y > k.y + 90) { k.s.body.reset(k.s.x, k.y); k.t = 0 } }
    for (const [i, k] of this.ride.entries()) { const L = 24 * T, x = 102.5 * T + ((s.clock * 46 + i * L / 4) % L), y = 15.4 * T + Math.sin(s.clock * 2.4 + i * 1.6) * 9, dx = x - k.x, dy = y - k.y, on = this.on(k); k.body.reset(x, y); k.setFrame(Math.floor(s.clock * 5 + i) % 2).setAlpha(Math.min(1, (x - 102.5 * T) / 20, (126.5 * T - x) / 20)); if (on && Math.abs(dx) < 20 && !this.trip) { p.x += dx; p.y += dy } }
    // The wall: do not move while it looks.
    const was = this.look; this.look = s.clock % 3.4 > 1.9; for (const [i, e] of this.eyes.entries()) e.setFrame(this.look ? 0 : 1).setTint(this.clean || p.x < WALL[0] * T ? 0xffffff : 0xffb0b0).setAngle(Math.sin(i) * 8)
    const near = Math.abs(p.x - 136 * T) < 260; if (near && was !== this.look) this.look ? audio.sfx.clink() : audio.sfx.check(); if (p.x < WALL[0] * T) this.clean = true
    if (near && this.look && (s.clock % 3.4) > 2.1 && this.clean && p.x > WALL[0] * T && p.x < WALL[1] * T && (Math.abs(p.body.velocity.x) > 24 || Math.abs(p.body.velocity.y) > 60) && !this.trip && !s.busy) { this.clean = false; audio.sfx.zap(); s.pop(p.x, p.y - 26, 'ΚΟΥΝΗΘΗΚΕΣ', '#ffb0b0') }
  }
  song() { return this.s.bossState === 'fight' ? 'deck' + ((this.s.boss?.phase ?? 0) + 1) : 'parade' }
  startBoss() { this.f = new Fight(this.s, 'sr-deck', 64, 80, 86) }
  resetBoss() { this.f!.again() }
  bossStep(step: number, bar: number) {
    const f = this.f!, { s } = this, b = f.b; if (s.busy || f.wait > 0 || f.state !== 'idle') return; const d = Math.sign(s.p.x - b.s.x) || -1
    if (step === 0) { throwAt(s, 'sr-tape', 'wave', b.s.x + d * 44, f.floor - 10, d * (105 + b.phase * 14), 0, 14, 14, 3.2); audio.sfx.throw() }
    if (step === 4 && b.phase > 0 && bar % 2) { const a = Math.atan2(s.p.y - b.s.y + 30, s.p.x - b.s.x); throwAt(s, 'sr-tape', 'tone', b.s.x, b.s.y - 30, Math.cos(a) * 110, Math.sin(a) * 110, 13, 13, 3) }
  }
  updateBoss(dt: number) {
    const f = this.f!, { s } = this, b = f.b, k = b.s, low = f.open > 0; k.setFrame(low ? 2 : f.state === 'rec' ? 1 : 0)
    if (f.state === 'idle' && f.wait <= 0 && f.t > 3 - b.phase * .3) { f.state = 'rec'; f.t = 0; audio.sfx.key(4); s.pop(k.x, k.y - 60, '● ΕΓΓΡΑΦΗ', '#ff7a6a') }
    // It records the player for a moment, then rolls over the place where they were.
    if (f.state === 'rec') { k.setVelocityX(Math.sin(s.clock * 50) * 20); if (f.t > 1.7) { f.state = 'roll'; f.t = 0; this.dir = Math.sign(s.p.x - k.x) || -1; audio.sfx.slam() } }
    else if (f.state === 'roll') { k.setVelocityX(this.dir * (210 + b.phase * 20)); if (this.dir < 0 ? k.x <= f.left : k.x >= f.right) { k.setX(this.dir < 0 ? f.left : f.right); k.setVelocityX(0); f.state = 'idle'; f.t = 0; f.wait = .8; s.cameras.main.shake(120, .005) } }
    else k.setVelocityX(0)
    if (f.state === 'jam' && !low) { f.state = 'idle'; f.t = 0; f.wait = .8 }
    f.tick(dt, low, low || f.state === 'roll' && s.p.body.bottom < k.body.top + 8, 2)
  }
}

export const sarakintsis: StageData = {
  id: 'sarakintsis', editor: 'Θωμάς Σαρακίντσης', title: 'ΕΞΗΝΤΑ ΤΡΙΑ ΔΕΥΤΕΡΟΛΕΠΤΑ', mod,
  width: 188, height: 28, sea: 26, start: [5, 15],
  skin: { walker: 'sr-pot', gull: 'sr-ear', quant: 'sr-piano', heavy: 'sr-piano', npc: 'sr-ed', power: 'sr-pick', terrain: 'own', sky: 'sr-sky', far: 'sr-far', mid: 'sr-mid', sea: 'sr-sea', clouds: 'sr-clouds', cloudTint: 0xffffff, rain: false },
  power: { kind: 'own', button: 'ΠΙΣΩ', found: 'ΠΙΣΩ ΟΛΟΤΑΧΩΣ!' }, assist: 'ΑΠΟ ΤΗΝ ΑΡΧΗ',
  solids: [[0, 17, 34, 11], [34, 23, 8, 5], [42, 17, 42, 11], [97, 17, 7, 11], [125, 17, 63, 11]],
  slabs: [[36.5, 16, 3]], breaks: [], rivers: [], dice: [],
  enemies: [{ type: 'walker', x: 19, y: 17 }, { type: 'walker', x: 29, y: 17 }, { type: 'gull', x: 40, y: 8 }, { type: 'walker', x: 49, y: 17 }, { type: 'quant', x: 53, y: 8 }, { type: 'quant', x: 77, y: 8 }, { type: 'walker', x: 81, y: 17 }, { type: 'gull', x: 100, y: 9 }, { type: 'gull', x: 117, y: 6 }, { type: 'walker', x: 128, y: 17 }],
  records: [
    { x: 114, y: 10.6, cover: 'sr-cavalcade', real: 'Black Midi · Cavalcade' }, { x: 40.4, y: 21.6, cover: 'sr-trout', real: 'Captain Beefheart & His Magic Band · Trout Mask Replica' }, { x: 71, y: 15.6, cover: 'sr-court', real: 'King Crimson · In The Court Of The Crimson King' },
    { x: 90.5, y: 11, cover: 'sr-sands', real: 'Gorguts · Colored Sands' }, { x: 143.6, y: 15.6, cover: 'sr-eyes', real: 'The Smile · Wall Of Eyes' },
  ],
  hearts: [[24, 16], [46, 16], [57, 16], [79, 16], [99, 16], [127, 16], [146.5, 16]],
  checkpoints: [[32, 17], [44, 17], [82.6, 17], [102.5, 17], [126.2, 17], [148, 17]],
  signs: [
    { x: 7.5, y: 17, text: 'Δέκατη ένατη στη λίστα. Το ρολόι πάει όπως θέλει.' }, { x: 17, y: 17, text: 'Το ΠΙΣΩ σε γυρίζει εκεί που ήσουν πριν λίγο.' }, { x: 30.6, y: 17, text: 'Η πέστροφα δεν έχει σκάλα. Έχει όμως παρελθόν.' }, { x: 63.5, y: 17, text: 'Το κλουβί κλείνει πριν φτάσεις. Εκτός αν ήσουν ήδη εκεί.' },
    { x: 84 - 3.6, y: 17, text: 'Χρωματιστή άμμος: βουλιάζει.' }, { x: 101, y: 17, text: 'Περνάει η παρέλαση.' }, { x: 129.6, y: 17, text: 'Όταν σε κοιτάει ο τοίχος, ακίνητος.' }, { x: 150, y: 17, text: 'Σε ηχογραφεί. Χάλασέ του την ταινία.' },
  ],
  // Verbatim from "Τα καλύτερα άλμπουμ του 2026".
  posters: [
    { x: 11, y: 17, art: 'sr-burning', artist: 'Neurosis', album: 'An Undying Love For A Burning World', quote: 'Μια δεκαετία σιωπής συμπυκνώνεται σε ένα μανιφέστο υπαρξιακής αγωνίας' }, { x: 22, y: 17, art: 'sr-midnight', artist: 'Uncle Acid And The Deadbeats', album: 'Shapes Of Midnight', quote: 'μία εκπληκτική κινηματογραφική, αποκαλυπτική ατμόσφαιρα' },
    { x: 26.6, y: 17, art: 'sr-wheels', artist: 'Malesh', album: 'To The Cloud-Cuckoo Land of Color Wheels', quote: 'τα απομεινάρια μιας ιστορίας που δεν γράφτηκε ποτέ' }, { x: 47, y: 17, art: 'sr-hen', artist: 'Hen Ogledd', album: 'Discombobulated', quote: 'Μια πολυφωνική έκκληση συλλογικής αφύπνισης' },
    { x: 51, y: 17, art: 'sr-reign', artist: 'Acid Reign', album: 'Daze Of The Week', quote: 'δίχως να απεμπολούν την σαρκαστική τους διάθεση' }, { x: 55, y: 17, art: 'sr-god', artist: 'Moonspell', album: 'Far From God', quote: 'συμφιλιωθεί με τις ίδιες της τις σκιές' },
    { x: 75, y: 17, art: 'sr-crown', artist: 'Crown Lands', album: 'Apocalypse', quote: 'Όσο μακριά βρίσκονται οι Rush, άλλο τόσο κοντά τους επιστρέφουν και τανάπαλιν.' }, { x: 98.4, y: 17, art: 'sr-fever', artist: 'Graveyard', album: 'Fever', quote: 'Μία σύντομη φράση αρκεί: ακατάσχετη rock ενέργεια' },
    { x: 79 - 1.4, y: 17, art: 'sr-poly', artist: 'Poly-Math', album: 'Something Deeply Hidden', quote: 'Ένα πολυρρυθμικό αρχιτεκτόνημα προοδευτικής ανησυχίας' }, { x: 146, y: 17, art: 'sr-dark', artist: 'Chelsea Wolfe', album: 'The Dark', quote: 'Dark folk για πολλούς.' },
  ],
  props: [{ x: 3, y: 17, kind: 'sr-tent' }, { x: 14.6, y: 17, kind: 'sr-clock' }, { x: 67.4, y: 17, kind: 'sr-throne' }, { x: 45, y: 17, kind: 'sr-sax' }, { x: 149.4, y: 17, kind: 'sr-clock' }],
  skies: [], chaos: ['ΑΝΟΡΘΟΔΟΞΟ', '11/8', 'ΤΑΝΑΠΑΛΙΝ'], carvings: [], cave: [0, 0], bass: [13, 15.8],
  boss: { x0: 152, x1: 186, floor: 17, name: 'ΤΟ ΜΑΓΝΗΤΟΦΩΝΟ', kind: 'own', acts: ['ΔΙΠΛΗ ΤΑΧΥΤΗΤΑ', 'ΑΝΑΠΟΔΗ ΤΑΙΝΙΑ'] },
  // No bio on the profile: lines from the year's list.
  ending: ['«Μία σύντομη φράση αρκεί: ακατάσχετη rock ενέργεια»', '«ωσάν να ανακαλύπτουν τα απομεινάρια μιας ιστορίας που δεν γράφτηκε ποτέ.»', '«Φροντίστε να είστε και εσείς παρόντες.»'],
}
