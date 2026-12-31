import type { StageData } from './types'
import type { Mod, Rules } from '../engine/mod'
import type { Spr, StageScene } from '../engine/StageScene'
import type { Pen } from '../engine/art'
import * as audio from '../engine/audio'
import { canvas, poster, sheet, skyOf } from '../engine/art'
import { Fight, INK, T, editor, ground, hash, pool, puffs, skyline, song, throwAt } from '../engine/kit'

const _ = null
const covers: Record<string, (p: Pen) => void> = {
  'mu-appetite': p => { p.r(1, 1, 16, 16, '#1c4a2a').disc(9, 8, 6, '#e8503a').line(3, 8, 9, 10, '#fff', 2).line(15, 8, 9, 10, '#fff', 2).r(5, 9, 9, 2, INK).line(9, 13, 9, 17, '#5ab04a', 2) },
  'mu-justice': p => { p.r(1, 1, 16, 16, '#c8c4b8').line(9, 2, 9, 15, '#6a665a', 2).line(3, 7, 15, 4, '#6a665a', 2).r(1, 11, 5, 2, '#6a665a').r(13, 8, 4, 2, '#6a665a').r(5, 15, 9, 2, '#6a665a') },
  'mu-mule': p => { p.r(1, 1, 16, 16, '#e8a04a').line(1, 17, 9, 8, '#6a4a3a', 3).line(17, 17, 9, 8, '#6a4a3a', 3).r(6, 4, 7, 4, '#4a3a34').line(12, 4, 13, 0, '#4a3a34', 2).line(10, 4, 10, 1, '#4a3a34', 2) },
  'mu-noise': p => { p.r(1, 1, 16, 16, '#1c1c24').r(5, 4, 8, 12, '#4a4a58').disc(9, 7, 2, '#c8c8d0').disc(9, 12, 3, '#c8c8d0').line(2, 5, 2, 14, '#8a8a9a').line(16, 5, 16, 14, '#8a8a9a') },
  'mu-roots': p => { p.r(1, 1, 16, 7, '#8ac0d8').r(1, 8, 16, 9, '#4a2e20').line(9, 2, 9, 9, '#8a5a34', 3).disc(9, 3, 3, '#4a9a4a').line(9, 9, 3, 16, '#d89a5a', 2).line(9, 9, 15, 16, '#d89a5a', 2).line(9, 9, 9, 16, '#d89a5a') },
}

const mod: Mod = {
  badge(s) {
    for (const k in covers) sheet(s, 'cover-' + k, 18, 18, [covers[k]])
    editor(s, 'mu-ed', '#2c4a6a', '#1c2c40', '#3a2c24', (p, b) => { p.r(14, 26 + b, 12, 10, '#f4ecd6'); for (let i = 0; i < 4; i++) p.r(16, 28 + b + i * 2, 8 - i, 1, INK); p.line(28, 24 + b, 32, 32 + b, '#e83a3a', 2) })
    skyOf(s, 'mu-sky', [[34, 60, 104], [86, 122, 150], [220, 168, 130], [255, 220, 150]], p => { p.disc(330, 176, 34, '#fff4c8').disc(330, 176, 26, '#ffffff'); for (let i = 0; i < 26; i++) p.r(hash(i, 2101) * 480, hash(i, 2102) * 70, 1, 1, '#fff') })
    // Orchards on the hills: every tree carries records.
    skyline(s, 'mu-far', '#4a7a80', '#7aa898', x => 40 + Math.sin(x / 512 * Math.PI * 2) * 18, (p, y) => { for (let i = 0; i < 12; i++) { const x = 16 + i * 42; p.r(x, y(x) - 20, 3, 24, '#3a6068').disc(x + 1, y(x) - 26, 13, '#3f7078'); for (const [a, b] of [[-6, -28], [4, -32], [6, -21]]) p.disc(x + a, y(x) + b, 2.5, '#2a4a54') } })
  },
  art(s) {
    skyline(s, 'mu-mid', '#2a5a4a', '#4a8a5a', x => 16 + Math.sin(x / 512 * Math.PI * 6) * 6, (p, y) => { for (let i = 0; i < 14; i++) { const x = 8 + i * 36; p.r(x, y(x) - 8, 2, 12, '#c8b88a').line(x, y(x) - 5, x + 36, y(x + 36) - 5, '#c8b88a') } })
    pool(s, 'mu-sea', [74, 126, 140], [34, 70, 96], '#fff4c8', 2111); puffs(s, 'mu-clouds', '#e8b898', '#fff0d8', 2115)
    sheet(s, 'mu-seed', 24, 24, [p => p.disc(12, 14, 8, '#1c1c24').disc(12, 14, 3, '#ffb03a').line(12, 7, 12, 1, '#5ab04a', 2).line(12, 3, 17, 1, '#7ad05a', 3)])
    canvas(s, 'mu-crown', 56, 34, p => { for (const [x, y, r] of [[14, 18, 12], [42, 18, 12], [28, 14, 14], [22, 22, 11], [36, 22, 11]]) p.disc(x, y, r, '#2f7a3f'); for (const [x, y, r] of [[13, 14, 8], [41, 14, 8], [27, 9, 9]]) p.disc(x, y, r, '#5ab04a'); p.r(5, 4, 46, 3, '#8ade6a'); for (const [x, y] of [[12, 22], [28, 24], [43, 21]]) p.disc(x, y, 4.5, INK).disc(x, y, 1.5, '#ffb03a') })
    canvas(s, 'mu-trunk', 12, 16, p => { p.r(1, 0, 10, 16, '#7a4e30').r(1, 0, 3, 16, '#a8703f').r(8, 4, 2, 6, '#5a3622') })
    // A biting plant, a letter with wings, a desk calendar.
    sheet(s, 'mu-bite', 28, 28, [0, 1].map(k => (p: Pen) => p.line(14, 26, 14, 14, '#3f8a3a', 3).line(14, 24, 6, 20, '#5ab04a', 3).line(14, 24, 22, 20, '#5ab04a', 3).disc(14, 9, 8, '#e8503a').r(6, 8, 17, 2 + k * 4, INK).r(8, 8, 2, 2, '#fff').r(13, 8, 2, 2, '#fff').r(18, 8, 2, 2, '#fff').disc(10, 4, 1.5, '#ffd0c0')))
    sheet(s, 'mu-mail', 34, 24, [0, 1].map(k => (p: Pen) => p.r(8, 7, 19, 13, '#f4ecd6').line(8, 7, 17, 14, '#a89a80').line(26, 7, 17, 14, '#a89a80').disc(17, 14, 2.5, '#e83a3a').line(8, 11, 1, k ? 3 : 18, '#fff', 3).line(26, 11, 33, k ? 3 : 18, '#fff', 3)))
    sheet(s, 'mu-cal', 26, 28, [0, 1].map(k => (p: Pen) => p.r(2, 4, 22, 22, '#f4ecd6').r(2, 4, 22, 7, '#c8283f').r(6, 1, 2, 5, INK).r(18, 1, 2, 5, INK).r(7, 14, 4, 9, INK).r(14, 14, 5, 2, INK).r(14 + (k ? 0 : 3), 16, 2, 7, INK)))
    sheet(s, 'mu-pan', 68, 34, [p => { p.line(34, 0, 3, 24, '#c8a04a').line(34, 0, 65, 24, '#c8a04a').r(0, 23, 68, 4, '#ffd87a'); for (let i = 0; i < 7; i++) p.r(4 + i * 2.6, 27 + i, 60 - i * 5.2, 1, '#c8a04a') }])
    canvas(s, 'mu-pillar', 40, 240, p => { p.r(16, 6, 8, 234, '#b8b4a8').r(16, 6, 3, 234, '#dcd8cc').disc(20, 8, 8, '#ffd87a').disc(20, 8, 4, '#c8a04a') })
    sheet(s, 'mu-soft', 64, 32, [p => { p.r(0, 0, 64, 32, '#8a5a34').r(0, 0, 64, 4, '#b8804a'); for (let i = 0; i < 20; i++) p.r(hash(i, 2121) * 60, 6 + hash(i, 2122) * 22, 4, 2, '#6a4024'); for (const x of [10, 30, 50]) p.line(x, 4, x, -2, '#7ad05a', 2).r(x - 2, 0, 6, 2, '#7ad05a') }])
    sheet(s, 'mu-wave', 16, 96, [0, 1].map(k => (p: Pen) => { for (let i = 0; i < 48; i++) p.r(8 - Math.sin(i / 47 * 3.14) * 7 + (i + k) % 2, i * 2, 4, 2, k ? '#fff' : '#ffe0a0') }))
    sheet(s, 'mu-clock', 76, 76, [0, 1, 2].map(k => (p: Pen) => { p.disc(18, 13, 11, '#c8a04a').disc(58, 13, 11, '#c8a04a').line(38, 12, 38, 3, '#8a7a5a', 3).r(k === 1 ? 26 : 32, 0, 14, 5, '#8a7a5a').line(20, 64, 12, 75, '#8a7a5a', 5).line(56, 64, 64, 75, '#8a7a5a', 5).disc(38, 40, 31, '#c8283f').disc(38, 40, 25, '#f4ecd6'); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; p.r(37 + Math.cos(a) * 21, 39 + Math.sin(a) * 21, 3, 3, INK) } p.line(38, 40, 38, 22, INK, 3).line(38, 40, 34, 27, '#e83a3a', 3).r(25, 38, 6, k === 2 ? 2 : 6, INK).r(45, 38, 6, k === 2 ? 2 : 6, INK).line(22, 33, 32, 37, INK, 2).line(54, 33, 44, 37, INK, 2).r(30, 50, 16, k === 1 ? 7 : 3, INK) }))
    sheet(s, 'mu-line', 30, 18, [0, 1].map(k => (p: Pen) => p.r(0, 12, 30, 4, '#ff2a3a').r(0, 13, 30, 1, '#ffb0b0').r(6 + k * 8, 6, 3, 6, '#ff8a8a').r(19 - k * 8, 8, 2, 4, '#ff8a8a')))
    sheet(s, 'mu-page', 20, 24, [p => { p.r(1, 1, 18, 22, '#f4ecd6'); for (let i = 0; i < 6; i++) p.r(4, 5 + i * 3, 12 - i % 3 * 2, 1, INK); p.line(3, 20, 17, 4, '#e83a3a', 2) }])
    const props: Record<string, [number, number, (p: Pen) => void]> = {
      desk: [84, 56, p => { p.r(2, 28, 80, 6, '#a8703f').r(6, 34, 6, 22, '#7a4e30').r(72, 34, 6, 22, '#7a4e30').r(10, 10, 24, 18, '#2a2a34').r(12, 12, 20, 13, '#8ad0e0'); for (let i = 0; i < 6; i++) p.r(46 + i % 2, 25 - i * 3, 26, 3, i % 2 ? '#f4ecd6' : '#d8ccb0'); p.disc(40, 24, 3, '#e8503a') }],
      jungle: [70, 104, p => { for (let i = 0; i < 6; i++) { const x = 8 + i * 11; p.line(x, 104, x + (i - 2.5) * 5, 40 - (i % 3) * 14, '#2f7a3f', 4); for (let j = 0; j < 6; j++) p.line(x + (i - 2.5) * j * .7, 96 - j * 11, x + (j % 2 ? 11 : -9), 88 - j * 11, '#4aa04a', 4) } p.disc(14, 40, 5, '#ff9a3a').disc(58, 26, 5, '#ff5a8a') }],
      mule: [78, 70, p => { p.r(14, 30, 42, 20, '#6a5a50').r(16, 48, 6, 22, '#5a4a40').r(26, 48, 6, 22, '#5a4a40').r(42, 48, 6, 22, '#5a4a40').r(50, 48, 5, 22, '#5a4a40').line(52, 34, 60, 16, '#6a5a50', 12).r(56, 10, 20, 11, '#7a6a5e').r(70, 13, 7, 8, '#c8b8a8').line(60, 10, 57, 0, '#6a5a50', 4).line(66, 10, 67, 0, '#6a5a50', 4).r(65, 13, 3, 3, INK).line(14, 32, 6, 46, '#4a3a34', 3).r(26, 27, 18, 9, '#c8283f') }],
      amps: [72, 112, p => { for (let y = 0; y < 3; y++) for (let x = 0; x < 2; x++) { p.r(x * 36, 4 + y * 36, 34, 34, '#1c1c24').r(x * 36 + 2, 6 + y * 36, 30, 30, '#3a3a48').disc(x * 36 + 17, 21 + y * 36, 11, INK).disc(x * 36 + 17, 21 + y * 36, 5, '#8a8a9a') } }],
      shed: [92, 76, p => { p.line(2, 26, 46, 3, '#f4ecd6', 4).line(90, 26, 46, 3, '#f4ecd6', 4).r(6, 26, 80, 50, '#a8d8d0'); for (let i = 0; i < 6; i++) p.r(6 + i * 15.6, 26, 2, 50, '#f4ecd6'); p.r(6, 48, 80, 2, '#f4ecd6'); for (let i = 0; i < 5; i++) p.disc(16 + i * 15, 66, 6, '#4aa04a').disc(16 + i * 15, 60, 3, INK) }],
    }
    for (const k in props) sheet(s, 'prop-mu-' + k, props[k][0], props[k][1], [props[k][2]])
    const ps: Record<string, (p: Pen) => void> = {
      stones: p => { p.r(0, 0, 20, 20, '#ffd040').disc(6, 8, 4, '#e83a5a').disc(14, 8, 4, '#3a7ac8').disc(10, 14, 4, '#4aa04a').r(4, 8, 5, 1, '#fff').r(12, 8, 5, 1, '#fff').r(8, 14, 5, 1, '#fff') },
      frozen: p => { p.r(0, 0, 20, 20, '#4ab0e0').disc(10, 7, 4, '#fff').r(6, 10, 9, 9, '#fff').line(3, 2, 6, 5, '#d0f0ff').line(17, 2, 14, 5, '#d0f0ff') },
      coin: p => { p.r(0, 0, 20, 20, '#4a3a2a').disc(10, 10, 7, '#c8a04a').disc(10, 10, 5, '#e8c87a').line(4, 5, 16, 15, INK, 2).line(5, 14, 14, 4, INK) },
      splat: p => { p.r(0, 0, 20, 20, '#f4ecd6').disc(10, 10, 5, '#7a3ab0').disc(4, 5, 2, '#7a3ab0').disc(16, 6, 2, '#7a3ab0').disc(5, 16, 1.5, '#7a3ab0').line(10, 10, 16, 17, '#7a3ab0', 2) },
      company: p => { p.r(0, 0, 20, 20, '#c8283f').r(3, 6, 6, 13, INK).r(11, 6, 6, 13, INK).disc(6, 4, 2.5, INK).disc(14, 4, 2.5, INK) },
      storm: p => { p.r(0, 0, 20, 20, '#5a6a7a').disc(7, 5, 4, '#c8d0d8').disc(13, 5, 4, '#c8d0d8').line(11, 8, 8, 14, '#ffe84a', 2).r(4, 15, 12, 4, '#f4ecd6') },
      city: p => { p.r(0, 0, 20, 20, '#1c1c3a').r(1, 8, 5, 12, '#4a4a8a').r(8, 3, 5, 17, '#5a5aa0').r(15, 10, 4, 10, '#4a4a8a').disc(10, 1, 1.5, '#ff5a5a') },
      horne: p => { p.r(0, 0, 20, 20, '#c8a87a').line(10, 2, 10, 12, '#7a4a2a', 3).line(10, 12, 16, 17, '#7a4a2a', 4).r(12, 14, 3, 2, '#e83a3a') },
      necro: p => { p.r(0, 0, 20, 20, '#2a4a3a').disc(6, 9, 3, '#8a9a90').r(3, 9, 7, 9, '#8a9a90').disc(14, 11, 3, '#6a7a70').r(11, 11, 7, 7, '#6a7a70').disc(15, 4, 2, '#f4ecd6') },
      riders: p => { p.r(0, 0, 20, 20, '#e8703a').disc(10, 12, 6, '#ffd040').r(0, 14, 20, 6, '#3a1c1c').r(8, 11, 7, 3, INK).r(10, 7, 2, 4, INK) },
    }
    for (const k in ps) poster(s, 'mu-' + k, ps[k])
  },
  terrain(p, d, ox, CW) {
    // Layers of soil, one for each age of rock, with old records left in them.
    const L = [[122, 82, 50], [150, 100, 58], [104, 70, 58], [134, 92, 74], [90, 62, 54], [116, 84, 70]]
    ground(p, d, ox, CW, {
      block(p, x, y, bx, dy, k) { const l = L[Math.floor((dy + Math.round(Math.sin(bx * .09) * 4)) / 24 + 6) % 6], v = hash(bx + dy, 2131 + k) * 9; p.r(x, y, 8, 8, `rgb(${l[0] + v | 0},${l[1] + v | 0},${l[2] + v | 0})`); if (dy > 12 && hash(bx, dy + 9) > .985) p.disc(x + 4, y + 4, 4, INK).disc(x + 4, y + 4, 1.3, '#ffb03a') },
      cap(p, x, y, bx) { p.r(x, y, 8, 5, '#4a9a4a').r(x, y, 8, 2, '#8ade6a').r(x + bx % 5, y + 5, 2, 3, '#4a9a4a') },
      slab(p, x, y, w) { p.r(x, y, w, 7, '#7a4e30').r(x, y, w, 2, '#c8905a') },
    })
  },
  songs: {
    orchard: song({ bar: 8, lv: [.02, 0], kick: 'X..xX...', snare: '..X...X.', hat: 'x.x.x.x.', loud: true, low: [[45, _, 45, 48, _, 45, 50, 48], [45, _, 45, 48, _, 52, 50, 48], [41, _, 41, 45, _, 41, 48, 45], [43, _, 43, 47, _, 43, 50, 47]], lead: [[_, _, 69, 72, 74, _, 72, _], [76, _, 74, 72, 69, _, _, _], [_, _, 69, 72, 77, _, 76, _], [74, _, 71, 74, 79, _, _, _]], vol: .1, long: 1.4 }),
    dead1: song({ bar: 8, kick: 'X...X...', snare: '..X...X.', hat: 'xxxxxxxx', loud: true, low: [[40, 40, _, 40, 43, _, 45, _], [40, 40, _, 40, 46, _, 45, 43]], lead: [[76, _, 76, _, 76, _, 75, _]], vol: .09 }),
    dead2: song({ bar: 8, kick: 'X.xxX.xx', snare: '..X...X.', hat: 'xxxxxxxx', loud: true, low: [[40, 40, 52, 40, 43, 43, 45, 45], [40, 40, 52, 40, 46, 46, 45, 43]], lead: [[76, 79, 83, 79, 82, 79, 75, 79]], vol: .1 }),
    dead3: song({ bar: 8, kick: 'XxXxXxXx', snare: '..X...XX', hat: 'XxXxXxXx', loud: true, low: [[40, 40, 40, 40, 43, 43, 45, 46], [47, 47, 47, 47, 46, 46, 45, 43]], lead: [[88, 83, 79, 83, 87, 83, 79, 76], [91, 88, 83, 79, 90, 87, 83, 79]], vol: .1 }),
  },
  rules: s => new Seed(s),
  help(s, seen) { audio.sfx.ok(); s.inv = 5; for (const e of seen) s.blind(e, 9); s.pop(s.p.x, s.p.y - 30, 'ΠΑΡΑΤΑΣΗ!', '#ffd87a') },
}

const H = 80, PANS = [50.4, 57.4] as const, GALE = [99, 127.5] as const, SOFT = [140, 144] as const
class Seed implements Rules {
  crown: Spr; trunk: Phaser.GameObjects.TileSprite; roots: Phaser.GameObjects.Graphics; u = 0; planted = false; base = 0; pan = -1; pans: Spr[]; tilt = 0; beam: Phaser.GameObjects.Graphics; soft: Spr; waves: Phaser.GameObjects.Sprite[] = []; next = 0; push = 0; f?: Fight; calm = 0; dir = -1; was = false
  constructor(public s: StageScene) {
    const plat = (k: Spr) => { s.platform(k); s.physics.add.collider(s.p, k); return k }
    s.add.image(54 * T, 9 * T - 14, 'mu-pillar').setOrigin(.5, 0).setDepth(1.4); this.beam = s.add.graphics().setDepth(1.6); this.roots = s.add.graphics().setDepth(1.7)
    this.trunk = s.add.tileSprite(-200, 0, 12, 8, 'mu-trunk').setOrigin(.5, 1).setDepth(1.8)
    this.crown = plat(s.physics.add.sprite(-200, 0, 'mu-crown').setDepth(2) as Spr); this.crown.body.setSize(48, 8).setOffset(4, 4)
    this.pans = PANS.map(x => { const k = plat(s.physics.add.sprite(x * T, 12 * T, 'mu-pan').setDepth(1.7) as Spr); k.body.setSize(66, 8).setOffset(1, 23); return k })
    s.add.rectangle(136 * T, 21 * T, 12 * T, 4 * T, 0x2a1a18).setOrigin(0).setDepth(.9); for (let i = 0; i < 26; i++) s.add.rectangle((136 + hash(i, 2141) * 12) * T, (21 + hash(i, 2142) * 4) * T, 6, 3, 0x3a2622).setDepth(.91)
    this.soft = plat(s.physics.add.sprite(142 * T, 20 * T, 'mu-soft').setDepth(2.2) as Spr); this.soft.body.setSize(64, 30).setOffset(0, 0)
  }
  sound() { audio.sfx.paste() }
  stands() { const b = this.s.p.body; return b.touching.down || b.blocked.down }
  on(k: Spr, w: number) { const p = this.s.p; return k.body.enable && this.stands() && Math.abs(p.body.bottom - k.body.top) < 6 && Math.abs(p.x - k.x) < w }
  use() {
    const { s } = this, p = s.p; s.bassCd = .3
    if (!this.stands() || this.planted && this.on(this.crown, 32)) { audio.sfx.clink(); s.pop(p.x, p.y - 24, 'ΘΕΛΕΙ ΧΩΜΑ', '#ffb0b0'); return }
    this.sound(); this.planted = true; this.u = 0; this.base = p.body.bottom; this.pan = this.pans.findIndex(k => this.on(k, 40)); this.crown.body.enable = true; this.crown.body.reset(p.x, this.base + 13); s.burst(p.x, this.base, 0x8ade6a, 12)
    if (this.on(this.soft, 36)) { this.soft.body.enable = false; this.soft.setVisible(false); audio.sfx.crack(); s.burst(this.soft.x, this.soft.y, 0x8a5a34, 26); s.pop(p.x, p.y - 34, 'ΡΙΖΕΣ!', '#ffd87a') }
  }
  fell() { this.planted = false; this.crown.body.reset(-200, 0); this.crown.body.enable = false; this.trunk.setPosition(-200, 0) }
  placed() { this.fell(); this.push = 0; for (const w of this.waves) w.destroy(); this.waves = [] }
  update(dt: number) {
    const { s } = this, p = s.p; this.push -= dt
    // The scales: a tree weighs more than a person.
    const w = [0, 1].map(i => (this.on(this.pans[i], 40) ? 1 : 0) + (this.planted && this.pan === i ? 2 : 0)), up = this.planted && this.on(this.crown, 32)
    this.tilt += (Math.max(-1, Math.min(1, w[0] - w[1])) - this.tilt) * Math.min(1, dt * 2.6); this.beam.clear().lineStyle(4, 0xc8a04a).lineBetween(PANS[0] * T, 9 * T - 18 + this.tilt * 48, PANS[1] * T, 9 * T - 18 - this.tilt * 48).lineStyle(1, 0xc8a04a)
    for (const [i, k] of this.pans.entries()) { const y = 12 * T - 10 + this.tilt * (i ? -48 : 48), dy = y - k.y, a = this.on(k, 40); k.body.reset(PANS[i] * T, y); this.beam.lineBetween(k.x, 9 * T - 18 + this.tilt * (i ? -48 : 48), k.x, y - 17); if (a) p.y += dy; if (this.pan === i && this.planted) this.base += dy }
    // The tree lifts whoever planted it.
    if (this.planted) {
      this.u = Math.min(1, this.u + dt * 1.25); const y = this.base + 13 - H * this.u * (2 - this.u), dy = y - this.crown.y; this.crown.body.reset(this.crown.x, y); if (up || this.u < .1 && Math.abs(p.x - this.crown.x) < 30) p.y += dy
      this.trunk.setPosition(this.crown.x, this.base).setSize(12, Math.max(2, this.base - y))
    }
    this.roots.clear(); if (this.planted) { this.roots.lineStyle(3, 0xd89a5a, .9); const deep = this.soft.body.enable || Math.abs(this.crown.x - 142 * T) > 40 || this.base > 20 * T ? 9 : 92; for (let i = 0; i < 5; i++) { const X = this.crown.x; this.roots.lineBetween(X, this.base - 2, X + (i - 2) * (deep > 20 ? 13 : 5), this.base + deep * this.u) } }
    // The wall of amplifiers: loud for a while, silent for a while. A trunk stops the sound.
    const inside = p.x > (GALE[0] - 4) * T && p.x < GALE[1] * T && p.y > 9 * T, loud = s.clock % 4.6 > 1.9
    if (inside && loud && s.clock > this.next) { this.next = s.clock + .42; this.waves.push(s.add.sprite(GALE[1] * T, 19 * T - 48, 'mu-wave').setDepth(4)); audio.sfx.boom() }
    for (const v of this.waves.slice()) {
      const x0 = v.x; v.x -= 330 * dt; v.setFrame(Math.floor(s.clock * 16) % 2); const stop = this.planted && this.base < 20 * T && this.crown.x > (GALE[0] - 2) * T && this.crown.x + 14 <= x0 && this.crown.x + 14 >= v.x
      if (stop || v.x < GALE[0] * T) { if (stop) s.burst(this.crown.x + 14, 17 * T, 0xffe0a0, 5); v.destroy(); this.waves = this.waves.filter(o => o !== v); continue }
      if (Math.abs(v.x - p.x) < 10 && p.y > 12 * T) { this.push = .3; s.cameras.main.shake(60, .002) }
    }
    if (this.push > 0 && !s.busy) p.setVelocityX(-190)
    if (!this.soft.body.enable && s.bossState === 'none' && p.x < 130 * T) { this.soft.body.enable = true; this.soft.setVisible(true) }
  }
  song() { return this.s.bossState === 'fight' ? 'dead' + ((this.s.boss?.phase ?? 0) + 1) : 'orchard' }
  startBoss() { this.f = new Fight(this.s, 'mu-clock', 84, 54, 58); this.f.spr.body.reset(180 * T, 12 * T) }
  resetBoss() { this.f!.again(); this.calm = 0; this.f!.spr.body.reset(180 * T, 12 * T) }
  bossStep(step: number, bar: number) {
    const f = this.f!, { s } = this, b = f.b, { x0, x1 } = s.d.boss; if (s.busy || f.wait > 0 || f.open > 0) return
    if (step === 0 && bar % 2 === 0) { audio.sfx.zap(); const d = b.phase === 1 ? (bar % 4 ? 1 : -1) : -1; for (const k of b.phase > 1 ? [-1, 1] : [d]) throwAt(s, 'mu-line', 'wave', (k < 0 ? x1 - 1.4 : x0 + 2) * T, f.floor - 9, k * (120 + b.phase * 14), 0, 26, 8, 6) }
    if (step === 4 && bar % 2 && b.phase > 0) for (let i = 0; i < b.phase; i++) throwAt(s, 'mu-page', 'drop', s.p.x + i * 60 * (s.p.x > 174 * T ? -1 : 1), f.floor - 190, 0, 0, 14, 18)
  }
  updateBoss(dt: number) {
    const f = this.f!, { s } = this, b = f.b, k = b.s, open = f.open > 0; this.calm -= dt
    if (this.was && !open) { this.calm = 1; if (this.planted) { this.fell(); audio.sfx.crack(); s.burst(k.x, k.y + 40, 0x5ab04a, 20) } } this.was = open
    if (open) k.setVelocity(0, 0).setAngle(Math.sin(s.clock * 30) * 5).setFrame(2)
    else {
      if (k.x < f.left + 30) this.dir = 1; if (k.x > f.right - 10) this.dir = -1; k.setVelocity(f.wait > 0 ? 0 : this.dir * (62 + b.phase * 20), Math.cos(s.clock * 2) * 6 + (12 * T - k.y)).setAngle(this.dir * 4).setFrame(Math.floor(s.clock * 8) % 2)
      if (this.planted && this.u > .35 && Math.abs(this.crown.x - k.x) < 34) { f.open = 3; audio.sfx.crack(); s.cameras.main.shake(160, .006); s.pop(k.x, k.y - 46, 'ΣΤΑΜΑΤΗΣΕ!', '#ffd87a') }
    }
    f.tick(dt, f.open > 0, f.open > 0 || this.calm > 0, 2)
  }
}

export const moustakas: StageData = {
  id: 'moustakas', editor: 'Αντώνης Μουστάκας', title: 'ΣΤΟ ΜΕΛΛΟΝ, ΚΛΑΣΙΚΟ', mod,
  width: 192, height: 28, sea: 26, start: [5, 17],
  skin: { walker: 'mu-bite', gull: 'mu-mail', quant: 'mu-cal', heavy: 'mu-cal', npc: 'mu-ed', power: 'mu-seed', terrain: 'own', sky: 'mu-sky', far: 'mu-far', mid: 'mu-mid', sea: 'mu-sea', clouds: 'mu-clouds', cloudTint: 0xffffff, rain: false },
  power: { kind: 'own', button: 'ΣΠΟΡΟΣ', found: 'Ο ΣΠΟΡΟΣ!' }, assist: 'ΠΑΡΑΤΑΣΗ',
  solids: [[0, 19, 22, 9], [22, 12, 24, 16], [62, 5.5, 6, 22.5], [68, 19, 16, 9], [84, 11, 6, 17], [90, 3, 8, 25], [98, 19, 38, 9], [136, 19, 4, 2], [144, 19, 4, 2], [136, 25, 12, 3], [148, 19, 44, 9]],
  slabs: [], breaks: [], rivers: [], dice: [],
  enemies: [{ type: 'walker', x: 18, y: 19 }, { type: 'walker', x: 29, y: 12 }, { type: 'gull', x: 37, y: 7 }, { type: 'walker', x: 42, y: 12 }, { type: 'walker', x: 76, y: 19 }, { type: 'quant', x: 80, y: 10 }, { type: 'gull', x: 74, y: 13 }, { type: 'walker', x: 133, y: 19 }],
  records: [
    { x: 34, y: 4.4, cover: 'mu-appetite', real: "Guns N' Roses · Appetite For Destruction" }, { x: 54, y: 7, cover: 'mu-justice', real: 'Metallica · ...And Justice For All' }, { x: 95.6, y: 1.4, cover: 'mu-mule', real: "Gov't Mule · High & Mighty" },
    { x: 130.6, y: 17.4, cover: 'mu-noise', real: 'Neil Young · Le Noise' }, { x: 137.6, y: 23.4, cover: 'mu-roots', real: 'Rival Sons · Feral Roots' },
  ],
  hearts: [[20.6, 18], [40, 11], [65, 4.5], [78, 18], [88, 10], [100, 18], [134.6, 18], [146.4, 24], [150, 18], [157.4, 18]],
  checkpoints: [[23.4, 12], [44.4, 12], [63.4, 5.5], [70.4, 19], [98.9, 19], [132, 19], [149.6, 19]],
  signs: [
    { x: 7.6, y: 19, text: 'Εικοστή τρίτη και τελευταία. Το γραφείο του αρχισυντάκτη.' }, { x: 16.2, y: 19, text: 'Φύτεψε τον ΣΠΟΡΟ εκεί που στέκεσαι. Μεγαλώνει μαζί σου.' }, { x: 31.4, y: 12, text: 'Στη ζούγκλα, κάτι κρέμεται ψηλά.' }, { x: 45.2, y: 12, text: 'Η ζυγαριά κρίνει δίκαια. Ένα δέντρο ζυγίζει παραπάνω.' },
    { x: 82.2, y: 19, text: 'Ψηλά και πεισματάρικα: δύο δέντρα, ένα μουλάρι.' }, { x: 101.4, y: 19, text: 'Ένας άνθρωπος, ένας τοίχος ήχου. Ο κορμός τον κόβει.' }, { x: 138.8, y: 19, text: 'Μαλακό χώμα. Οι ρίζες θα κάνουν τη δουλειά.' }, { x: 155, y: 19, text: 'Η Προθεσμία. Φύτεψε από κάτω της.' },
  ],
  // Verbatim from the 2026 list.
  posters: [
    { x: 10.6, y: 19, art: 'mu-stones', artist: 'Rolling Stones', album: 'Foreign Tongues', quote: 'το “Foreign Tongues” είναι η επιβεβαίωση.' }, { x: 25.6, y: 12, art: 'mu-frozen', artist: 'Jack White', album: 'Frozen Charlotte', quote: 'ακριβώς όπως πρέπει και ακριβώς όπως το θέλουμε.' },
    { x: 38, y: 12, art: 'mu-coin', artist: 'The Messthetics And James Brandon Lewis', album: 'Deface The Currency', quote: 'να μας κρατούν το ενδιαφέρον ακόμα και αν λιγόστεψαν την ροκ ποσόστοση.' }, { x: 66.4, y: 5.5, art: 'mu-splat', artist: 'Deep Purple', album: 'Splat!', quote: 'Πόσο ταιριάζει ο Simon McBride στον ήχο των Deep Purple!' },
    { x: 73, y: 19, art: 'mu-company', artist: 'Royal Blood', album: 'Dead Company', quote: 'Βαρύ και χορευτικό συνάμα rock' }, { x: 86.4, y: 11, art: 'mu-storm', artist: 'The Sheepdogs', album: 'Keep Out Of The Storm', quote: 'λίγο glam boogie για την ποικιλία.' },
    { x: 134, y: 19, art: 'mu-city', artist: 'The Protomen', album: 'Act III: This City Made Us', quote: 'Δεν χρειάζεται να έχεις παίξει Mega Man' }, { x: 145.6, y: 25, art: 'mu-necro', artist: 'Green Lung', album: 'Necropolitan', quote: 'οι Green Lung μεγαλώνουν και μαζί τους μεγαλώνουν και τα ρεφρέν τους.' },
    { x: 151.4, y: 19, art: 'mu-horne', artist: 'Audrey Horne', album: 'Achilles', quote: 'πόσο διασκεδαστικό μπορεί να είναι το hard rock.' }, { x: 153.4, y: 19, art: 'mu-riders', artist: 'Wayfarer', album: 'Riders Of The Setting Sun', quote: 'τόσο περισσότερο μου ταιριάζουν.' },
  ],
  props: [{ x: 3, y: 19, kind: 'mu-desk' }, { x: 19, y: 19, kind: 'mu-shed' }, { x: 28.6, y: 12, kind: 'mu-jungle' }, { x: 35.4, y: 12, kind: 'mu-jungle' }, { x: 92.6, y: 3, kind: 'mu-mule' }, { x: 128.6, y: 19, kind: 'mu-amps' }, { x: 189, y: 19, kind: 'mu-desk' }],
  skies: [], chaos: ['ΚΛΑΣΙΚΟ!', 'ΕΚΤΟΣ ΥΛΗΣ', 'ΚΟΨΕ ΤΟ'], carvings: [], cave: [0, 0], bass: [13, 17.8],
  boss: { x0: 156, x1: 191, floor: 19, name: 'Η ΠΡΟΘΕΣΜΙΑ', kind: 'own', acts: ['ΜΙΑ ΩΡΑ ΑΚΟΜΑ', 'ΤΕΛΕΥΤΑΙΑ ΛΕΠΤΑ'] },
  ending: ['«Μοιράζεται τις απόψεις του για τη μουσική σταθερά από το 2004 στο Rocking.gr»', '«Ακούει κλασικό ροκ και οτιδήποτε καινούργιο πιστεύει πως στο μέλλον θα χαρακτηριστεί κλασικό.»'],
}
