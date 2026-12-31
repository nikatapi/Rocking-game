import type { StageData } from './types'
import type { Mod, Rules } from '../engine/mod'
import type { Foe, Spr, StageScene } from '../engine/StageScene'
import type { Pen } from '../engine/art'
import * as audio from '../engine/audio'
import { canvas, poster, sheet, skyOf } from '../engine/art'
import { Fight, INK, T, editor, ground, hash, pool, puffs, skyline, song, throwAt } from '../engine/kit'

const _ = null
const covers: Record<string, (p: Pen) => void> = {
  'ge-reality': p => { p.r(1, 1, 16, 16, '#1c1026').disc(6, 11, 4, '#7a3ab0').disc(11, 8, 5, '#9a5ad0').disc(8, 5, 3, '#b88ae0') },
  'ge-aenima': p => { p.r(1, 1, 16, 16, '#4a3a2a').r(3, 5, 12, 9, '#c8a86a').disc(9, 9, 4, '#fff').disc(9, 9, 2, '#3a8a5a').r(8, 8, 2, 2, INK) },
  'ge-panopticon': p => { p.r(1, 1, 16, 16, '#3a4a5a').r(7, 5, 4, 12, '#c8d0d8').r(5, 3, 8, 3, '#8a96a4').line(9, 4, 16, 14, '#fff0a0', 2) },
  'ge-both': p => { p.r(1, 1, 16, 16, '#1a3a7a').line(3, 9, 15, 9, '#fff', 2).line(3, 9, 6, 6, '#fff', 2).line(3, 9, 6, 12, '#fff', 2).line(15, 9, 12, 6, '#fff', 2).line(15, 9, 12, 12, '#fff', 2) },
  'ge-viva': p => { p.r(1, 1, 16, 16, '#d8d4cc').r(6, 4, 7, 9, '#8a8680').r(7, 5, 5, 7, '#d8d4cc').r(5, 13, 9, 2, '#8a8680') },
}

const mod: Mod = {
  badge(s) {
    for (const k in covers) sheet(s, 'cover-' + k, 18, 18, [covers[k]])
    editor(s, 'ge-ed', '#2a4a5a', '#1c3440', '#3a2a24', (p, b) => { p.r(28, 18 + b, 2, 16, '#d8e0e8').r(26, 12 + b, 1, 6, '#d8e0e8').r(29, 12 + b, 1, 6, '#d8e0e8').r(32, 12 + b, 1, 6, '#d8e0e8').r(26, 17 + b, 7, 1, '#d8e0e8').r(5, 24 + b, 5, 7, '#e8f8ff').r(6, 27 + b, 3, 3, '#a8d8e8') })
    skyOf(s, 'ge-sky', [[22, 44, 96], [70, 96, 150], [232, 140, 110], [255, 206, 130]], p => { p.disc(350, 186, 28, '#fff0b0'); for (let i = 0; i < 26; i++) p.r(hash(i, 1601) * 480, hash(i, 1602) * 60, 1, 1, '#fff0d8') })
    // An island village on the horizon: white boxes, blue domes.
    skyline(s, 'ge-far', '#7a6a90', '#a88aa0', x => 40 + Math.sin(x / 512 * Math.PI * 4) * 26, (p, y) => { for (let i = 0; i < 26; i++) { const x = 20 + i * 18 + hash(i, 1603) * 8, h = 9 + hash(i, 1604) * 9; p.r(x, y(x) - h + 6, 12, h, '#f4ece4').r(x + 3, y(x) - h + 10, 2, 3, '#4a5a8a'); if (i % 5 === 2) p.disc(x + 6, y(x) - h + 6, 5, '#3a6ab8') } })
  },
  art(s) {
    skyline(s, 'ge-mid', '#4a4a6a', '#6a6488', x => 18 + Math.abs(Math.sin(x / 512 * Math.PI * 3)) * 20, (p, y) => { for (let i = 0; i < 7; i++) { const x = 36 + i * 70; p.r(x, y(x) - 26, 2, 30, '#3a3a56').line(x, y(x) - 26, x + 70, y(x + 70) - 26, '#3a3a56'); for (let j = 1; j < 5; j++) p.disc(x + j * 14, y(x) - 22 + (j % 2) * 2, 1.5, '#ffd87a') } })
    pool(s, 'ge-sea', [40, 96, 130], [22, 56, 92], '#ffd8a0', 1611); puffs(s, 'ge-clouds', '#d88a8a', '#ffc8a0', 1615)
    sheet(s, 'ge-pick', 20, 30, [p => p.r(9, 13, 2, 16, '#d8e0e8').r(4, 2, 2, 9, '#d8e0e8').r(9, 2, 2, 9, '#d8e0e8').r(14, 2, 2, 9, '#d8e0e8').r(4, 10, 12, 3, '#d8e0e8')])
    sheet(s, 'ge-fork', 16, 9, [p => p.r(0, 4, 8, 1, '#e8f0f8').r(7, 1, 2, 7, '#e8f0f8').r(9, 1, 6, 1, '#e8f0f8').r(9, 4, 6, 1, '#e8f0f8').r(9, 7, 6, 1, '#e8f0f8')])
    // Mezedes on a hanging plate: octopus, cheese, a small fish.
    sheet(s, 'ge-meze', 26, 24, [0, 1, 2].map(k => (p: Pen) => { p.line(13, 0, 3, 15, '#c8b490').line(13, 0, 23, 15, '#c8b490').r(1, 15, 24, 3, '#f4f0e8').r(5, 18, 16, 2, '#b8b0a8'); if (k === 0) p.disc(13, 11, 4, '#c84a6a').r(6, 13, 14, 2, '#c84a6a').r(8, 13, 1, 1, '#ffc8d8').r(16, 13, 1, 1, '#ffc8d8'); else if (k === 1) p.r(7, 9, 12, 6, '#fff8d8').r(7, 13, 12, 2, '#e8c86a').disc(18, 9, 2, '#5a8a3a'); else p.r(6, 11, 11, 4, '#8ab0c8').line(17, 13, 21, 10, '#8ab0c8', 2).r(7, 12, 1, 1, INK) }))
    // A lemon on legs, a gull with a chip, a leaning pile of plates.
    sheet(s, 'ge-lemon', 26, 24, [0, 1].map(k => (p: Pen) => p.disc(13, 10, 8, '#ffd83a').r(2, 8, 4, 4, '#ffd83a').r(20, 8, 4, 4, '#ffd83a').disc(10, 7, 3, '#fff0a0').r(9, 9, 3, 3, INK).r(15, 9, 3, 3, INK).r(10, 14, 7, 1, INK).r(8 - k, 18, 3, 6, '#5a8a3a').r(16 + k, 18, 3, 6, '#5a8a3a')))
    sheet(s, 'ge-gull', 30, 22, [0, 1].map(k => (p: Pen) => p.disc(14, 12, 6, '#f8f8f4').disc(8, 9, 4, '#f8f8f4').r(1, 9, 5, 2, '#ffa03a').r(6, 8, 2, 2, INK).line(15, 11, 27, k ? 3 : 17, '#b8c0c8', 4).r(0, 11, 4, 2, '#e8c86a')))
    sheet(s, 'ge-plates', 30, 32, [0, 1].map(k => (p: Pen) => { for (let i = 0; i < 7; i++) p.r(2 + (i % 2) + k * (i % 3), 28 - i * 4, 25, 3, '#f4f0e8').r(2 + (i % 2) + k * (i % 3), 30 - i * 4, 25, 1, '#6a8ab8'); p.r(9, 13, 3, 3, INK).r(18, 13, 3, 3, INK) }))
    sheet(s, 'ge-ring', 18, 18, [p => p.disc(9, 9, 8, '#e8b83a').disc(9, 9, 4.5, '#5a3a1a'), p => p.disc(9, 9, 8, '#8aff9a').disc(9, 9, 4.5, '#1a4a2a')])
    sheet(s, 'ge-case', 46, 28, [p => p.r(1, 6, 44, 21, '#3a2a24').r(3, 8, 40, 17, '#5a4034').r(20, 13, 6, 6, '#e8b83a').r(17, 2, 12, 4, '#3a2a24'), p => p.r(1, 14, 44, 13, '#3a2a24').r(3, 16, 40, 9, '#8a2a3a').r(1, 1, 44, 5, '#3a2a24')])
    sheet(s, 'ge-eye', 40, 34, [0, 1].map(k => (p: Pen) => { p.r(1, 3, 38, 30, '#6a4a2a').r(4, 6, 32, 24, '#c8a86a'); if (k) p.r(9, 17, 22, 2, '#6a4a2a'); else p.disc(20, 18, 9, '#fff').disc(20, 18, 5, '#3a8a5a').disc(20, 18, 2, INK) }))
    sheet(s, 'ge-smoke', 48, 40, [p => { p.g.globalAlpha = .8; p.disc(16, 24, 13, '#6a2aa0').disc(31, 22, 14, '#7a3ab0').disc(24, 14, 11, '#9a5ad0'); p.g.globalAlpha = 1 }])
    sheet(s, 'ge-ink', 14, 14, [0, 1].map(k => (p: Pen) => p.disc(7, 7, 5 + k, '#2a1a4a').disc(5, 5, 2, '#7a5ab0')))
    sheet(s, 'ge-mark', 34, 8, [p => p.r(2, 5, 30, 2, '#ff5a5a').r(7, 2, 20, 2, '#ff5a5a')])
    sheet(s, 'ge-tip', 30, 24, [p => { p.disc(15, 13, 10, '#c84a6a').disc(12, 10, 5, '#e87a94'); for (const [x, y] of [[9, 17], [15, 19], [21, 17]]) p.disc(x, y, 2, '#ffc8d8') }])
    sheet(s, 'ge-octo', 110, 96, [0, 1].map(k => (p: Pen) => { for (let i = 0; i < 6; i++) p.line(22 + i * 13, 62, 12 + i * 17 + (i % 2 ? 5 : -5), 92, '#a83a58', 9); p.disc(55, 38, 34, '#c84a6a').r(24, 40, 62, 28, '#c84a6a').disc(44, 22, 12, '#e87a94'); for (const x of [40, 70]) if (k) p.line(x - 6, 40, x + 6, 50, INK, 3).line(x + 6, 40, x - 6, 50, INK, 3); else p.disc(x, 45, 8, '#fff0b0').r(x - 6, 44, 12, 3, INK); p.r(48, 60, 14, k ? 7 : 3, INK) }))
    const props: Record<string, [number, number, (p: Pen) => void]> = {
      table: [60, 48, p => { p.r(4, 20, 52, 4, '#4a7ac8').r(4, 24, 52, 7, '#f4f4f8'); for (let i = 0; i < 9; i++) p.r(4 + i * 6, 24, 3, 7, '#4a7ac8'); p.r(9, 31, 3, 17, '#5a3a24').r(48, 31, 3, 17, '#5a3a24').r(18, 9, 6, 11, '#d8f0f8').r(20, 5, 2, 4, '#d8f0f8').r(32, 15, 4, 5, '#e8f8ff').r(40, 17, 12, 3, '#fff') }],
      line: [96, 70, p => { p.r(2, 6, 4, 64, '#5a3a24').r(90, 6, 4, 64, '#5a3a24').line(4, 10, 92, 10, '#d8c8a8', 2); for (let i = 0; i < 4; i++) { const x = 18 + i * 20; p.disc(x, 15, 5, '#c84a6a'); for (let j = -2; j < 3; j++) p.line(x + j * 2, 18, x + j * 4, 38 + (j & 1) * 4, '#a83a58', 2) } }],
      boat: [84, 40, p => p.r(6, 18, 72, 6, '#e85a3a').r(12, 24, 60, 7, '#f4f4f8').r(20, 31, 44, 5, '#3a6ab8').r(40, 0, 3, 18, '#5a3a24').line(42, 2, 66, 17, '#d8c8a8')],
      shade: [76, 66, p => { for (let i = 0; i < 18; i++) p.r(38 - i * 2, 4 + i, i * 4 + 2, 1, Math.floor(i / 5) % 2 ? '#f4ece4' : '#3a8a9a'); p.r(36, 20, 4, 46, '#d8c8a8') }],
      tower: [64, 176, p => { p.r(18, 34, 28, 142, '#8a96a4').r(18, 34, 5, 142, '#b8c4d0').r(8, 26, 48, 9, '#5a6674').r(14, 8, 36, 18, '#3a4450').r(18, 11, 28, 11, '#fff0a0').r(10, 3, 44, 6, '#5a6674'); for (let i = 0; i < 6; i++) p.r(30, 48 + i * 20, 5, 9, '#3a4450') }],
    }
    for (const k in props) sheet(s, 'prop-ge-' + k, props[k][0], props[k][1], [props[k][2]])
    const ps: Record<string, (p: Pen) => void> = {
      verses: p => { p.r(0, 0, 20, 20, '#2a5a6a'); for (let i = 0; i < 5; i++) p.r(4, 4 + i * 3, 12 - (i % 2) * 4, 1, '#d8f0e8') },
      shadow: p => { p.r(0, 0, 20, 20, '#c8c0b8').r(4, 4, 5, 13, '#8a8280').r(8, 6, 5, 11, '#4a4448').r(12, 8, 4, 9, INK) },
      liminal: p => { p.r(0, 0, 20, 10, '#3a4a7a').r(0, 10, 20, 10, '#1a1c34').r(0, 9, 20, 2, '#f0b88a') },
      converge: p => { p.r(0, 0, 20, 20, '#8a1c24').disc(7, 8, 4, '#f4e0d8').disc(13, 8, 4, '#f4e0d8').line(5, 10, 10, 16, '#f4e0d8', 4).line(15, 10, 10, 16, '#f4e0d8', 4).line(10, 5, 9, 16, '#8a1c24', 2) },
      piss: p => { p.r(0, 0, 20, 20, '#ffd83a').line(3, 4, 16, 9, '#1a1a1a', 3).line(16, 9, 5, 16, '#1a1a1a', 3) },
      currency: p => { p.r(0, 0, 20, 20, '#2a5a3a').r(2, 6, 16, 9, '#a8d0a0').disc(10, 10, 3, '#2a5a3a').line(3, 16, 17, 4, '#e83a3a', 2) },
      kassel: p => { p.r(0, 0, 20, 20, '#e8a05a').disc(12, 6, 3, '#3a1c24').line(11, 8, 7, 13, '#3a1c24', 3).line(7, 13, 3, 17, '#3a1c24', 2).line(8, 12, 13, 16, '#3a1c24', 2) },
      marrow: p => { p.r(0, 0, 20, 20, '#2a1c3a').line(5, 15, 15, 5, '#f0e8d0', 4).disc(4, 14, 2, '#f0e8d0').disc(16, 6, 2, '#f0e8d0') },
      nine: p => { p.r(0, 0, 20, 20, '#e0dcd4'); for (let i = 0; i < 9; i++) p.disc(5 + (i % 3) * 5, 5 + Math.floor(i / 3) * 5, 1.6, '#2a2a34') },
      krotalias: p => { p.r(0, 0, 20, 20, '#3a4a2a').line(4, 16, 14, 14, '#d8c86a', 3).line(14, 14, 6, 9, '#d8c86a', 3).line(6, 9, 14, 5, '#d8c86a', 3).r(14, 3, 2, 2, '#e83a3a') },
    }
    for (const k in ps) poster(s, 'ge-' + k, ps[k])
  },
  terrain(p, d, ox, CW) {
    ground(p, d, ox, CW, {
      block(p, x, y, bx, dy, k) { const v = hash(Math.floor(bx / 24) + Math.floor(dy / 16), Math.floor(dy / 16) + k * 5) * 26, f = Math.max(.35, 1 - dy / 170); p.r(x, y, 8, 8, `rgb(${Math.round((168 + v) * f)},${Math.round((142 + v) * f)},${Math.round((128 + v) * f)})`); if (dy % 16 === 8) p.r(x, y + 7, 8, 1, `rgb(${90 * f},${74 * f},${74 * f})`); if (bx % 24 === (dy % 32 < 16 ? 0 : 8)) p.r(x, y, 1, 8, `rgb(${90 * f},${74 * f},${74 * f})`) },
      cap(p, x, y, bx) { p.r(x, y, 8, 5, '#e8dcc8').r(x, y, 8, 1, '#fff8ec').r(x, y + 5, 8, 1, '#9a8274'); if (bx % 16 === 0) p.r(x, y, 1, 5, '#b8a48e') },
      slab(p, x, y, w) { p.r(x, y, w, 4, '#8a5a34').r(x, y, w, 1, '#c88a54').r(x + 3, y + 4, w - 6, 2, '#5a3a24').r(x + 5, y + 6, 3, 6, '#5a3a24').r(x + w - 8, y + 6, 3, 6, '#5a3a24') },
    })
  },
  songs: {
    quay: song({ bar: 7, lv: [.02, 0], kick: 'X..X.x.', snare: '..X..X.', hat: 'x.x.x.x', loud: true, low: [[36, _, 36, 39, _, 37, _], [36, _, 36, 42, _, 41, 39], [34, _, 34, 37, _, 36, _], [32, _, 32, 39, _, 38, 37]], lead: [[72, _, 75, 73, _, 72, _], [_, 78, _, 77, 75, 73, _], [70, _, 73, 72, _, 70, 68], [_, 75, 74, _, 73, _, 67]], voice: 'sine', vol: .13, long: 1.3 }),
    octo1: song({ bar: 7, kick: 'X..X...', snare: '..X..X.', hat: 'x.x.x.x', loud: true, low: [[31, _, _, 31, _, 34, 33], [31, _, _, 37, _, 36, _]], lead: [[67, _, _, 73, _, _, 72]], vol: .1 }),
    octo2: song({ bar: 7, kick: 'X.xX.x.', snare: '..X..X.', hat: 'xxxxxxx', loud: true, low: [[31, 31, _, 34, 34, 33, _], [31, 31, _, 37, 36, 34, 33]], lead: [[79, 78, _, 73, _, 75, 72], [_, 82, 81, _, 76, 73, 70]], voice: 'sine', vol: .12, long: 1 }),
    octo3: song({ bar: 7, kick: 'XXxXXxX', snare: '.X..X.X', hat: 'XxXxXxX', loud: true, low: [[31, 31, 32, 34, 34, 33, 32], [37, 37, 36, 34, 34, 33, 30]], lead: [[91, 84, 78, 87, 85, 79, 73], [82, 88, 79, 90, 81, 75, 86]], voice: 'sine', vol: .12, long: .9 }),
  },
  rules: s => new Fork(s),
  help(s, seen) { audio.sfx.throw(); for (const e of seen.slice(0, 5)) { s.burst(e.s.x, e.s.y, 0xffd83a, 14); s.remove(e) } s.hp = Math.min(5, s.hp + 1) },
}

const REACH = 132, EYE = [61, 11.5] as const, CASE = 104, TOWER = 122, SHADES = [114, 130]
interface Meze { s: Spr; x: number; y: number; ring: boolean; gone: number }
class Fork implements Rules {
  m: Meze[]; go?: Meze; time = 0; g: Phaser.GameObjects.Graphics; tip: Phaser.GameObjects.Image; shot?: { x: number; y: number; t: number }; pull?: { e: Foe; t: number }; eaten = 0; both = false
  eye: Phaser.GameObjects.Sprite; box: Phaser.GameObjects.Sprite; beam: Phaser.GameObjects.Graphics; seen = 9; f?: Fight; arm?: Spr; mark?: Phaser.GameObjects.Image; held = 0
  constructor(public s: StageScene) {
    this.box = s.add.sprite(CASE * T, 17 * T - 14, 'ge-case').setDepth(1); this.eye = s.add.sprite(EYE[0] * T, EYE[1] * T - 26, 'ge-eye').setDepth(1); this.beam = s.add.graphics().setDepth(1.2)
    const plates = [[27, 11.5], [33, 11], [47.4, 11.4], [51, 8.8], [73, 11.5], [79, 10], [86.4, 11.2], [139, 11.5], [145, 11]]
    this.m = [...plates.map(([x, y], i) => ({ x, y, ring: false, k: i % 3 })), { x: CASE - 6.4, y: 14, ring: true, k: 0 }, { x: CASE + 6.4, y: 14, ring: true, k: 0 }].map(o => ({ s: s.add.sprite(o.x * T, o.y * T, o.ring ? 'ge-ring' : 'ge-meze', o.k).setDepth(2) as Spr, x: o.x * T, y: o.y * T, ring: o.ring, gone: 0 }))
    for (const [x, y] of [[46.4, 11.6], [48.6, 10.8], [50, 9], [52, 8.4]]) { const k = s.add.image(x * T, y * T, 'ge-smoke').setDepth(2.5).setAlpha(.62); s.tweens.add({ targets: k, x: k.x + 10, y: k.y - 5, duration: 1900 + x * 9, yoyo: true, repeat: -1, ease: 'Sine.InOut' }) }
    this.g = s.add.graphics().setDepth(4.5); this.tip = s.add.image(0, 0, 'ge-fork').setDepth(4.6).setVisible(false)
  }
  sound() { audio.sfx.throw() }
  /** The nearest thing in front that a fork can reach. */
  aim() { const { s } = this, p = s.p; return this.m.filter(o => o.gone <= 0 && (o.x - p.x) * s.face > -4 && Math.hypot(o.x - p.x, o.y - p.y) < REACH).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0] }
  use() {
    const { s } = this, p = s.p; if (this.go) return; s.bassCd = .22; this.sound()
    if (this.arm?.visible && this.arm.getData('down') && Math.hypot(this.arm.x - p.x, this.arm.y - p.y) < REACH && (this.arm.x - p.x) * s.face > -8) { this.shot = { x: this.arm.x, y: this.arm.y, t: .3 }; const f = this.f!; f.state = 'caught'; f.t = 0; f.open = 3; this.held = 1; this.arm.setData('down', false); audio.sfx.slam(); s.cameras.main.shake(160, .006); s.pop(f.b.s.x, f.b.s.y - 56, 'ΣΤΑ ΚΑΡΒΟΥΝΑ!', '#ffd87a'); return }
    const e = s.foes.filter(e => e.type !== 'quant' && (e.s.x - p.x) * s.face > 0 && Math.hypot(e.s.x - p.x, e.s.y - p.y) < 112).sort((a, b) => Math.abs(a.s.x - p.x) - Math.abs(b.s.x - p.x))[0], o = this.aim()
    if (e && (!o || Math.hypot(e.s.x - p.x, e.s.y - p.y) < Math.hypot(o.x - p.x, o.y - p.y))) { this.pull = { e, t: .28 }; s.blind(e, 1); return }
    if (!o) { this.shot = { x: p.x + s.face * 70, y: p.y - 18, t: .16 }; return }
    if (o.ring) { o.gone = 5; o.s.setFrame(1); this.shot = { x: o.x, y: o.y, t: .25 }; audio.sfx.door(); const n = this.m.filter(q => q.ring && q.gone > 0).length; s.pop(o.x, o.y - 16, n > 1 ? 'ΚΑΙ ΑΠΟ ΤΙΣ ΔΥΟ!' : 'ΤΩΡΑ ΚΑΙ ΑΠΟ ΤΗΝ ΑΛΛΗ', '#ffe28a'); if (n > 1) { this.both = true; this.box.setFrame(1); audio.sfx.record() } return }
    this.go = o; this.time = 0
  }
  placed() { this.go = undefined; this.pull = undefined }
  touch(e: Foe) { return this.pull?.e === e }
  locked(i: number) { const { s } = this; return i === 1 ? (EYE[0] * T - s.p.x) * s.face > 0 : i === 2 ? this.seen < 1.2 : i === 3 ? !this.both : false }
  update(dt: number) {
    const { s } = this, p = s.p; this.g.clear(); this.tip.setVisible(false)
    const cord = (x: number, y: number) => { this.g.lineStyle(1, 0xe8f0f8).lineBetween(p.x, p.y - 2, x, y); this.tip.setVisible(true).setPosition(x, y).setRotation(Math.atan2(y - p.y, x - p.x)) }
    for (const o of this.m) { if (o.gone > 0) { o.gone -= dt; if (o.gone <= 0 && !(o.ring && this.both)) { o.s.setVisible(true).setAlpha(1); if (o.ring) o.s.setFrame(0) } } if (!o.ring) o.s.setPosition(o.x, o.y + Math.sin(s.clock * 2 + o.x) * 2) }
    const near = !this.go && s.hasBass ? this.aim() : undefined; if (near) this.g.lineStyle(1, 0xffe28a, .8).strokeCircle(near.x, near.y, 15 + Math.sin(s.clock * 8) * 1.5)
    if (this.go) {
      const o = this.go, dx = o.x - p.x, dy = o.y + 8 - p.y, d = Math.hypot(dx, dy); this.time += dt; cord(o.x, o.y); p.body.maxVelocity.y = 460
      if (s.busy) this.go = undefined
      else if (d < 15 || this.time > .7) { this.go = undefined; o.gone = 2.2; o.s.setVisible(false); p.setVelocity(s.face * 132, -240); audio.sfx.plug(); s.burst(o.x, o.y, 0xffe28a, 8) }
      else p.setVelocity(dx / d * 340, dy / d * 340)
    } else p.body.maxVelocity.y = 420
    if (this.pull) { const q = this.pull; q.t -= dt; const e = q.e; if (!s.foes.includes(e)) this.pull = undefined; else { e.s.x += (p.x - e.s.x) * Math.min(1, dt * 12); e.s.y += (p.y - e.s.y) * Math.min(1, dt * 12); cord(e.s.x, e.s.y); if (q.t <= 0) { this.pull = undefined; s.burst(e.s.x, e.s.y, 0xffd83a, 14); s.remove(e); audio.sfx.plug(); if (++this.eaten % 3 === 0 && s.hp < 5) { s.hp++; audio.sfx.heart(); s.pop(p.x, p.y - 26, 'ΚΑΛΟΣ ΜΕΖΕΣ', '#ffb0b0') } } } }
    if (this.shot) { cord(this.shot.x, this.shot.y); this.shot.t -= dt; if (this.shot.t <= 0) this.shot = undefined }
    this.eye.setFrame(Math.abs(p.x - EYE[0] * T) < 170 && (EYE[0] * T - p.x) * s.face > 0 ? 0 : 1)
    // The tower sees everyone except those under an umbrella.
    const bx = (TOWER + Math.sin(s.clock * .8) * 9.5) * T, hid = SHADES.some(x => Math.abs(p.x - x * T) < 30); this.seen += dt; this.beam.clear()
    if (Math.abs(p.x - TOWER * T) < 420) { this.beam.fillStyle(this.seen < .4 ? 0xff7a5a : 0xfff0a0, .26).fillTriangle(TOWER * T, 7 * T, bx - 26, 17 * T, bx + 26, 17 * T); const k = Math.max(0, Math.min(1, (p.y - 7 * T) / (10 * T))), at = TOWER * T + (bx - TOWER * T) * k; if (!s.busy && !hid && Math.abs(p.x - at) < 5 + 24 * k) { if (this.seen > 1) { audio.sfx.zap(); s.pop(p.x, p.y - 24, 'ΣΕ ΒΛΕΠΕΙ', '#ffb0a0') } this.seen = 0 } }
  }
  song() { return this.s.bossState === 'fight' ? 'octo' + ((this.s.boss?.phase ?? 0) + 1) : 'quay' }
  startBoss() { const { s } = this; this.f = new Fight(s, 'ge-octo', 66, 70, 66); this.f.spr.body.setOffset(20, 10); this.arm = s.physics.add.sprite(-99, -99, 'ge-tip').setDepth(3.4).setVisible(false) as Spr; this.arm.body.setAllowGravity(false); this.mark = s.add.image(0, 0, 'ge-mark').setDepth(3.5).setVisible(false) }
  resetBoss() { const f = this.f!; f.again(); f.spr.body.reset(f.right - 30, f.floor - 118); this.arm!.setVisible(false).setData('down', false); this.mark!.setVisible(false) }
  bossStep(step: number, bar: number) {
    const f = this.f!, { s } = this, b = f.b; if (s.busy || f.wait > 0 || f.open > 0) return
    if (step === (b.phase > 1 ? 3 : 0) && bar % 2 === 0) { const a = Math.atan2(s.p.y - b.s.y, s.p.x - b.s.x); for (const k of b.phase > 0 ? [-.3, .3] : [0]) throwAt(s, 'ge-ink', 'tone', b.s.x, b.s.y + 20, Math.cos(a + k) * 105, Math.sin(a + k) * 105, 10, 10, 4); audio.sfx.splash() }
  }
  updateBoss(dt: number) {
    const f = this.f!, { s } = this, b = f.b, k = b.s, a = this.arm!, m = this.mark!, F = f.floor, low = f.open > 0
    // Out of reach until a tentacle is forked; then it is dragged down where it can be hit.
    const Y = low ? F - 40 : F - 118 + Math.sin(s.clock * 2) * 6; k.setY(k.y + (Y - k.y) * Math.min(1, dt * 6)); k.setFrame(low ? 1 : 0)
    const mid = (f.left + f.right) / 2, want = mid + Math.sin(s.clock * .35) * 110; k.setVelocityX(low ? 0 : Math.max(-50, Math.min(50, want - k.x)))
    if (f.state === 'idle' && f.wait <= 0 && !s.busy) { f.state = 'aim'; f.t = 0; m.setVisible(true).setPosition(Math.max(f.left - 20, Math.min(f.right + 20, s.p.x)), F - 4) }
    if (f.state === 'aim') { m.setAlpha(.5 + .5 * Math.sin(s.clock * 30)); if (f.t > .85 - b.phase * .12) { f.state = 'down'; f.t = 0; m.setVisible(false); a.setVisible(true).setPosition(m.x, F - 12).setData('down', true); audio.sfx.slam(); s.cameras.main.shake(90, .004); if (b.phase > 1) for (const d of [-1, 1]) throwAt(s, 'ge-ink', 'wave', m.x + d * 18, F - 8, d * 110, 0, 9, 9, 1.4) } }
    else if (f.state === 'down') { if (f.t < .16 && !s.busy && Math.abs(s.p.x - a.x) < 20 && s.p.y > F - 44) s.hurtPlayer(a.x); if (f.t > 1.9 - b.phase * .2) { f.state = 'idle'; f.wait = .7; a.setVisible(false).setData('down', false) } }
    else if (f.state === 'caught' && !low) { f.state = 'idle'; f.wait = 1; a.setVisible(false) }
    if (a.visible) { this.g.lineStyle(10, 0xc84a6a); let px = k.x, py = k.y + 26; for (let i = 1; i <= 8; i++) { const u = i / 8, x = k.x + (a.x - k.x) * u, y = k.y + 26 + (a.y - k.y - 26) * u - Math.sin(u * Math.PI) * (low ? 6 : 40); this.g.lineBetween(px, py, x, y); px = x; py = y } }
    if (!f.tick(dt, low, low, 2)) { a.setVisible(false); m.setVisible(false) }
  }
}

export const genitsaridis: StageData = {
  id: 'genitsaridis', editor: 'Θεοδόσης Γενιτσαρίδης', title: 'ΘΟΡΥΒΟΣ ΚΑΙ ΜΕΖΕΔΕΣ', mod,
  width: 192, height: 28, sea: 24, start: [5, 15],
  skin: { walker: 'ge-lemon', gull: 'ge-gull', quant: 'ge-plates', heavy: 'ge-plates', npc: 'ge-ed', power: 'ge-pick', terrain: 'own', sky: 'ge-sky', far: 'ge-far', mid: 'ge-mid', sea: 'ge-sea', clouds: 'ge-clouds', cloudTint: 0xffffff, rain: false },
  power: { kind: 'own', button: 'ΠΙΡΟΥΝΙ', found: 'ΤΟ ΠΙΡΟΥΝΙ!' }, assist: 'ΠΙΚΙΛΙΑ',
  solids: [[0, 17, 22, 11], [38, 17, 30, 11], [92, 17, 42, 11], [150, 17, 42, 11]],
  slabs: [[59.5, 13.4, 3], [120.5, 13.4, 3]], breaks: [], rivers: [], dice: [],
  enemies: [{ type: 'walker', x: 18, y: 17 }, { type: 'gull', x: 30, y: 7 }, { type: 'walker', x: 44, y: 17 }, { type: 'quant', x: 55, y: 8 }, { type: 'quant', x: 65, y: 8 }, { type: 'gull', x: 76, y: 6 }, { type: 'gull', x: 88, y: 8 }, { type: 'walker', x: 95, y: 17 }, { type: 'walker', x: 116, y: 17 }, { type: 'walker', x: 127, y: 17 }, { type: 'gull', x: 142, y: 6 }],
  records: [
    { x: 52.2, y: 7, cover: 'ge-reality', real: 'Black Sabbath · Master Of Reality' }, { x: 61, y: 12, cover: 'ge-aenima', real: 'Tool · Aenima' }, { x: 122, y: 12, cover: 'ge-panopticon', real: 'Isis · Panopticon' },
    { x: 104, y: 15.4, cover: 'ge-both', real: 'John Coltrane · Both Directions At Once: The Lost Album' }, { x: 80.2, y: 8, cover: 'ge-viva', real: 'Katatonia · Viva Emptiness' },
  ],
  hearts: [[20, 16], [41, 16], [66.5, 16], [93.5, 16], [111, 16], [132, 16], [151.5, 16]],
  checkpoints: [[39.5, 17], [58, 17], [67, 17], [94, 17], [112, 17], [133, 17], [153, 17]],
  signs: [
    { x: 7.5, y: 17, text: 'Δέκατη όγδοη στη λίστα. Κάτσε, πάρε κάτι.' }, { x: 20.6 - 1.6, y: 17, text: 'Το ΠΙΡΟΥΝΙ σε πάει στον μεζέ. Τον εχθρό τον φέρνει σε σένα.' }, { x: 43, y: 17, text: 'Μέσα στον μωβ καπνό κάτι σερβίρεται.' }, { x: 56.6, y: 17, text: 'Κλείνει το μάτι μόνο όταν του γυρνάς την πλάτη.' },
    { x: 65.4 - .8, y: 17, text: 'Μετά, τίποτα. Μόνο πιάτα.' }, { x: 100, y: 17, text: 'Τράβα και από τις δύο κατευθύνσεις.' }, { x: 113, y: 17 - 0, text: 'Ο πύργος βλέπει παντού, εκτός από την ομπρέλα.' }, { x: 154.6, y: 17, text: 'Όταν χτυπήσει κάτω, κάρφωσέ το.' },
  ],
  // Verbatim from "Τα καλύτερα άλμπουμ του 2026".
  posters: [
    { x: 11, y: 17, art: 'ge-verses', artist: 'Karnivool', album: 'In Verses', quote: 'Απίθανο προοδευτικό rock με τεράστια συναισθηματική ένταση' }, { x: 15.4, y: 17, art: 'ge-shadow', artist: 'Cult Of Luna', album: 'In The Shadow Of Your Shadow', quote: 'Τεράστιοι όγκοι ήχου, σκοτεινή ατμόσφαιρα και post-metal μεγαλείο.' },
    { x: 53.6, y: 17, art: 'ge-liminal', artist: 'Liminal Sky', album: "All Tomorrow's Darkness", quote: 'αναζητά την ένταση μέσα από τη μελωδία' }, { x: 63, y: 17, art: 'ge-converge', artist: 'Converge', album: 'Love Is Not Enough', quote: 'Η βία των Converge συναντά τη μελαγχολία' },
    { x: 96.2, y: 17, art: 'ge-piss', artist: 'Piss', album: 'You Made Me/Skin On Linen', quote: 'μετατρέπει το noise-rock σε πράξη αντίστασης. Σκίζει!' }, { x: 108, y: 17, art: 'ge-currency', artist: 'The Messthetics And James Brandon Lewis', album: 'Deface The Currency', quote: 'Εκρηκτικός αυτοσχεδιασμός, jazz ευφυΐα και post-hardcore νεύρο' },
    { x: 118, y: 17, art: 'ge-kassel', artist: 'Hesse Kassel', album: 'Morir Saltando', quote: 'Το δύσκολο δεν είναι να γράψεις έναν μεγάλο δίσκο. Είναι να τον ξεπεράσεις.' }, { x: 126, y: 17, art: 'ge-marrow', artist: 'Mastodon', album: 'Marrow Deep', quote: 'Η απώλεια γίνεται μουσική, το πένθος γίνεται τέχνη' },
    { x: 90 + 8, y: 17, art: 'ge-nine', artist: 'Russian Circles', album: 'Nine', quote: 'Λιγότερο post-rock, περισσότερο post-metal' }, { x: 131, y: 17, art: 'ge-krotalias', artist: 'Κροταλίας', album: 'Ενός Λεπτού Σιγή', quote: 'Ένα ελληνικό rock που δεν μασάει τα λόγια του.' },
  ],
  props: [{ x: 3, y: 17, kind: 'ge-line' }, { x: 41.8, y: 17, kind: 'ge-table' }, { x: 49.6, y: 17, kind: 'ge-table' }, { x: 114, y: 17, kind: 'ge-shade' }, { x: 130, y: 17, kind: 'ge-shade' }, { x: 122, y: 17, kind: 'ge-tower' }, { x: 152, y: 17, kind: 'ge-line' }],
  skies: [], chaos: ['ΣΤΗΝ ΥΓΕΙΑ ΜΑΣ', 'ΑΛΛΟ ΕΝΑ', 'ΘΟΡΥΒΩΔΕΣ!'], carvings: [], cave: [0, 0], bass: [13.2, 15.8],
  boss: { x0: 156, x1: 190, floor: 17, name: 'ΤΟ ΧΤΑΠΟΔΙ', kind: 'own', acts: ['ΑΠΡΟΒΛΕΠΤΟ', 'ΣΥΝΘΕΤΙΚΑ ΑΝΗΣΥΧΟ'] },
  // From the profile's own bio.
  ending: ['«αρκεί να είναι θορυβώδες, απρόβλεπτο και συνθετικά ανήσυχο.»', '«Ταξιδεύει, πίνει τσίπουρα, καλές μπύρες και γουστάρει τους καλούς μεζέδες.»', '«Δύσκολα θα τον βρεις σε κατάσταση ηχητικής ή γαστρονομικής νηφαλιότητας!»'],
}
