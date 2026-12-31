import type { StageData } from './types'
import type { Mod, Rules } from '../engine/mod'
import type { Foe, Spr, StageScene } from '../engine/StageScene'
import type { Pen } from '../engine/art'
import { held } from '../engine/input'
import * as audio from '../engine/audio'
import { canvas, poster, sheet, skyOf } from '../engine/art'
import { Fight, INK, T, editor, ground, hash, hills, mix, pool, puffs, skyline, song, throwAt } from '../engine/kit'

const _ = null
const covers: Record<string, (p: Pen) => void> = {
  'ck-linen': p => { p.r(1, 1, 16, 16, '#7a1c2c').r(4, 3, 10, 12, '#f0e8dc').r(6, 5, 2, 8, '#d8ccc0').r(11, 4, 1, 9, '#d8ccc0').r(7, 8, 4, 3, '#c23a4a') },
  'ck-station': p => { p.r(1, 1, 16, 16, '#d8c23a').r(3, 9, 12, 2, INK).r(3, 13, 12, 2, INK).r(5, 9, 2, 6, INK).r(11, 9, 2, 6, INK).disc(9, 5, 2, '#c23a3a') },
  'ck-goodbye': p => { p.r(1, 1, 16, 16, '#5a6a8a').r(1, 12, 16, 5, '#2a3450').r(8, 7, 2, 6, '#e8e0d0').disc(9, 6, 1, '#e8e0d0').line(10, 8, 13, 4, '#e8e0d0') },
  'ck-dopamine': p => { p.r(1, 1, 16, 16, '#1a0c2a').r(4, 4, 10, 10, '#ff4aa0').r(6, 6, 6, 6, '#1a0c2a').r(8, 8, 2, 2, '#6affea') },
  'ck-mirror': p => { p.r(1, 1, 16, 16, '#3a3a44').r(4, 3, 10, 12, '#a8b8c8').line(5, 13, 12, 4, '#e8f0f8', 2).r(6, 14, 7, 1, '#6a7888') },
}
const carArt = (body: string, dark: string) => (p: Pen) => p.r(14, 1, 36, 12, dark).r(17, 3, 14, 8, '#bfe0f0').r(34, 3, 13, 8, '#bfe0f0').r(2, 11, 62, 11, body).r(2, 11, 62, 2, '#ffffff').r(61, 14, 4, 4, '#ffe9a8').r(1, 14, 3, 4, '#ff4a4a').disc(15, 22, 5, INK).disc(51, 22, 5, INK).disc(15, 22, 2, '#a8a8b8').disc(51, 22, 2, '#a8a8b8')

const mod: Mod = {
  badge(s) {
    for (const k in covers) sheet(s, 'cover-' + k, 18, 18, [covers[k]])
    editor(s, 'ck-ed', '#c2407a', '#8a2858', '#1a1a2a', (p, b) => p.r(8, 5 + b, 4, 9, '#2a2a38').r(28, 5 + b, 4, 9, '#2a2a38').r(11, 1 + b, 18, 2, '#2a2a38').r(9, 7 + b, 2, 5, '#6affea').r(14, 20 + b, 4, 4, '#ffe2a0').line(28, 20 + b, 33, 25 + b, '#c2407a', 4).r(29, 24 + b, 10, 7, '#3a3a4c').r(31, 26 + b, 6, 2, '#6affea').r(31, 29 + b, 2, 1, '#ff4aa0'))
    skyOf(s, 'ck-sky', [[16, 12, 38], [52, 26, 84], [128, 48, 112], [232, 108, 120]], p => { for (let i = 0; i < 70; i++) p.r(hash(i, 841) * 480, hash(i, 842) * 110, 1, 1, i % 4 ? '#b8a8e8' : '#ffffff'); p.disc(96, 58, 17, '#f0e0ff').disc(102, 53, 15, '#2c1a52') })
    skyline(s, 'ck-far', '#3a2058', '#6a3c8a', x => 84 + Math.floor(hash(Math.floor(x / 22), 851) * 7) * 12, (p, y) => { for (let x = 4; x < 508; x += 7) for (let k = y(x) + 8; k < 246; k += 10) if (Math.floor(x / 22) === Math.floor((x + 3) / 22) && hash(x, k + 852) > .62) p.r(x, k, 3, 4, hash(x, k) > .5 ? '#ffc86a' : '#ff8ab0') })
  },
  art(s) {
    skyline(s, 'ck-mid', '#1c1030', '#3a2058', hills(44, 8, 3), (p, y) => { for (let i = 0; i < 4; i++) { const x = 40 + i * 128, b = y(x); p.r(x, b - 92, 3, 100, '#1c1030').r(x, b - 94, 26, 3, '#1c1030').r(x + 18, b - 91, 10, 3, '#ffc86a'); for (let k = 0; k < 70; k++) { p.g.globalAlpha = .16 * (1 - k / 70); p.r(x + 22 - k * .3, b - 88 + k, 3 + k * .6, 1, '#ffc86a') } p.g.globalAlpha = 1 } })
    pool(s, 'ck-sea', [36, 30, 54], [12, 8, 24], '#ff8a5a', 861); puffs(s, 'ck-clouds', '#4a2a6a', '#6a3c88', 871)
    sheet(s, 'ck-radio', 30, 20, [p => p.r(2, 6, 26, 13, '#3a3a4c').r(2, 6, 26, 2, '#6a6a80').r(10, 9, 13, 4, '#6affea').disc(6, 12, 2, '#ff4aa0').disc(25, 12, 1, '#ffe2a0').r(11, 15, 11, 1, '#8a8aa0').line(24, 6, 28, 1, '#a8a8b8')])
    canvas(s, 'ck-haze', 16, 16, p => { p.r(0, 0, 16, 16, '#8a5ab8'); for (let i = 0; i < 26; i++) p.r(hash(i, 881) * 14, hash(i, 882) * 16, 3, 1, i % 2 ? '#d8a0f0' : '#6affea') })
    sheet(s, 'ck-car', 66, 28, [carArt('#c23a4a', '#7a1c2c')]); sheet(s, 'ck-car2', 66, 28, [carArt('#3a7ab8', '#1c3a6a')])
    sheet(s, 'ck-cone', 26, 28, [0, 1].map(k => (p: Pen) => { for (let y = 0; y < 18; y++) p.r(13 - 2 - y * .4, 3 + y, 4 + y * .8, 1, Math.floor(y / 5) % 2 ? '#fff4e0' : '#ff7a2a'); p.r(3, 20, 20, 3, '#d85a1a').r(9, 12, 3, 3, INK).r(14, 12, 3, 3, INK).r(7 - k * 2, 23, 3, 4, '#3a3a4c').r(16 + k * 2, 23, 3, 4, '#3a3a4c') }))
    sheet(s, 'ck-mute', 30, 22, [0, 1].map(k => (p: Pen) => { p.r(6, 8, 5, 6, '#c8c8d8'); for (let i = 0; i < 7; i++) p.r(11 + i, 8 - i, 1, 6 + i * 2, '#a8a8c0'); p.line(21, 6, 27, 15, '#ff4a4a', 2).line(27, 6, 21, 15, '#ff4a4a', 2).r(1, k ? 4 : 13, 6, 3, '#5a5a78').r(17, k ? 18 : 1, 5, 2, '#5a5a78') }))
    sheet(s, 'ck-light', 32, 32, [0, 1].map(k => (p: Pen) => p.r(8, 1, 16, 30, '#2a2a38').r(8, 1, 3, 30, '#4a4a60').disc(16, 7, 3, k ? '#ff3a2a' : '#5a1c1c').disc(16, 16, 3, '#6a5a1c').disc(16, 25, 3, k ? '#1c4a2a' : '#3ae87a')))
    sheet(s, 'ck-barrier', 16, 16, [p => { p.r(0, 0, 16, 16, '#f0e8dc'); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if ((x + y) % 16 < 8) p.r(x, y, 1, 1, '#d83a3a'); p.r(0, 0, 16, 1, INK).r(0, 15, 16, 1, INK) }], false)
    sheet(s, 'ck-puff', 22, 20, [0, 1].map(k => (p: Pen) => p.disc(8, 12, 6, '#6a6478').disc(15 - k, 9 + k * 2, 5, '#8a8498').disc(7 + k, 8, 3, '#a8a2b4')))
    // The truck. It never brakes for a song.
    sheet(s, 'ck-truck', 124, 66, [0, 1, 2].map(k => (p: Pen) => {
      p.r(2, 4, 78, 46, '#8a94a8').r(2, 4, 78, 4, '#c8d0e0').r(2, 44, 78, 6, '#4a5268'); for (let x = 10; x < 78; x += 12) p.r(x, 10, 1, 32, '#6a7488')
      p.r(82, 12, 34, 38, '#c23a3a').r(82, 12, 34, 3, '#ff8a7a').r(96, 17, 18, 13, k === 2 ? '#4a5268' : '#bfe0f0').r(112, 36, 8, 14, '#d8dce8').r(114, 32, 6, 6, k === 1 ? '#ffffff' : '#ffe9a8').r(84, 2, 4, 12, '#5a6478')
      if (k === 2) p.line(98, 18, 110, 29, '#fff').line(106, 18, 102, 30, '#fff').disc(116, 26, 4, '#8a8498').disc(120, 20, 3, '#a8a2b4'); else p.r(100, 20, 4, 5, INK).r(108, 20, 4, 5, INK).line(97, 17, 104, 20, INK, 2)
      for (const x of [16, 34, 66, 100]) p.disc(x, 55, 9, INK).disc(x, 55, 4, '#a8a8b8')
    }))
    const props: Record<string, [number, number, (p: Pen) => void]> = {
      wreck: [66, 28, carArt('#7a7488', '#3a3448')],
      sheets: [60, 40, p => { p.r(2, 4, 2, 36, '#6a4a3a').r(56, 4, 2, 36, '#6a4a3a').line(3, 5, 57, 5, '#c8b8a8'); for (const x of [8, 25, 41]) { p.r(x, 6, 13, 24, '#f0e8dc').r(x + 3, 7, 1, 22, '#c8bcae').r(x + 9, 7, 1, 20, '#c8bcae') } p.r(28, 14, 5, 4, '#c23a4a') }],
      station: [62, 58, p => { p.r(8, 26, 3, 32, '#5a5a70').r(50, 26, 3, 32, '#5a5a70').r(2, 2, 58, 26, '#d8c23a').r(4, 4, 54, 22, '#1a1a28'); for (let i = 0; i < 5; i++) p.r(8 + i * 10, 13, 6, 2, '#d8c23a').r(8 + i * 10, 18, 6, 2, '#d8c23a') }],
      stop: [30, 48, p => p.r(14, 12, 2, 36, '#8a94a8').disc(15, 8, 7, '#3a7ab8').r(12, 5, 7, 6, '#fff').r(4, 34, 9, 14, '#2a3450').disc(8, 30, 4, '#c8b0a0').line(4, 36, 0, 26, '#2a3450', 2)],
      lamp: [34, 78, p => p.r(4, 6, 3, 72, '#4a4a60').r(4, 4, 24, 3, '#4a4a60').r(20, 7, 10, 3, '#ffc86a')],
      chamber: [62, 70, p => { p.r(2, 2, 58, 66, '#1a0c2a').r(2, 2, 58, 2, '#ff4aa0').r(2, 2, 2, 66, '#ff4aa0').r(58, 2, 2, 66, '#6affea').r(2, 66, 58, 2, '#6affea').r(20, 60, 22, 6, '#4a3a6a'); for (let i = 0; i < 6; i++) p.r(23 + i * 3, 58, 2, 3, '#6affea') }],
      rear: [58, 40, p => p.r(27, 0, 4, 12, '#3a3a4c').r(2, 10, 54, 26, '#2a2a38').r(5, 13, 48, 20, '#7a8aa8').line(8, 31, 24, 14, '#c8d8e8', 2).r(38, 20, 8, 8, '#5a6a88')],
    }
    for (const k in props) sheet(s, 'prop-ck-' + k, props[k][0], props[k][1], [props[k][2]])
    const ps: Record<string, (p: Pen) => void> = {
      usona: p => { p.r(0, 0, 20, 20, '#3a4a5a').r(4, 5, 12, 15, '#c8a06a'); for (let i = 0; i < 9; i++) p.r(6 + (i % 3) * 3, 7 + Math.floor(i / 3) * 4, 2, 2, i === 4 ? '#ffe9a8' : '#3a2a2a') },
      helas: p => { p.r(0, 0, 20, 20, '#e8e8f0').r(3, 3, 14, 14, INK).disc(10, 10, 4, '#e8e8f0').disc(12, 9, 3, INK) },
      killing: p => { p.r(0, 0, 20, 20, '#2a2a30').line(3, 17, 10, 4, '#a8a8a0', 2).line(10, 4, 16, 17, '#a8a8a0', 2).disc(10, 13, 2, '#c23a3a') },
      horse: p => { p.r(0, 0, 20, 20, '#e8a03a').r(5, 8, 9, 5, '#3a1c20').r(12, 4, 3, 6, '#3a1c20').r(5, 13, 2, 5, '#3a1c20').r(11, 13, 2, 5, '#3a1c20').r(15, 4, 3, 2, '#3a1c20') },
      peat: p => { p.r(0, 0, 20, 20, '#4a5a4a').disc(10, 9, 5, '#d8c8a8').r(8, 11, 5, 3, INK).r(4, 16, 13, 4, '#2a342a') },
      inferno: p => { p.r(0, 0, 20, 20, '#5a1c10'); for (let i = 0; i < 5; i++) p.disc(10, 18 - i * 3, 7 - i, ['#7a2a14', '#a83a18', '#d85a20', '#f08a30', '#ffd080'][i]) },
      currency: p => { p.r(0, 0, 20, 20, '#8ab08a').r(2, 5, 16, 10, '#c8dcc0').disc(10, 10, 3, '#4a7a5a').line(3, 4, 17, 16, '#c23a3a', 2) },
      backen: p => { p.r(0, 0, 20, 20, '#1a1a20'); for (let i = 0; i < 14; i++) p.line(hash(i, 5) * 18, hash(i, 6) * 18, hash(i, 7) * 18, hash(i, 8) * 18, i % 3 ? '#8a8a98' : '#ff8a3a') },
      dark: p => { p.r(0, 0, 20, 20, '#c8a070').disc(10, 9, 5, '#1a1218').r(4, 14, 12, 6, '#1a1218').r(9, 8, 3, 3, '#e8c8a8') },
      romance: p => { p.r(0, 0, 20, 20, '#1a0c2a').r(3, 3, 14, 14, '#ff4aa0').r(5, 5, 10, 10, '#1a0c2a').r(7, 7, 6, 6, '#6affea') },
    }
    for (const k in ps) poster(s, 'ck-' + k, ps[k])
  },
  terrain(p, d, ox, CW) {
    ground(p, d, ox, CW, {
      block(p, x, y, bx, dy) { const n = hash(bx / 8, dy / 8 + 3); p.r(x, y, 8, 8, mix([64 + n * 10, 58 + n * 10, 84 + n * 10], [18, 12, 32], Math.min(1, dy / 120))); if (n > .8) p.r(x + 3, y + 3, 2, 1, '#2a2040') },
      cap(p, x, y, bx) { p.r(x, y, 8, 5, '#2c2840').r(x, y, 8, 1, '#8a80a8'); if (Math.floor(bx / 16) % 3) p.r(x, y + 2, 8, 1, '#ffd86a') },
      slab(p, x, y, w) { p.r(x, y, w, 6, '#5a5a78').r(x, y, w, 2, '#a8a8c8').r(x + 3, y + 6, 3, 4, '#3a3a50').r(x + w - 6, y + 6, 3, 4, '#3a3a50') },
    })
  },
  songs: {
    calmroad: song({ bar: 8, lv: [.03, .02], hat: 'x.x.x.x.', low: [[33, _, _, 33, _, _, 40, _], [29, _, _, 29, _, _, 36, _]], pad: [[57, 60, 64, 71], [53, 57, 60, 67]], lead: [[76, _, _, _, 74, _, 71, _], [72, _, _, _, 71, _, 67, _]], late: true }),
    // Rage: a short, fast punk song. Vulnerability: the same chords, slow and blurred.
    rage: song({ bar: 8, kick: 'X.xX..xX', snare: '..X..X..', hat: 'XxXxXxXx', loud: true, vol: .08, voice: 'square', long: .9, late: true, low: [[33, 33, 33, 33, 36, 36, 36, 36], [31, 31, 31, 31, 28, 28, 31, 32]], lead: [[69, _, 69, 72, _, 69, 67, _], [67, _, 67, 71, _, 67, 64, _]] }),
    haze: { ...song({ bar: 8, lv: [.07, 0], kick: 'x...x...', snare: '....x...', low: [[33, _, _, _, 33, _, _, _], [36, _, _, _, 36, _, _, _], [31, _, _, _, 31, _, _, _], [28, _, _, _, 28, _, _, _]], pad: [[57, 64, 71, 72], [60, 64, 67, 74], [55, 62, 69, 71], [52, 59, 66, 67]], pads: 'sawtooth', lead: [[76, _, _, 79, _, _, 74, _], [_, _, 72, _, _, _, 71, _], [74, _, _, 71, _, _, 69, _], [_, _, 67, _, _, _, _, _]], long: 4, vol: .08 }) },
    truck1: song({ bar: 8, kick: 'X.X.X.X.', snare: '..X...X.', hat: 'xxxxxxxx', loud: true, low: [[33, 33, _, 33, 33, _, 34, 34], [33, 33, _, 33, 31, _, 28, 28]] }),
    truck2: song({ bar: 8, kick: 'X.xXX.xX', snare: '..X...X.', hat: 'XxXxXxXx', loud: true, vol: .09, low: [[33, 33, 33, 34, 33, 33, 36, 34], [33, 33, 33, 31, 29, 29, 28, 28]], lead: [[81, _, 80, _, 81, _, 76, _], [77, _, 76, _, 74, _, 71, _]] }),
    truck3: song({ bar: 8, kick: 'XxXxXxXx', snare: '.X.X.X.X', hat: 'XXXXXXXX', loud: true, vol: .09, low: [[33, 33, 34, 34, 33, 33, 39, 39], [36, 36, 35, 35, 34, 34, 28, 28]], lead: [[81, 80, 81, 84, 81, 80, 76, 77], [79, _, 78, _, 77, _, 76, _]] }),
  },
  rules: s => new Radio(s),
  help(s, seen) { audio.sfx.record(); s.inv = 5; s.hp = Math.min(5, s.hp + 1); for (const e of seen) if (e.type === 'quant') s.blind(e, 4); else { s.hitFoe(e); if (e.s.active) s.hitFoe(e) } },
}

/** The loop of road, in tiles: leaving it without changing the station brings you back. */
const LOOP = [109, 122, 10], RAGE = 1
class Radio implements Rules {
  mode = -1; veil: Phaser.GameObjects.Rectangle; tag: Phaser.GameObjects.Text; haze: { o: Phaser.GameObjects.TileSprite; b: Phaser.Physics.Arcade.StaticBody }[]; cars: { s: Spr; x0: number; x1: number; v: number }[]
  loops = 0; free = false; out = false; f?: Fight; dir = -1; again = 0
  constructor(public s: StageScene) {
    this.veil = s.add.rectangle(0, 0, 480, 270, 0xff2a5a, 0).setOrigin(0).setScrollFactor(0).setDepth(18)
    this.tag = s.add.text(100, 25, '', { fontFamily: "'Press Start 2P', monospace", fontSize: '8px', color: '#ffffff' }).setScrollFactor(0).setDepth(31)
    this.haze = [[52, 8, 2, 9], [150, 11, 1.5, 6], [157.5, 11, 1.5, 6]].map(([x, y, w, h]) => { const o = s.add.tileSprite(x * T, y * T, w * T, h * T, 'ck-haze').setOrigin(0).setDepth(5); s.physics.add.existing(o, true); s.physics.add.collider(s.p, o); return { o, b: o.body as Phaser.Physics.Arcade.StaticBody } })
    this.cars = [[75.5, 81, 46], [84, 89, 54], [92, 97, 46]].map(([x0, x1, v], i) => { const c = s.physics.add.sprite((x0 + 2) * T, 17.2 * T + 8, i % 2 ? 'ck-car2' : 'ck-car').setDepth(3) as Spr; c.body.setSize(60, 18).setOffset(3, 4); s.platform(c); s.physics.add.collider(s.p, c); c.setVelocityX(v); return { s: c, x0: x0 * T, x1: x1 * T, v } })
  }
  sound() { audio.sfx.light(this.mode !== RAGE) }
  use() {
    const { s } = this; s.bassCd = .22; this.mode = this.mode === RAGE ? 0 : RAGE; this.sound(); this.free = true
    s.pop(s.p.x, s.p.y - 24, this.mode ? 'ΟΡΓΗ' : 'ΕΥΑΛΩΤΟΤΗΤΑ', this.mode ? '#ff6a7a' : '#b8a0ff'); this.show()
  }
  show() { this.veil.setFillStyle(this.mode ? 0xff2a5a : 0x9a6aff, this.mode < 0 ? 0 : this.mode ? .1 : .2); this.tag.setText(this.mode < 0 ? '' : this.mode ? 'ΟΡΓΗ' : 'ΕΥΑΛΩΤΟΤΗΤΑ').setColor(this.mode ? '#ff8a9a' : '#c8b8ff') }
  fast() { return this.mode === RAGE && Math.abs(this.s.p.body.velocity.x) > 135 }
  touch(e: Foe) { if (e.type === 'quant' || !this.fast()) return false; this.s.pop(e.s.x, e.s.y - 14, 'ΜΠΑΜ!', '#ff8a9a'); this.s.hitFoe(e); if (e.s.active) this.s.hitFoe(e); return true }
  locked(i: number) { return i === 1 ? this.loops < 2 : i === 4 ? this.s.face > 0 : false }
  update(dt: number) {
    const { s } = this, p = s.p, b = p.body; if (s.hasBass && this.mode < 0) { this.mode = RAGE; this.show() }
    s.run = this.mode < 0 ? 132 : this.mode ? 180 : 120
    if (this.mode === 0 && !s.busy && b.velocity.y > 48 && held.jump) b.setVelocityY(48)
    for (const c of this.cars) { const v = c.s.body.velocity.x; if (c.s.x - 32 < c.x0 && v < 0 || c.s.x + 32 > c.x1 + 64 && v > 0) c.s.setVelocityX(-v); c.s.setFlipX(c.s.body.velocity.x < 0) }
    for (const h of this.haze) { h.o.tilePositionY += dt * 14; const inside = b.right > h.b.left && b.left < h.b.right; h.b.enable = this.mode !== 0 && !(inside && b.bottom > h.b.top); h.o.setAlpha(this.mode === 0 ? .28 : .85) }
    if (this.fast()) {
      const at = p.x + Math.sign(b.velocity.x) * 14, near = (s.breaks.getChildren().slice() as Phaser.GameObjects.Sprite[]).filter(k => Math.abs(k.x - at) < 16 && Math.abs(k.y - p.y) < 120)
      if (near.length) { audio.sfx.crack(); s.cameras.main.shake(120, .006); s.pop(p.x, p.y - 26, 'ΜΠΑΜ!', '#ff8a9a'); for (const k of near) { s.burst(k.x, k.y, 0xd83a3a, 4); k.destroy() } }
    }
    // The chamber's fan holds up whoever lets it.
    if (this.mode === 0 && !s.busy && p.x > 152 * T && p.x < 157 * T && p.y > 10 * T && b.bottom < 17.2 * T) { b.setVelocityY(Math.max(-90, b.velocity.y - dt * 1500)); s.rising = false }
    const x = p.x / T; if (x > LOOP[1] + 1) this.out = true; else if (x < LOOP[0]) this.free = false; else if (x > LOOP[1] && !this.free && !this.out) { p.body.reset(p.x - LOOP[2] * T, p.y); s.cameras.main.scrollX -= LOOP[2] * T; this.loops++; p.setVelocityX(s.run); audio.sfx.voice(); if (this.loops === 2) audio.sfx.record() }
  }
  song() { return this.s.bossState === 'fight' ? 'truck' + ((this.s.boss?.phase ?? 0) + 1) : this.mode < 0 ? 'calmroad' : this.mode ? 'rage' : 'haze' }
  startBoss() { this.f = new Fight(this.s, 'ck-truck', 72, 104, 54); this.dir = -1; this.f.spr.setFlipX(true) }
  resetBoss() { this.f!.again(); this.dir = -1; this.f!.spr.setFlipX(true).setFrame(0) }
  bossStep(step: number, bar: number) {
    const f = this.f!, { s } = this, b = f.b, { floor, x0, x1 } = s.d.boss; if (s.busy) return
    if (f.state === 'idle' && f.wait <= 0 && step === 0) { f.state = 'horn'; f.t = 0; b.s.setFrame(1); audio.sfx.bass() }
    if (b.phase >= 1 && step === 4 && bar % 2 && f.state !== 'crash') throwAt(s, 'ck-light', 'drop', Math.max((x0 + 2) * T, Math.min((x1 - 1) * T, s.p.x)), (floor - 11) * T, 0, 0, 14, 28)
  }
  updateBoss(dt: number) {
    const f = this.f!, { s } = this, k = f.spr, b = f.b
    if (f.state === 'horn') { k.setX(k.x + Math.sin(s.clock * 70) * .8); if (f.t > .75) { f.state = 'go'; audio.sfx.zap() } }
    else if (f.state === 'go') {
      f.vx = Math.min(300 + b.phase * 45, f.vx + dt * 420); k.setVelocityX(f.vx * this.dir); if (Math.floor(s.clock * 14) % 3 === 0) s.burst(k.x - this.dir * 56, k.y + 18, 0x8a8498, 1)
      if (this.dir < 0 ? k.x < f.left : k.x > f.right) { k.setVelocity(0, 0); f.vx = 0; f.state = 'crash'; f.t = 0; f.open = 2.6; k.setFrame(2); audio.sfx.boom(); s.cameras.main.shake(260, .012); if (b.phase > 1) for (const d of [-1, 1]) throwAt(s, 'ck-puff', 'wave', k.x + d * 50, f.floor - 9, d * 130, 0, 12, 11, 3) }
    } else if (f.state === 'crash') {
      // Stalled: discs work, but running into it in a rage works better.
      if (this.fast() && s.physics.overlap(s.p, k) && this.again <= 0) { f.hit(9); this.again = .5; s.pop(k.x, k.y - 40, 'ΜΠΑΜ!', '#ff8a9a'); audio.sfx.slam(); s.cameras.main.shake(140, .008); s.stun = .28; s.p.setVelocity(Math.sign(s.p.x - k.x) * 190, -190); s.inv = Math.max(s.inv, .5) }
      if (f.open <= 0) { f.state = 'idle'; f.wait = .5; this.dir *= -1; k.setFlipX(this.dir < 0).setFrame(0) }
    }
    this.again -= dt; f.tick(dt, f.state === 'crash', f.state === 'crash')
  }
}

export const karagiannaki: StageData = {
  id: 'karagiannaki', editor: 'Χαρά Καραγιαννάκη - Μιχάλογλου', title: 'ΤΟ ΠΙΣΩ ΚΑΘΙΣΜΑ', mod, five: 'Οι 5 πρώτοι της λίστας της για το 2026',
  width: 216, height: 26, sea: 23, start: [4, 15],
  skin: { walker: 'ck-cone', gull: 'ck-mute', quant: 'ck-light', heavy: 'ck-light', npc: 'ck-ed', power: 'ck-radio', terrain: 'own', sky: 'ck-sky', far: 'ck-far', mid: 'ck-mid', sea: 'ck-sea', clouds: 'ck-clouds', block: 'ck-barrier', cloudTint: 0xffffff, rain: false },
  power: { kind: 'own', button: 'ΣΤΑΘΜΟΣ', found: 'ΤΟ ΡΑΔΙΟΦΩΝΟ!' }, assist: 'ΜΙΑ ΠΑΡΑΓΓΕΛΙΑ',
  solids: [[0, 17, 34, 9], [44, 17, 30, 9], [63, 11, 8, 2], [101, 17, 28, 9], [142, 17, 74, 9], [150, 10, 9, 1]],
  slabs: [[124, 13.5, 3.5], [135, 17.6, 2.4], [185, 13.3, 5], [196, 13.3, 5]],
  breaks: [[26, 10, 1, 7], [59, 10, 1, 7], [63, 13, 1, 4], [70, 13, 1, 4]], rivers: [], dice: [],
  enemies: [{ type: 'walker', x: 21, y: 17 }, { type: 'gull', x: 39, y: 11 }, { type: 'walker', x: 48, y: 17 }, { type: 'walker', x: 56, y: 17 }, { type: 'gull', x: 80, y: 11 }, { type: 'gull', x: 95, y: 11 }, { type: 'walker', x: 105, y: 17 }, { type: 'gull', x: 133, y: 12 }, { type: 'walker', x: 147, y: 17 }, { type: 'quant', x: 161.5, y: 9 }, { type: 'walker', x: 171, y: 17 }],
  records: [
    { x: 66.5, y: 15.4, cover: 'ck-linen', real: 'Piss · You Made Me/Skin On Linen' }, { x: 116, y: 13.8, cover: 'ck-station', real: 'Station Model Violence · Station Model Violence' }, { x: 138.5, y: 12.6, cover: 'ck-goodbye', real: "The Twilight Sad · It's The Long Goodbye" },
    { x: 154.5, y: 12, cover: 'ck-dopamine', real: 'Fontaines D.C. · Dopamine Chamber' }, { x: 166, y: 15.6, cover: 'ck-mirror', real: 'Interpol · This Mirror Weighs A Ton' },
  ],
  hearts: [[31, 16], [61.5, 16], [73, 16], [128, 16], [144, 16], [175, 16]],
  checkpoints: [[45, 17], [102, 17], [143, 17], [169, 17]],
  signs: [
    { x: 7, y: 17, text: 'Δέκατη στη λίστα. Στο πίσω κάθισμα κάνεις εσύ τις παραγγελίες.' },
    { x: 18, y: 17, text: 'Στην ΟΡΓΗ τρέχεις και σπας τις μπάρες. Πάρε φόρα.' },
    { x: 31.5, y: 17, text: 'Στην ΕΥΑΛΩΤΟΤΗΤΑ κράτα το άλμα και αιωρείσαι. Η ομίχλη σε αφήνει να περάσεις.' },
    { x: 104, y: 17, text: 'Ο ίδιος δρόμος, ξανά και ξανά. Άκου δυο γύρους και μετά άλλαξε σταθμό.' },
    { x: 122.8, y: 17, text: 'Οι μεγάλοι αποχαιρετισμοί θέλουν ύψος.' },
    { x: 146.5, y: 17, text: 'Στον θάλαμο ο αέρας σε σηκώνει, αν τον αφήσεις.' }, { x: 163, y: 17, text: 'Στον καθρέφτη φαίνεται μόνο ό,τι αφήνεις πίσω σου.' },
    { x: 177, y: 17, text: 'Η νταλίκα δεν φρενάρει. Ανέβα ψηλά, άφησέ την να τρακάρει και πέσε πάνω της με οργή.' },
  ],
  // Verbatim from "Τα καλύτερα άλμπουμ του 2026".
  posters: [
    { x: 11, y: 17, art: 'ck-usona', artist: 'Protomartyr', album: 'Hotel Usona', quote: 'Η δυτική κατάρρευση και δυσφορία χρειάζεται τους βάρδους της.' },
    { x: 23.5, y: 17, art: 'ck-helas', artist: 'Nuits Blanches', album: 'Hélas', quote: 'Aπό τις φετινές αδυναμίες που ανυπόμονα αναμένουμε να ακουστούν live σε κάποιο συναυλιακό υπόγειο.' },
    { x: 47, y: 17, art: 'ck-peat', artist: 'Radie Peat', album: 'No Human Tongue Can Tell', quote: 'Το οικείο είναι και οδυνηρό.' },
    { x: 57, y: 17, art: 'ck-backen', artist: 'Backengrillen', album: 'Backengrillen', quote: 'Επιβεβαιώνει ότι στις καταιγίδες αναπνέουμε καλύτερα.' },
    { x: 72, y: 17, art: 'ck-horse', artist: 'Cor de Lux', album: 'Year Of The Horse', quote: 'αφήνονται να τους παρασύρει η δίνη του διπόλου ανάμεσα στην μελωδικότητα και τη δυσαρμονία' },
    { x: 106.8, y: 17, art: 'ck-inferno', artist: 'Boards Of Canada', album: 'Inferno', quote: 'Ίσως για να φανταστούμε το μέλλον.' },
    { x: 127, y: 17, art: 'ck-romance', artist: 'Fontaines D.C.', album: 'Dopamine Chamber', quote: 'Λίγοι μεταβολίζουν μουσικά το υπαρξιακό βάρος της γενιάς τους' },
    { x: 148.7, y: 17, art: 'ck-killing', artist: 'Emma Ruth Rundle', album: 'These Killing Times', quote: 'Ο δίσκος που συμπύκνωσε φέτος όλη την ομορφιά της αναζήτησης του ανθρώπινου.' },
    { x: 172, y: 17, art: 'ck-currency', artist: 'The Messthetics And James Brandon Lewis', album: 'Deface The Currency', quote: 'Ικανό να σε στρέψει στη jazz δίχως επιστροφή.' },
    { x: 174, y: 17, art: 'ck-dark', artist: 'Chelsea Wolfe', album: 'The Dark', quote: 'αγκαλιάζει την ευαλωτότητα της' },
  ],
  props: [{ x: 14.5, y: 17, kind: 'ck-wreck' }, { x: 67, y: 17, kind: 'ck-sheets' }, { x: 111, y: 17, kind: 'ck-station' }, { x: 121, y: 17, kind: 'ck-station' }, { x: 116, y: 17, kind: 'ck-lamp' }, { x: 126, y: 17, kind: 'ck-lamp' }, { x: 106, y: 17, kind: 'ck-lamp' }, { x: 136.2, y: 17.6, kind: 'ck-stop' }, { x: 154.5, y: 17, kind: 'ck-chamber' }, { x: 166, y: 14.4, kind: 'ck-rear' }],
  skies: [], chaos: ['ΣΩΠΑΣΕ', 'ΕΦΥΓΕ', 'ΕΣΠΑΣΕ'], carvings: [], cave: [0, 0], bass: [14.5, 15.2],
  boss: { x0: 180, x1: 214, floor: 17, name: 'Η ΝΤΑΛΙΚΑ', kind: 'own', acts: ['ΠΑΤΑΕΙ ΓΚΑΖΙ', 'ΧΩΡΙΣ ΦΡΕΝΑ'] },
  // From the profile's own bio.
  ending: ['«Μεγαλώνοντας, βρήκε το μουσικό της «δωμάτιο» κάπου ανάμεσα στο punk, το post-punk και το shoegaze»', '«η σπουδαία τέχνη κινείται μεταξύ οργής και ευαλωτότητας»', '«Μερικές φορές γίνεται δυσάρεστη, αλλά παραμένει αφοσιωμένα ειλικρινής.»'],
}
