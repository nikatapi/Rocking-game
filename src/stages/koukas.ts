import type { StageData } from './types'
import type { Mod, Rules } from '../engine/mod'
import type { Spr, StageScene } from '../engine/StageScene'
import type { Pen } from '../engine/art'
import * as audio from '../engine/audio'
import { canvas, poster, sheet, skyOf } from '../engine/art'
import { Fight, INK, T, editor, ground, hash, pool, puffs, skyline, song, throwAt } from '../engine/kit'

const _ = null
const covers: Record<string, (p: Pen) => void> = {
  'ko-keeper': p => { p.r(1, 1, 16, 16, '#2a3a8a').disc(7, 6, 3, '#ffd040').disc(7, 6, 1, '#2a3a8a').r(6, 9, 2, 7, '#ffd040').r(8, 12, 3, 1, '#ffd040').r(8, 15, 3, 1, '#ffd040') },
  'ko-warning': p => { p.r(1, 1, 16, 16, '#1a1a2a').disc(9, 8, 5, '#d82a2a').disc(9, 8, 3, '#ff8a6a').r(4, 13, 10, 3, '#8a94a0') },
  'ko-empire': p => { p.r(1, 1, 16, 16, '#e8b87a').r(3, 6, 3, 11, '#fff4e0').r(8, 9, 3, 8, '#fff4e0').r(13, 13, 3, 4, '#fff4e0').r(2, 4, 5, 2, '#d8c8a8') },
  'ko-heaven': p => { p.r(1, 1, 16, 8, '#8ac8f0').r(1, 9, 16, 8, '#a8281c').disc(9, 5, 2, '#fff8d0').line(5, 16, 9, 10, '#ffb03a', 2).line(13, 16, 9, 10, '#ffb03a', 2) },
  'ko-paradise': p => { p.r(1, 1, 16, 16, '#1c3a2a').disc(9, 8, 5, '#d82a2a').r(9, 1, 1, 4, '#8a5a30').r(10, 2, 3, 2, '#5ab04a').line(12, 5, 14, 12, '#1c3a2a', 2) },
}
/** Warm on the left of the world, frozen on the right. */
const cold = (x: number) => Math.max(0, Math.min(1, (x / T - 62) / 64))
const blend = (a: number[], b: number[], k: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(',')})`

const mod: Mod = {
  badge(s) {
    for (const k in covers) sheet(s, 'cover-' + k, 18, 18, [covers[k]])
    editor(s, 'ko-ed', '#4a5a6a', '#34404c', '#2a2a3a', (p, b) => { p.r(12, 16 + b, 8, 16 - b, '#c8743a').r(20, 16 + b, 8, 16 - b, '#4a8ac8').r(19, 16 + b, 2, 16 - b, '#fff4d8').r(3, 24 + b, 34, 1, '#ffe28a').disc(4, 24 + b, 2, '#c8743a').disc(36, 24 + b, 2, '#4a8ac8') })
    skyOf(s, 'ko-sky', [[24, 34, 82], [70, 96, 160], [196, 170, 180], [252, 214, 150]], p => { for (let i = 0; i < 50; i++) p.r(hash(i, 1501) * 480, hash(i, 1502) * 80, 1, 1, '#d8e8ff'); p.disc(110, 170, 20, '#fff4c0'); for (let i = 0; i < 6; i++) { p.g.globalAlpha = .12; p.line(330 + i * 22, 0, 260 + i * 30, 90, '#8affd8', 9) } p.g.globalAlpha = 1 })
    // Islands that hang in the air, each with a tree or a ruin on it.
    canvas(s, 'ko-far', 512, 256, p => { for (const [x, y, w] of [[30, 130, 90], [170, 80, 60], [260, 150, 110], [410, 100, 76]]) { for (let i = 0; i < 46; i++) { const k = w * (1 - (i / 46) ** 1.4) + Math.sin(i * 1.7) * 3; p.r(x + (w - k) / 2, y + i, Math.max(1, k), 1, i < 4 ? '#7a9a7a' : i % 7 < 2 ? '#7a6a8a' : '#8a7a9a') } p.r(x + w * .3, y - 20, 3, 20, '#6a5a7a').disc(x + w * .3 + 1, y - 22, 10, '#8aa88a'); if (w > 80) p.r(x + w * .62, y - 18, 4, 18, '#d8c8d0').r(x + w * .62 + 10, y - 18, 4, 18, '#d8c8d0').r(x + w * .62 - 2, y - 21, 18, 3, '#d8c8d0') } for (let i = 0; i < 40; i++) { p.g.globalAlpha = .35; p.r(hash(i, 1505) * 512, 226 + hash(i, 1506) * 30, 60, 6, '#fff0d8') } p.g.globalAlpha = 1 })
  },
  art(s) {
    skyline(s, 'ko-mid', '#5a5a86', '#8a8ab4', x => 44 + Math.abs(((x + 40) % 128) - 64) * .7, (p, y) => { for (let x = 0; x < 512; x += 3) if (Math.abs(((x + 40) % 128) - 64) > 42) p.r(x, y(x), 3, 7, '#f0f4ff') })
    pool(s, 'ko-sea', [232, 214, 220], [170, 160, 196], '#fff', 1511); puffs(s, 'ko-clouds', '#f0d8d8', '#fff8ec', 1515)
    sheet(s, 'ko-pick', 26, 24, [p => p.r(1, 13, 24, 1, '#ffe28a').r(1, 14, 24, 1, '#c89a3a').disc(4, 13, 3, '#c8743a').disc(22, 13, 3, '#4a8ac8').disc(13, 6, 3, '#e8b88a').r(12, 8, 3, 5, '#4a5a6a')])
    sheet(s, 'ko-line', 144, 6, [p => { p.r(0, 2, 144, 1, '#fff8d0').r(0, 3, 144, 1, '#e8b83a'); for (let i = 0; i < 9; i++) p.r(8 + i * 16, 1, 2, 3, '#fff') }])
    // Those who fell off on one side: a foam hand on legs, a flying star rating, a stone of a verdict.
    sheet(s, 'ko-hand', 26, 28, [0, 1].map(k => (p: Pen) => p.r(8, 1, 5, 12, '#ff6a3a').r(6, 9, 14, 12, '#ff6a3a').r(4, 12, 4, 6, '#ff6a3a').r(8, 1, 2, 12, '#ffa07a').r(9, 13, 3, 3, INK).r(15, 13, 3, 3, INK).r(10, 18, 7, 1, INK).r(6 - k, 21, 5, 6, '#a83a1a').r(15 + k, 21, 5, 6, '#a83a1a')))
    sheet(s, 'ko-star', 30, 22, [0, 1].map(k => (p: Pen) => { p.disc(15, 11, 6, '#8ad0ff'); for (const [x, y] of [[15, 1], [25, 9], [21, 20], [9, 20], [5, 9]]) p.line(15, 11, x, y, '#8ad0ff', 3); p.r(11, 9, 3, 3, INK).r(17, 9, 3, 3, INK).r(12, 14, 6, k ? 2 : 1, INK) }))
    sheet(s, 'ko-stone', 32, 32, [0, 1].map(k => (p: Pen) => p.r(2, 2, 28, 28, '#8a94a8').r(2, 2, 28, 3, '#c8d0e0').r(2, 27, 28, 3, '#5a6478').line(8, 10, 14, 18, k ? '#ff5a3a' : '#4a5468', 2).line(14, 18, 24, 8, k ? '#ff5a3a' : '#4a5468', 2)))
    sheet(s, 'ko-key', 12, 20, [p => p.disc(6, 5, 4.5, '#ffd040').disc(6, 5, 2, '#a87a1a').r(5, 9, 2, 10, '#ffd040').r(7, 13, 3, 2, '#ffd040').r(7, 17, 3, 2, '#ffd040')])
    sheet(s, 'ko-door', 44, 62, [p => { p.r(2, 2, 40, 60, '#5a6aa8').r(6, 6, 32, 56, '#2a3470'); for (let i = 0; i < 7; i++) p.disc(12 + (i % 3) * 10, 16 + Math.floor(i / 3) * 13, 3, '#0c1230') }, p => p.r(2, 2, 40, 60, '#5a6aa8').r(6, 6, 32, 56, '#fff4c0').r(6, 6, 5, 56, '#2a3470').r(33, 6, 5, 56, '#2a3470')])
    sheet(s, 'ko-column', 34, 130, [p => { p.r(0, 0, 34, 7, '#fff4e0').r(2, 7, 30, 4, '#d8c8a8').r(5, 11, 24, 119, '#ecdcc0'); for (let i = 0; i < 4; i++) p.r(8 + i * 6, 12, 2, 118, '#c8b490') }])
    sheet(s, 'ko-flame', 22, 26, [0, 1].map(k => (p: Pen) => p.disc(11, 18, 7, '#e8541c').disc(11 + k, 12, 5, '#e8541c').line(11, 12, 12 - k * 3, 2, '#e8541c', 3).disc(11, 19, 4, '#ffc83a')))
    sheet(s, 'ko-shard', 20, 14, [0, 1].map(k => (p: Pen) => p.r(2, 6, 16, 3, '#8ad8ff').r(6, 4, 10, 2, '#e8f8ff').r(6, 9, 8, 2, k ? '#fff' : '#5aa8e0')))
    sheet(s, 'ko-ember', 22, 20, [0, 1].map(k => (p: Pen) => p.disc(7, 13, 5, '#ff7a2a').disc(14, 11 - k, 6, '#ffb03a').disc(14, 13, 3, '#fff0a0')))
    // Two heads on one body: one shouts, the other judges.
    sheet(s, 'ko-beast', 116, 120, [0, 1, 2].map(k => (p: Pen) => {
      p.disc(72, 84, 30, '#5a5a6e').disc(72, 78, 24, '#6a6a80').r(50, 100, 14, 20, '#4a4a5c').r(80, 100, 14, 20, '#4a4a5c').line(96, 90, 114, 104, '#5a5a6e', 6).line(56, 80, 34, 92, '#c8743a', 13).line(62, 66, 42, 34, '#4a8ac8', 13); for (let i = 0; i < 5; i++) p.r(66 + i * 7, 52 + i * 4, 5, 6, '#3a3a4c')
      const head = (x: number, y: number, c: string, hi: string, open: boolean, eye: string) => { p.disc(x, y, 13, c).r(x - 22, y - 5, 22, open ? 7 : 10, c).r(x - 22, y - 5, 22, 2, hi); if (open) p.r(x - 20, y + 9, 20, 6, c).r(x - 19, y + 2, 17, 7, INK); else p.r(x - 21, y + 1, 18, 1, INK); p.r(x - 4, y - 7, 6, 5, eye).r(x - 3, y - 6, 2, 3, INK).line(x + 6, y - 10, x + 15, y - 19, hi, 3) }
      head(28, 94, '#c8743a', '#ffa86a', k === 1, '#ffe28a'); head(36, 30, '#4a8ac8', '#a8d8ff', k === 2, '#fff')
    }))
    const props: Record<string, [number, number, (p: Pen) => void]> = {
      light: [40, 120, p => { for (let i = 0; i < 80; i++) p.r(12 - i * .06, 34 + i, 16 + i * .12, 1, Math.floor(i / 14) % 2 ? '#c83a3a' : '#f0f0f4'); p.r(8, 28, 24, 6, '#3a4058').r(12, 12, 16, 16, '#ffe0a0').disc(20, 20, 6, '#d82a2a').r(10, 6, 20, 6, '#3a4058').r(2, 112, 36, 8, '#5a6478') }],
      tree: [96, 128, p => { p.r(42, 50, 12, 78, '#5a4a4a').line(46, 70, 16, 44, '#5a4a4a', 5).line(50, 62, 82, 40, '#5a4a4a', 5).line(48, 54, 48, 24, '#5a4a4a', 5); for (const [x, y, r] of [[14, 40, 12], [82, 36, 13], [48, 20, 17], [30, 28, 12], [66, 28, 12]]) p.disc(x, y, r, '#5a8a7a').disc(x - 3, y - 4, r * .5, '#a8d0c0'); for (const [x, y] of [[20, 46], [76, 46], [36, 34]]) p.disc(x, y, 3, '#d82a2a') }],
      sword: [20, 44, p => p.r(8, 2, 4, 32, '#d8e4f0').r(8, 2, 1, 32, '#fff').r(3, 14, 14, 3, '#c89a3a').r(8, 0, 4, 14, '#7a4a2c').r(1, 34, 18, 10, '#7a849a')],
      arch: [84, 80, p => p.r(2, 14, 14, 66, '#c8bcc8').r(68, 14, 14, 66, '#c8bcc8').r(0, 4, 84, 11, '#dcd0dc').r(0, 4, 84, 2, '#fff').r(2, 14, 3, 66, '#e8dce8').r(68, 14, 3, 66, '#e8dce8').r(30, 7, 24, 5, '#8a7a9a')],
    }
    for (const k in props) sheet(s, 'prop-ko-' + k, props[k][0], props[k][1], [props[k][2]])
    const ps: Record<string, (p: Pen) => void> = {
      pall: p => { p.r(0, 0, 20, 20, '#3a4a5a').disc(10, 8, 5, '#c8d0d8').disc(12, 6, 5, '#3a4a5a').r(0, 15, 20, 5, '#1c2630') },
      ghost: p => { p.r(0, 0, 20, 20, '#1a1420').disc(10, 8, 5, '#c8b8d8').r(5, 8, 10, 9, '#c8b8d8').r(7, 7, 2, 3, '#1a1420').r(11, 7, 2, 3, '#1a1420') },
      overspace: p => { p.r(0, 0, 20, 20, '#0c0c2a').disc(12, 11, 6, '#8a5ad8').line(2, 15, 19, 7, '#ffb87a', 2).r(4, 4, 1, 1, '#fff').r(8, 2, 1, 1, '#fff') },
      sealed: p => { p.r(0, 0, 20, 20, '#4a3a2a').r(4, 7, 12, 11, '#8a7a5a').r(3, 5, 14, 3, '#a8987a').disc(10, 12, 3, '#c83a3a') },
      shadows: p => { p.r(0, 0, 20, 20, '#c86a2a').r(5, 5, 4, 15, INK).r(11, 8, 4, 12, INK).disc(7, 4, 2, INK).disc(13, 7, 2, INK) },
      titan: p => { p.r(0, 0, 20, 20, '#7a1c24').line(3, 17, 10, 3, '#e8c86a', 3).line(17, 17, 10, 3, '#e8c86a', 3).disc(10, 13, 2, '#ff5a3a') },
      lift: p => { p.r(0, 0, 20, 20, '#8ac8f0').r(8, 8, 5, 11, '#fff').line(10, 2, 4, 9, '#fff', 3).line(10, 2, 16, 9, '#fff', 3) },
      horror: p => { p.r(0, 0, 20, 20, '#1c2a1c').r(4, 4, 12, 13, '#d8c8a0').line(6, 7, 14, 14, '#c82a2a', 2).line(14, 7, 6, 14, '#c82a2a', 2) },
      petrichor: p => { p.r(0, 0, 20, 20, '#5a6a5a'); for (let i = 0; i < 8; i++) p.line(2 + i * 2.4, 2 + (i % 3) * 2, 1 + i * 2.4, 8 + (i % 3) * 2, '#c8e0e8'); p.r(0, 14, 20, 6, '#4a3424') },
      sadness: p => { p.r(0, 0, 20, 20, '#e8e4dc'); for (let r = 9; r > 1; r -= 3) p.disc(10, 10, r, r % 2 ? '#4a6a9a' : '#e8e4dc') },
    }
    for (const k in ps) poster(s, 'ko-' + k, ps[k])
  },
  terrain(p, d, ox, CW) {
    ground(p, d, ox, CW, {
      block(p, x, y, bx, dy, k) { const c = cold(x + ox), v = hash(Math.floor(bx / 16) + Math.floor(dy / 8) % 2, Math.floor(dy / 8) + k * 3) * 22, f = Math.max(.35, 1 - dy / 190); p.r(x, y, 8, 8, blend([158 + v, 106 + v, 78 + v].map(q => q * f), [104 + v, 124 + v, 160 + v].map(q => q * f), c)); if (dy % 8 === 0 && hash(bx, dy) > .6) p.r(x, y + 7, 8, 1, blend([110, 70, 56], [70, 88, 124], c)) },
      cap(p, x, y, bx) { const c = cold(x + ox); p.r(x, y, 8, 6, blend([106, 168, 82], [232, 242, 255], c)).r(x, y, 8, 1, blend([190, 230, 120], [255, 255, 255], c)); if (hash(bx, 33) > .55) p.r(x + 2, y + 6, 3, 2 + hash(bx, 34) * 4, blend([106, 168, 82], [200, 224, 250], c)) },
      slab(p, x, y, w) { p.r(x + 3, y + 5, w - 6, 4, '#d8d0e0').r(x, y, w, 6, '#fff').r(x + 6, y + 9, w - 12, 2, '#c0b8d0') },
    })
  },
  songs: {
    lyric: song({ bar: 8, lv: [.02, 0], kick: 'X.xXX.xX', snare: '..X...X.', hat: 'xxxxxxxx', loud: true, low: [[40, 40, 47, 40, 52, 40, 47, 40], [36, 36, 43, 36, 48, 36, 43, 36], [43, 43, 50, 43, 55, 43, 50, 43], [38, 38, 45, 38, 42, 42, 47, 42]], lead: [[76, _, 79, 83, _, 81, 79, _], [76, _, 72, 76, _, 79, 84, _], [83, _, 79, 74, _, 79, 81, 83], [81, _, 78, _, 75, _, 78, _]], vol: .1, long: 1.5 }),
    beast1: song({ bar: 8, kick: 'X...X.x.', snare: '..X...X.', hat: 'x.x.x.x.', loud: true, low: [[40, _, 40, _, 41, _, 40, _], [40, _, 43, _, 42, _, 41, _]], lead: [[64, _, 65, _, 64, _, 71, 70]], vol: .1 }),
    beast2: song({ bar: 8, kick: 'XxXxXxXx', snare: '..X...X.', hat: 'xxxxxxxx', loud: true, low: [[40, 40, 40, 40, 43, 43, 41, 41], [36, 36, 36, 36, 38, 38, 39, 39]], lead: [[76, 79, 83, 79, 84, 83, 79, 77], [76, 79, 84, 79, 81, 78, 75, 78]], vol: .1 }),
    beast3: song({ bar: 8, kick: 'XXXXXXXX', snare: '.X.X.X.X', hat: 'XxXxXxXx', loud: true, low: [[40, 40, 40, 40, 41, 41, 41, 41], [43, 43, 43, 43, 42, 42, 39, 39]], lead: [[88, 83, 79, 83, 89, 84, 81, 84], [91, 86, 83, 86, 90, 87, 83, 87]], vol: .09 }),
  },
  rules: s => new Line(s),
  help(s, seen) { audio.sfx.record(); s.inv = 5; s.hp = Math.min(5, s.hp + 2); for (const e of seen) s.blind(e, 4) },
}

const KEYS = [[29, 14.4], [33, 12.6], [37, 12], [43.4, 9.4], [47, 6.8], [51, 9.4], [55, 15.8]] as const
/** Columns of the empire: x and top. Each falls soon after it is stood upon. */
const COLUMNS = [[86.5, 15.6], [90, 13.4], [93.5, 11.2], [97, 13], [100.5, 15]] as const, HELL = [115, 21.4] as const
class Line implements Rules {
  l: Spr; t = 0; spare = 1; keys: Phaser.GameObjects.Sprite[]; door: Phaser.GameObjects.Sprite; cols: { s: Spr; t: number; y: number }[]; fire: Phaser.GameObjects.Sprite; lit = false; f?: Fight; bal = 0; scale: Phaser.GameObjects.Graphics; talk = 0
  constructor(public s: StageScene) {
    const solid = (k: Spr) => { s.platform(k); s.physics.add.collider(s.p, k); return k }
    this.l = solid(s.physics.add.sprite(-99, -99, 'ko-line').setDepth(4) as Spr); this.l.body.setSize(144, 6).enable = false; this.keys = KEYS.map(([x, y]) => s.add.sprite(x * T, y * T, 'ko-key').setDepth(3)); this.door = s.add.sprite(58.5 * T, 17 * T - 31, 'ko-door').setDepth(1)
    this.cols = COLUMNS.map(([x, y]) => { const k = solid(s.physics.add.sprite(x * T, y * T + 65, 'ko-column').setDepth(1.5) as Spr); k.body.setSize(34, 130); return { s: k, t: -1, y: y * T + 65 } }); this.fire = s.add.sprite(HELL[0] * T, HELL[1] * T, 'ko-flame').setDepth(3); this.scale = s.add.graphics().setDepth(5)
  }
  sound() { audio.sfx.light(true) }
  solid() { const b = this.s.p.body; return b.blocked.down || b.touching.down }
  /** On real ground, not on the line itself. */
  firm() { return this.solid() && !(this.t > 0 && Math.abs(this.s.p.body.bottom - this.l.body.top) < 5) }
  use() {
    const { s } = this, p = s.p; if (!this.firm() && this.spare <= 0) { audio.sfx.clink(); s.bassCd = .15; return }
    s.bassCd = .35; this.spare = this.firm() ? 1 : 0; this.t = 3.2; this.l.setVisible(true).setAlpha(1); this.l.body.enable = true; this.l.body.reset(p.x + s.face * 58, p.body.bottom + 4); this.sound(); if (p.body.velocity.y > 0) p.setVelocityY(0)
  }
  placed() { this.t = 0; this.l.setVisible(false).body.enable = false; for (const c of this.cols) { c.t = -1; c.s.setAlpha(1).body.enable = true; c.s.body.reset(c.s.x, c.y) } }
  locked(i: number) { return i === 0 ? this.keys.some(k => k.visible) : i === 3 ? !this.lit : false }
  update(dt: number) {
    const { s } = this, p = s.p, b = p.body; if (this.firm()) this.spare = 1
    if (this.t > 0) { this.t -= dt; if (this.t < .8) this.l.setAlpha(.45 + .45 * Math.sign(Math.sin(s.clock * 34))); if (this.t <= 0) this.l.setVisible(false).body.enable = false }
    for (const k of this.keys) { k.setAngle(Math.sin(s.clock * 3 + k.x) * 12); if (k.visible && !s.busy && Math.hypot(k.x - p.x, k.y - p.y) < 22) { k.setVisible(false); const n = this.keys.filter(q => !q.visible).length; audio.sfx.key(n - 1); s.pop(k.x, k.y - 14, `${n}/7`, '#ffe28a'); if (n === 7) { audio.sfx.door(); this.door.setFrame(1) } } }
    for (const c of this.cols) { if (c.t < 0 && this.solid() && Math.abs(b.bottom - c.s.body.top) < 4 && Math.abs(p.x - c.s.x) < 22) { c.t = 0; audio.sfx.crack() } if (c.t >= 0) { c.t += dt; if (c.t < .75) c.s.setX(c.s.x + Math.sin(s.clock * 70) * .4); else if (c.t < 3) c.s.setVelocityY(Math.min(260, (c.t - .75) * 420)); else if (c.t > 4.4) { c.t = -1; c.s.body.reset(c.s.x, c.y) } } }
    this.fire.setFrame(Math.floor(s.clock * 8) % 2).setAlpha(this.lit ? .3 : 1); if (!this.lit && !s.busy && Math.hypot(this.fire.x - p.x, this.fire.y - p.y) < 24) { this.lit = true; audio.sfx.record(); s.burst(this.fire.x, this.fire.y, 0xffb03a, 30); s.pop(this.fire.x, this.fire.y - 20, 'ΤΩΡΑ ΠΑΝΩ', '#ffe2a0') }
  }
  song() { return this.s.bossState === 'fight' ? 'beast' + ((this.s.boss?.phase ?? 0) + 1) : 'lyric' }
  startBoss() { this.f = new Fight(this.s, 'ko-beast', 66, 84, 110); this.f.spr.body.setSize(70, 60).setOffset(34, 56) }
  resetBoss() { const f = this.f!; f.again(); f.spr.body.reset(f.right - 60, f.floor - 60); this.bal = 0 }
  bossStep(step: number, bar: number) {
    const f = this.f!, { s } = this, b = f.b, d = b.s.flipX ? 1 : -1; if (s.busy || f.wait > 0) return
    if (step === 0) { this.talk = 1; f.t = 0; throwAt(s, 'ko-ember', 'wave', b.s.x + d * 48, f.floor - 9, d * (112 + b.phase * 14), 0, 13, 11, 3); audio.sfx.throw() }
    if (step === 4 && (bar % 2 || b.phase > 0)) { this.talk = 2; f.t = 0; const x = b.s.x + d * 40, y = f.floor - 92, a = Math.atan2(s.p.y - y, s.p.x - x); for (const k of b.phase > 1 ? [-.25, .1] : [0]) throwAt(s, 'ko-shard', 'tone', x, y, Math.cos(a + k) * 135, Math.sin(a + k) * 135, 12, 9, 3).setAngle(a * 57.3).setFlipX(false); audio.sfx.clink() }
  }
  updateBoss(dt: number) {
    const f = this.f!, { s } = this, b = f.b, k = b.s, dx = s.p.x - k.x, d = k.flipX ? 1 : -1; k.setY(f.floor - 60)
    if (Math.abs(dx) > 26) { const was = k.flipX; k.setFlipX(dx > 0); if (was !== k.flipX) k.body.setOffset(k.flipX ? 12 : 34, 56) }
    const near = Math.abs(dx) < 118, v = near ? 0 : Math.sign(dx) * 30; k.setVelocityX(v).setFrame(f.t < .35 ? this.talk : 0)
    // Low head, high head: three hits on one side and it stops listening until the other has been heard.
    for (const o of s.shots.getChildren().slice() as Spr[]) { if (!o.active || Math.abs(o.x - (k.x + d * 28)) > 30 || o.y < f.floor - 112) continue; const low = o.y > f.floor - 54, side = low ? -1 : 1; s.killShot(o); if (this.bal * side >= 4) { audio.sfx.clink(); s.pop(o.x, o.y - 12, low ? 'ΟΠΑΔΙΣΜΟΣ!' : 'ΑΠΟΣΤΑΣΗ!', low ? '#ffa86a' : '#a8d8ff') } else { this.bal += side; f.hit(2) } }
    if (!f.tick(dt, false)) { this.scale.clear(); return }
    const X = k.x, Y = f.floor - 134, t = this.bal * 2.4; this.scale.clear().lineStyle(2, 0xffe28a).lineBetween(X - 26, Y - t, X + 26, Y + t).fillStyle(0xffe28a).fillTriangle(X - 5, Y + 9, X + 5, Y + 9, X, Y).fillStyle(0xc8743a).fillCircle(X - 26, Y - t, 5).fillStyle(0x4a8ac8).fillCircle(X + 26, Y + t, 5)
  }
}

export const koukas: StageData = {
  id: 'koukas', editor: 'Σπύρος Κούκας', title: 'ΣΤΗ ΛΕΠΤΗ ΓΡΑΜΜΗ', mod,
  width: 188, height: 28, sea: 25, start: [5, 15],
  skin: { walker: 'ko-hand', gull: 'ko-star', quant: 'ko-stone', heavy: 'ko-stone', npc: 'ko-ed', power: 'ko-pick', terrain: 'own', sky: 'ko-sky', far: 'ko-far', mid: 'ko-mid', sea: 'ko-sea', clouds: 'ko-clouds', cloudTint: 0xffffff, rain: false },
  power: { kind: 'own', button: 'ΓΡΑΜΜΗ', found: 'Η ΛΕΠΤΗ ΓΡΑΜΜΗ!' }, assist: 'ΙΣΟΡΡΟΠΙΑ',
  solids: [[0, 17, 25, 11], [40, 17, 44, 11], [103, 17, 6, 11], [109, 22.5, 12, 5.5], [121, 17, 67, 11]],
  slabs: [[42, 13.4, 3], [49.5, 13.4, 3], [107, 13.4, 3], [119, 13.4, 3]], breaks: [], rivers: [], dice: [],
  enemies: [{ type: 'walker', x: 20, y: 17 }, { type: 'gull', x: 34, y: 9 }, { type: 'walker', x: 45, y: 17 }, { type: 'quant', x: 64, y: 8 }, { type: 'quant', x: 69, y: 8 }, { type: 'quant', x: 74, y: 8 }, { type: 'walker', x: 80, y: 17 }, { type: 'gull', x: 95, y: 6 }, { type: 'gull', x: 117, y: 11 }, { type: 'walker', x: 126, y: 17 }, { type: 'walker', x: 143, y: 17 }],
  records: [
    { x: 58.5, y: 15.4, cover: 'ko-keeper', real: 'Helloween · Keeper Of The Seven Keys Part II' }, { x: 77, y: 10.4, cover: 'ko-warning', real: 'Queensryche · The Warning' }, { x: 93.5, y: 8, cover: 'ko-empire', real: 'Atlantean Kodex · The Course Of Empire' },
    { x: 115, y: 9, cover: 'ko-heaven', real: 'Black Sabbath · Heaven And Hell' }, { x: 136, y: 8.8, cover: 'ko-paradise', real: 'Symphony X · Paradise Lost' },
  ],
  hearts: [[23, 16], [53, 16], [61, 16], [82, 16], [105, 16], [111, 21.5], [131, 16], [147, 16]],
  checkpoints: [[41, 17], [57, 17], [82, 17], [104, 17], [122.5, 17], [149, 17]],
  signs: [
    { x: 7.5, y: 17, text: 'Δέκατη έβδομη στη λίστα. Αριστερά ο οπαδός, δεξιά ο κριτικός.' }, { x: 21.5, y: 17, text: 'Η ΓΡΑΜΜΗ κρατάει λίγο. Τραβιέται και στον αέρα, μία φορά.' }, { x: 41 + 5, y: 17, text: 'Εφτά κλειδιά, μία πόρτα.' }, { x: 61.6, y: 17, text: 'Προειδοποίηση: πέφτουν ετυμηγορίες.' },
    { x: 83, y: 17, text: 'Κάθε αυτοκρατορία στέκεται για λίγο.' }, { x: 106.4, y: 17, text: 'Πρώτα κάτω, μετά πάνω.' }, { x: 132, y: 17, text: 'Ο κήπος έχει μείνει μόνος του.' }, { x: 151, y: 17, text: 'Δύο κεφάλια. Αν χτυπάς μόνο το ένα, σταματάει να ακούει.' },
  ],
  // Verbatim from "Τα καλύτερα άλμπουμ του 2026".
  posters: [
    { x: 11, y: 17, art: 'ko-pall', artist: 'Lunar Shadow', album: 'The Pall Of A Past World', quote: 'Ένας δημιουργός που δείχνει να επανεφευρίσκει τον εαυτό του' }, { x: 17.5, y: 17, art: 'ko-ghost', artist: 'At The Gates', album: 'The Ghost Of A Future Dead', quote: 'Συναισθηματικά συντριπτικός και άξιος επίλογος ενός θρυλικού σχήματος' },
    { x: 47.8 + .6, y: 17, art: 'ko-overspace', artist: 'Cryptic Shift', album: 'Overspace & Supertime', quote: 'Περιπετειώδες, πυκνό, σαρωτικό, ένα ήδη κλασικό tech metal άλμπουμ' }, { x: 55, y: 17, art: 'ko-sealed', artist: 'Exxûl', album: 'Sealed Into None', quote: 'Ένα διαμάντι του obscured μεταλλικού ήχου' },
    { x: 66.5, y: 17, art: 'ko-shadows', artist: 'Cirith Ungol', album: 'All The Shadows', quote: 'καλώντας μας να ταξιδέψουμε ξανά στον μαγικό μουσικό τους κόσμο' }, { x: 71.5, y: 17, art: 'ko-titan', artist: "Eternity's End", album: 'Titanblood', quote: 'Μουσικά πλουσιοπάροχο όσο ελάχιστα άλμπουμ του ιδιώματος του τα τελευταία χρόνια' },
    { x: 124.5, y: 17, art: 'ko-lift', artist: 'Neal Morse Band', album: 'L.I.F.T.', quote: 'αυθεντικό στις αρχές και τα διαχρονικά μοτίβα του prog' }, { x: 129, y: 17, art: 'ko-horror', artist: 'Leatherhead', album: 'Violent Horror Stories', quote: 'Ένα αβίαστο back to the future στις χρυσές εποχές του speed metal' },
    { x: 141, y: 17, art: 'ko-petrichor', artist: 'Battleroar', album: 'Petrichor', quote: 'Ένα επιβλητικό, αφηγηματικό κομψοτέχνημα στιβαρού epic/heavy' }, { x: 145, y: 17, art: 'ko-sadness', artist: "Horizon's End", album: 'Designs In Sadness', quote: 'Σχεδιάζοντας την ομορφιά μέσα από τη θλίψη' },
  ],
  props: [{ x: 3, y: 17, kind: 'ko-arch' }, { x: 14.4, y: 17, kind: 'ko-sword' }, { x: 77, y: 17, kind: 'ko-light' }, { x: 136, y: 17, kind: 'ko-tree' }, { x: 148, y: 17, kind: 'ko-sword' }],
  skies: [], chaos: ['ΥΠΟΚΕΙΜΕΝΙΚΟ', 'ΑΝΤΙΚΕΙΜΕΝΙΚΟ', '7,5 ΣΤΑ 10'], carvings: [], cave: [0, 0], bass: [13, 15.8],
  boss: { x0: 152, x1: 186, floor: 17, name: 'Ο ΔΙΚΕΦΑΛΟΣ', kind: 'own', acts: ['ΔΕΥΤΕΡΗ ΓΝΩΜΗ', 'ΔΙΧΩΣ ΕΚΠΤΩΣΕΙΣ'] },
  // From the profile's own bio.
  ending: ['«προσπαθεί να ισορροπήσει στην λεπτή γραμμή»', '«μεταξύ υποκειμενικού οπαδισμού και αντικειμενικής οπτικής περί μουσικής.»', '«με την έννοια του λυρισμού να αποτελεί εξέχον – μα όχι μοναδικό – κριτήριο»'],
}
