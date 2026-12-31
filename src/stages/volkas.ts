import type { StageData } from './types'
import type { Mod, Rules } from '../engine/mod'
import type { Foe, Spr, StageScene } from '../engine/StageScene'
import type { Pen } from '../engine/art'
import * as audio from '../engine/audio'
import { canvas, poster, sheet, skyOf } from '../engine/art'
import { Fight, INK, T, editor, ground, hash, pool, puffs, skyline, song, throwAt } from '../engine/kit'

const _ = null
const covers: Record<string, (p: Pen) => void> = {
  'vo-chamber': p => { p.r(1, 1, 16, 16, '#d83a7a').r(4, 4, 10, 10, '#1a0c1c').r(6, 6, 6, 6, '#ffd040').r(8, 8, 2, 2, '#fff') },
  'vo-door': p => { p.r(1, 1, 16, 16, '#2a3a24').r(5, 4, 8, 13, '#a82424').r(6, 5, 6, 11, '#d83a3a').disc(11, 11, 1, '#ffe28a').line(5, 4, 3, 1, '#a82424').line(12, 4, 14, 1, '#a82424') },
  'vo-station': p => { p.r(1, 1, 16, 16, '#c8d0d8').r(3, 5, 12, 6, '#1a1a24').r(4, 6, 2, 3, '#ffd040').r(7, 6, 2, 3, '#ffd040').r(12, 6, 2, 3, '#ffd040').line(3, 16, 7, 12, INK).line(14, 16, 10, 12, INK) },
  'vo-goodbye': p => { p.r(1, 1, 16, 16, '#3a4a6a').r(1, 12, 16, 5, '#1a2234').disc(13, 6, 2, '#fff4d0').r(4, 7, 3, 6, INK).line(6, 8, 9, 5, INK) },
  'vo-stories': p => { p.r(1, 1, 16, 16, '#1c4a3a').r(3, 4, 9, 1, '#e8f0e0').r(3, 7, 12, 1, '#e8f0e0').line(3, 12, 14, 9, '#d83a3a', 2).r(2, 15, 14, 2, '#8a5a30') },
}

const mod: Mod = {
  badge(s) {
    for (const k in covers) sheet(s, 'cover-' + k, 18, 18, [covers[k]])
    editor(s, 'vo-ed', '#26262e', '#14141a', '#3a4a6a', (p, b) => { p.r(12, 17 + b, 16, 1, '#c23a3a').line(13, 17 + b, 18, 25 + b, '#c23a3a').line(27, 17 + b, 22, 25 + b, '#c23a3a').r(14, 24 + b, 13, 8, '#3a3a44').r(17, 22 + b, 6, 2, '#5a5a68').disc(20, 28 + b, 3, '#8ab0d0').disc(20, 28 + b, 1, INK).r(24, 25 + b, 2, 2, '#fff') })
    skyOf(s, 'vo-sky', [[12, 14, 34], [26, 24, 58], [66, 38, 84], [142, 66, 92]], p => { for (let i = 0; i < 60; i++) p.r(hash(i, 971) * 480, hash(i, 972) * 110, 1, 1, '#c8c8f0'); p.disc(96, 46, 13, '#f4ecd0').disc(101, 42, 11, '#1c1c44') })
    // The seafront of Thessaloniki, with its white tower.
    canvas(s, 'vo-far', 512, 256, p => { for (let i = 0; i < 26; i++) { const x = i * 20, h = 40 + hash(i, 975) * 46, y = 176 - h; p.r(x, y, 19, 80 + h, '#241c40').r(x, y, 19, 1, '#4a3a68'); for (let a = 0; a < 3; a++) for (let c = 0; c < h / 9 - 1; c++) if (hash(i * 7 + a, c + 976) > .55) p.r(x + 3 + a * 5, y + 5 + c * 9, 3, 4, hash(a, c + i) > .5 ? '#ffc86a' : '#c87a8a') } p.r(222, 92, 50, 164, '#b8a8c0').r(222, 92, 8, 164, '#d8cce0').r(262, 92, 10, 164, '#8a7a98').r(217, 86, 60, 9, '#c8b8d0'); for (let i = 0; i < 6; i++) p.r(217 + i * 11, 80, 6, 7, '#c8b8d0'); p.r(236, 70, 22, 16, '#a898b4').r(236, 66, 5, 5, '#a898b4').r(245, 66, 5, 5, '#a898b4').r(253, 66, 5, 5, '#a898b4'); for (const y of [108, 132, 156]) p.r(242, y, 5, 10, '#3a2c50'); p.r(0, 206, 512, 50, '#1a1634'); for (let i = 0; i < 90; i++) p.r(hash(i, 981) * 512, 208 + hash(i, 982) * 46, 5 + hash(i, 983) * 12, 1, i % 3 ? '#4a3a68' : '#e8a86a') })
  },
  art(s) {
    skyline(s, 'vo-mid', '#140e22', '#2c2040', x => 60 + (Math.floor(x / 32) % 4 === 1 ? -14 : 0), (p, y) => { for (let i = 0; i < 4; i++) { const x = i * 128 + 18, b = y(x) + 8; p.r(x, b, 58, 40, '#241a34').r(x + 3, b + 3, 52, 26, '#5a2a30'); for (let j = 0; j < 9; j++) p.r(x + 6 + j * 5, b + 9 + (j % 3), 3, 19 - (j % 3), ['#3a8a5a', '#c87a2a', '#e8dcc0', '#a83a3a'][j % 4]); p.r(x + 3, b + 29, 52, 2, '#c89a60'); p.r(x + 72, b + 2, 34, 14, '#0c0814').r(x + 74, b + 4, 30, 10, i % 2 ? '#d83a7a' : '#3ab0d8').r(x + 77, b + 7, 24, 4, '#0c0814') } })
    pool(s, 'vo-sea', [24, 20, 48], [8, 6, 20], '#e8a86a', 991); puffs(s, 'vo-clouds', '#34285a', '#4a3a74', 995)
    sheet(s, 'vo-cam', 26, 22, [p => p.r(2, 6, 22, 14, '#2a2a34').r(2, 6, 22, 2, '#5a5a68').r(8, 2, 9, 5, '#3a3a44').disc(13, 13, 6, '#8a94a0').disc(13, 13, 4, '#3a6a9a').disc(12, 11, 1, '#fff').r(19, 8, 3, 3, '#ffe28a')])
    sheet(s, 'vo-moth', 40, 28, [0, 1].map(k => (p: Pen) => { const u = k ? 5 : 0; for (const d of [-1, 1]) p.disc(20 + d * 10, 11 + u, 8 - k * 2, '#c8a878').disc(20 + d * 8, 19 - u / 2, 5, '#a88458').disc(20 + d * 11, 11 + u, 3, '#fff0d0').disc(20 + d * 11, 11 + u, 1, INK); p.r(18, 6, 4, 18, '#6a4a34').line(18, 6, 14, 1, INK).line(21, 6, 25, 1, INK) }))
    sheet(s, 'vo-photo', 46, 36, [p => { p.r(1, 1, 44, 34, '#f4f0e8').r(4, 4, 38, 25, '#3a3650').r(4, 4, 38, 8, '#4a4668'); for (const d of [-1, 1]) p.disc(23 + d * 9, 15, 7, '#d8d0c8').disc(23 + d * 9, 15, 2, '#5a5468'); p.r(21, 9, 4, 16, '#8a8494').r(1, 1, 44, 2, '#fff') }])
    // The front row: a raised telephone, a flying beer glass, a flight case.
    sheet(s, 'vo-phone', 26, 28, [0, 1].map(k => (p: Pen) => p.r(5, 1, 15, 21, INK).r(7, 3, 11, 16, '#5ac8e8').r(8, 4, 9, 6, '#d83a7a').r(9, 12, 3, 3, INK).r(14, 12, 3, 3, INK).r(10, 17, 5, 1, INK).r(6 - k, 22, 4, 5, '#e8b88a').r(15 + k, 22, 4, 5, '#e8b88a')))
    sheet(s, 'vo-beer', 30, 22, [0, 1].map(k => (p: Pen) => p.r(9, 5, 11, 14, '#ffb82a').r(9, 5, 3, 14, '#ffe28a').r(7, 2, 15, 5, '#fff').r(20, 8, 4, 8, '#d8e8f0').r(k ? 3 : 25, 5, 3, 3, '#ffb82a').r(12, 10, 2, 2, INK).r(17, 10, 2, 2, INK)))
    sheet(s, 'vo-case', 32, 32, [0, 1].map(k => (p: Pen) => p.r(1, 4, 30, 26, '#1a1a22').r(1, 4, 30, 2, '#8a94a0').r(1, 28, 30, 2, '#8a94a0').r(1, 4, 2, 26, '#8a94a0').r(29, 4, 2, 26, '#8a94a0').r(1, 15, 30, 2, '#8a94a0').r(6, 19, 20, 6, k ? '#d83a7a' : '#e8dcc0')))
    sheet(s, 'vo-eyes', 26, 12, [p => p.r(3, 3, 7, 6, '#ff3a3a').r(16, 3, 7, 6, '#ff3a3a').r(6, 4, 2, 4, INK).r(18, 4, 2, 4, INK), p => p.r(3, 6, 7, 1, '#6a5a4a').r(16, 6, 7, 1, '#6a5a4a')])
    sheet(s, 'vo-gate', 34, 58, [p => p.r(1, 1, 32, 57, '#2a1a14').r(4, 4, 26, 54, '#a82424').r(6, 7, 10, 20, '#7a1818').r(18, 7, 10, 20, '#7a1818').r(6, 31, 22, 22, '#7a1818').disc(26, 30, 2, '#ffe28a').line(5, 1, 0, -6, '#a82424', 2), p => p.r(1, 1, 32, 57, '#2a1a14').r(4, 4, 26, 54, '#ff9a3a').r(8, 8, 18, 50, '#ffe28a').r(4, 4, 5, 54, '#7a1818')])
    sheet(s, 'vo-ring', 22, 20, [0, 1].map(k => (p: Pen) => p.disc(6, 12, 4 + k, '#fff').disc(12, 10, 6 - k, '#ffe8b0').disc(17, 13, 3 + k, '#fff')))
    // The man in front of the barrier. 1: his hand over the lens. 2: reaching. 3: dazzled. 4: dark glasses.
    sheet(s, 'vo-guard', 84, 92, [0, 1, 2, 3, 4].map(k => (p: Pen) => {
      p.r(24, 60, 14, 32, '#1a1a22').r(46, 60, 14, 32, '#1a1a22').r(20, 86, 18, 6, INK).r(46, 86, 18, 6, INK).r(16, 26, 52, 38, '#2a2a34').r(16, 26, 6, 38, '#3a3a48').r(30, 34, 26, 9, '#ffd040').r(33, 37, 20, 3, INK)
      p.r(30, 4, 24, 24, '#d8a078').r(30, 2, 24, 6, INK).r(34, 24, 16, 5, '#b8805c').r(36, 21, 12, 2, k === 3 ? '#fff' : INK); if (k === 4) p.r(30, 11, 24, 6, INK).r(32, 12, 5, 1, '#5a6a8a'); else if (k === 3) p.line(33, 11, 39, 16, INK).line(39, 11, 33, 16, INK).line(45, 11, 51, 16, INK).line(51, 11, 45, 16, INK); else p.r(33, 11, 7, 5, '#fff').r(44, 11, 7, 5, '#fff').r(35, 12, 3, 4, INK).r(46, 12, 3, 4, INK).r(32, 8, 9, 2, INK).r(43, 8, 9, 2, INK)
      if (k === 1) p.r(1, 30, 18, 12, '#2a2a34').r(0, 14, 16, 20, '#d8a078').r(0, 8, 3, 9, '#d8a078').r(5, 6, 3, 9, '#d8a078').r(9, 7, 3, 9, '#d8a078').r(13, 10, 3, 9, '#d8a078'); else if (k === 2) p.r(0, 32, 22, 11, '#2a2a34').r(0, 30, 10, 14, '#d8a078'); else p.r(8, 28, 11, 30, '#2a2a34').r(8, 56, 11, 9, '#d8a078'); p.r(65, 28, 11, 30, '#2a2a34').r(65, 56, 11, 9, '#d8a078')
    }))
    const props: Record<string, [number, number, (p: Pen) => void]> = {
      bar: [96, 44, p => { p.r(0, 14, 96, 30, '#6a3a24').r(0, 11, 96, 5, '#c88a4c'); for (let i = 0; i < 6; i++) p.r(4 + i * 16, 20, 11, 20, '#4a2618'); for (let i = 0; i < 4; i++) p.r(8 + i * 22, 2, 5, 9, '#ffb82a').r(8 + i * 22, 1, 5, 3, '#fff') }],
      sign: [84, 34, p => p.r(1, 1, 82, 32, '#0c0814').r(1, 1, 82, 1, '#d83a7a').r(1, 32, 82, 1, '#d83a7a').r(1, 1, 1, 32, '#d83a7a').r(82, 1, 1, 32, '#d83a7a')],
      stool: [18, 24, p => p.r(1, 2, 16, 5, '#a82424').r(8, 7, 2, 14, '#8a94a0').r(4, 21, 10, 3, '#8a94a0')],
      barrier: [62, 24, p => { p.r(0, 2, 62, 3, '#a8b0b8').r(0, 20, 62, 3, '#a8b0b8'); for (let i = 0; i < 9; i++) p.r(2 + i * 7, 4, 2, 18, '#8a94a0') }],
      tree: [54, 100, p => { p.r(23, 34, 8, 66, '#120c18'); for (const [x, y, x2, y2] of [[26, 50, 4, 24], [27, 44, 50, 18], [26, 36, 14, 6], [28, 34, 38, 2], [27, 62, 46, 46]]) p.line(x, y, x2, y2, '#120c18', 3) }],
      lamp: [22, 78, p => p.r(9, 12, 3, 66, '#3a3a48').r(4, 4, 14, 9, '#ffe28a').r(3, 2, 16, 3, '#3a3a48')],
      board: [70, 46, p => p.r(3, 2, 64, 36, '#8a5a30').r(6, 5, 58, 30, '#143428').r(10, 38, 3, 8, '#5a3420').r(56, 38, 3, 8, '#5a3420')],
      depart: [74, 44, p => { p.r(1, 1, 72, 26, '#14141c').r(16, 27, 3, 17, '#5a5a68').r(54, 27, 3, 17, '#5a5a68'); for (let i = 0; i < 3; i++) for (let j = 0; j < 11; j++) if (hash(i, j + 998) > .3) p.r(6 + j * 6, 5 + i * 7, 4, 4, '#ffb82a') }],
    }
    for (const k in props) sheet(s, 'prop-vo-' + k, props[k][0], props[k][1], [props[k][2]])
    const ps: Record<string, (p: Pen) => void> = {
      mirror: p => { p.r(0, 0, 20, 20, '#a82424').r(6, 3, 8, 13, '#c8d8e8').line(7, 12, 12, 5, '#fff').r(4, 16, 12, 3, INK) },
      venceremos: p => { p.r(0, 0, 20, 20, '#e8a03a').disc(10, 9, 5, '#a82424').r(9, 9, 3, 10, '#a82424').r(6, 7, 8, 3, '#e8a03a') },
      love: p => { p.r(0, 0, 20, 20, '#f0e8e0').disc(7, 8, 4, INK).disc(13, 8, 4, INK).line(3, 9, 10, 17, INK, 3).line(16, 9, 10, 17, INK, 3).line(10, 3, 8, 16, '#f0e8e0') },
      crown: p => { p.r(0, 0, 20, 20, '#3a1a5a').line(3, 14, 5, 5, '#ffd040', 2).line(5, 5, 10, 12, '#ffd040', 2).line(10, 12, 14, 5, '#ffd040', 2).line(14, 5, 16, 14, '#ffd040', 2).r(3, 14, 14, 3, '#ffd040') },
      solstice: p => { p.r(0, 0, 20, 20, '#c8683a').disc(10, 13, 6, '#ffe8b0').r(0, 14, 20, 6, '#2a1c34') },
      dark: p => { p.r(0, 0, 20, 20, '#0c0a14').disc(10, 10, 6, '#e8e0f0').disc(12, 9, 5, '#0c0a14') },
      killing: p => { p.r(0, 0, 20, 20, '#8a9a8a').line(2, 18, 9, 6, '#3a4a3a', 2).line(18, 18, 10, 6, '#3a4a3a', 2).disc(10, 5, 2, '#c23a3a') },
      burning: p => { p.r(0, 0, 20, 20, '#1a0c08').disc(10, 11, 6, '#d8541c').disc(9, 12, 3, '#ffc83a').line(10, 5, 13, 1, '#ff7a2a', 2) },
      inferno: p => { p.r(0, 0, 20, 20, '#3a8a9a').r(3, 3, 6, 14, '#d8c890').r(11, 3, 6, 14, '#d86a4a').r(5, 6, 2, 8, '#3a8a9a') },
      nail: p => { p.r(0, 0, 20, 20, '#7a7a84').r(6, 3, 8, 2, INK).r(9, 5, 2, 11, INK).r(3, 16, 14, 2, '#5a3a24') },
    }
    for (const k in ps) poster(s, 'vo-' + k, ps[k])
  },
  terrain(p, d, ox, CW) {
    ground(p, d, ox, CW, {
      block(p, x, y, bx, dy) { const row = Math.floor(dy / 16), o = row % 2 * 8, q = (bx + o) % 16, c = dy > 96 ? '#1a0f1c' : ['#3a2438', '#442a40', '#341f34'][Math.floor(hash(Math.floor((bx + o) / 16), row) * 3)]; p.r(x, y, 8, 8, c); if (dy > 96) return; if (dy % 16 === 0) p.r(x, y, 8, 1, '#5a3a54'); else p.r(x, y + 6, 8, 2, '#1a0f1c'); if (q >= 8) p.r(x + 6, y, 2, 8, '#1a0f1c') },
      cap(p, x, y, bx) { p.r(x, y, 8, 6, Math.floor(bx / 8) % 2 ? '#d8ccc0' : '#2a2030').r(x, y, 8, 1, '#fff4e8').r(x, y + 6, 8, 2, '#1a0f1c') },
      slab(p, x, y, w) { p.r(x, y, w, 7, '#c88a4c').r(x, y, w, 1, '#ffe0a8').r(x, y + 6, w, 1, '#5a3420') },
    })
  },
  songs: {
    bar: song({ bar: 8, lv: [.02, 0], kick: 'X...X.x.', snare: '..X...X.', hat: 'x.xxx.xx', low: [[40, 40, 40, 40, 43, 43, 43, 43], [38, 38, 38, 38, 45, 45, 43, 42], [36, 36, 36, 36, 43, 43, 43, 43], [35, 35, 35, 35, 35, 38, 39, 39]], lead: [[71, _, 74, 76, _, _, 74, _], [_, 78, _, 76, 74, _, _, _], [71, _, 74, 79, _, _, 78, _], [76, _, 74, _, 71, _, 70, _]], pad: [[52, 59, 67], [50, 57, 66], [48, 55, 64], [47, 54, 63]], late: true, vol: .09 }),
    pit1: song({ bar: 8, kick: 'X.x.X.x.', snare: '..X...X.', hat: 'xxxxxxxx', low: [[40, 40, 52, 40, 40, 40, 50, 40], [40, 40, 52, 40, 43, 43, 45, 46]], lead: [[64, _, _, 67, _, _, 66, _], [64, _, _, 70, _, _, 69, _]], loud: true }),
    pit2: song({ bar: 8, kick: 'X.xXX.x.', snare: '..X...XX', hat: 'XxXxXxXx', low: [[40, 40, 52, 40, 43, 43, 55, 43], [36, 36, 48, 36, 38, 38, 39, 39]], lead: [[76, 79, _, 78, _, 76, 74, _], [72, 76, _, 74, _, 71, 70, _]], loud: true }),
    pit3: song({ bar: 8, kick: 'XxXxXxXx', snare: 'x.X.x.XX', hat: 'XXXXXXXX', low: [[40, 52, 40, 52, 43, 55, 43, 55], [45, 57, 45, 57, 46, 58, 47, 59]], lead: [[88, 86, 83, 86, 88, 91, 90, 86], [88, 86, 83, 81, 82, 83, 86, 87]], loud: true, vol: .09 }),
  },
  rules: s => new Flash(s),
  help(s, seen) { audio.sfx.light(true); s.cameras.main.flash(300); for (const e of seen) s.blind(e, 5); s.hp = Math.min(5, s.hp + 1) },
}

/** Moths fly between two points, forever: x0, y0, x1, y1 in tiles, seconds one way, and a head start. */
const MOTHS = [[30, 16, 36, 16, 2.2, 0], [50, 15.6, 50, 11, 1.9, 0], [54.5, 14, 54.5, 7.6, 2.1, .4], [105, 16.4, 109.5, 15, 2, 0], [115.5, 16.5, 115.5, 10, 2.3, .3], [121.5, 14, 126, 17, 2.1, 0]] as const
const EYES = [[65, 13.6], [70, 12.8], [75, 13.8]] as const, HOLD = 4.6
class Flash implements Rules {
  moths: { s: Spr; shot: Spr; t: number; on: number; d: typeof MOTHS[number] }[]; stills: { e: Foe; s: Spr; t: number }[] = []; eyes: Phaser.GameObjects.Sprite[]; gate: Phaser.GameObjects.Sprite; f?: Fight; light: Phaser.GameObjects.Graphics; lightT = 0; bye = 0; held = 0; chalk: Phaser.GameObjects.Text; read = false; shades = false
  constructor(public s: StageScene) {
    this.moths = MOTHS.map(d => { const k = s.physics.add.sprite(d[0] * T, d[1] * T, 'vo-moth').setDepth(4) as Spr; k.body.setAllowGravity(false); return { s: k, shot: this.frame(), t: d[5], on: 0, d } })
    this.eyes = EYES.map(([x, y]) => s.add.sprite(x * T, y * T, 'vo-eyes').setDepth(2)); this.gate = s.add.sprite(80 * T, 17 * T - 29, 'vo-gate').setDepth(1); this.light = s.add.graphics().setDepth(7)
    this.chalk = s.add.text(140.6 * T, 17 * T - 26, 'ΙΣΤΟΡΙΕΣ ΠΟΥ\nΔΕΝ ΣΟΥ\nΜΑΘΑΙΝΟΥΝ', { fontFamily: "'Press Start 2P', monospace", fontSize: '4px', color: '#e8f0e0', align: 'center', lineSpacing: 3 }).setOrigin(.5).setDepth(2).setAlpha(0)
    s.add.text(4.4 * T, 17 * T - 62, 'STONES', { fontFamily: "'Press Start 2P', monospace", fontSize: '10px', color: '#ff6aa0' }).setOrigin(.5).setDepth(1)
  }
  /** A photograph hanging in the air: solid from above. */
  frame() { const { s } = this, k = s.physics.add.sprite(-99, -99, 'vo-photo').setDepth(4) as Spr; k.body.setSize(44, 8).setOffset(1, 1); s.platform(k); s.physics.add.collider(s.p, k); k.body.enable = false; return k.setVisible(false) as Spr }
  show(k: Spr, x: number, y: number) { k.setVisible(true).setAlpha(1); k.body.enable = true; k.body.reset(x, y) }
  hide(k: Spr) { k.setVisible(false); k.body.enable = false }
  sound() { audio.sfx.light(true) }
  sees(x: number, y: number) { const p = this.s.p, dx = (x - p.x) * this.s.face; return dx > -14 && dx < 172 && Math.abs(y - p.y) < 34 + Math.max(0, dx) * .55 }
  use() {
    const { s } = this, p = s.p; s.bassCd = .55; this.sound(); this.lightT = .22; s.pose = 8; s.poseT = .18
    for (const m of this.moths) if (!m.on && this.sees(m.s.x, m.s.y)) { m.on = HOLD; m.s.setVisible(false); this.show(m.shot, m.s.x, m.s.y + 14); audio.sfx.check() }
    for (const e of s.foes) if (e.type !== 'quant' && !this.stills.some(k => k.e === e) && this.sees(e.s.x, e.s.y)) { const k = this.frame(); this.show(k, e.s.x, e.s.y + 6); this.stills.push({ e, s: k, t: HOLD }); s.blind(e, HOLD); e.s.setVisible(false) }
    this.eyes.forEach((k, i) => { if (!Number(k.frame.name) && this.sees(k.x, k.y)) { k.setFrame(1); audio.sfx.clink(); if (!this.locked(1)) { audio.sfx.door(); this.gate.setFrame(1) } else s.pop(k.x, k.y - 12, `${this.eyes.filter(q => Number(q.frame.name)).length}/3`, '#ffe2a0'); void i } })
    if (!this.read && this.sees(140.6 * T, 17 * T - 26)) { this.read = true; this.chalk.setAlpha(1); audio.sfx.record() }
    const r = s.pickups.find(k => k.kind === 'record' && k.i === 3); if (r && this.sees(r.s.x, r.s.y)) { this.held = HOLD; s.pop(r.s.x, r.s.y - 16, 'ΜΕΙΝΕ', '#cfe0ff') }
    const f = this.f; if (f && s.bossState === 'fight' && this.sees(f.spr.x, f.spr.y)) {
      if (f.state !== 'look') audio.sfx.clink(); else if (this.shades) { this.shades = false; f.t = 0; f.spr.setFrame(0); audio.sfx.crack(); s.pop(f.spr.x, f.spr.y - 50, 'ΤΑ ΓΥΑΛΙΑ!', '#ffe2a0') } else { f.state = 'dazed'; f.open = 2.7; f.spr.setFrame(3).setVelocityX(0); audio.sfx.boom(); s.pop(f.spr.x, f.spr.y - 50, 'ΠΕΝΤΕ ΣΤΑ ΠΕΝΤΕ', '#ffe2a0') }
    } void p
  }
  locked(i: number) { return i === 1 ? this.eyes.some(k => !Number(k.frame.name)) : i === 4 ? !this.read : false }
  touch(e: Foe) { return this.stills.some(k => k.e === e) }
  placed() { this.bye = 0 }
  update(dt: number) {
    const { s } = this, p = s.p; this.lightT -= dt; this.held -= dt; this.light.clear()
    if (this.lightT > 0) { const d = s.face; this.light.fillStyle(0xfffbe0, this.lightT * 2.6).fillTriangle(p.x + d * 6, p.y - 4, p.x + d * 172, p.y - 128, p.x + d * 172, p.y + 118).fillCircle(p.x + d * 8, p.y - 4, 12) }
    for (const m of this.moths) {
      if (m.on > 0) { m.on -= dt; m.shot.setAlpha(m.on < .8 ? .5 + .5 * Math.sign(Math.sin(s.clock * 30)) : 1); if (m.on <= 0) { m.on = 0; this.hide(m.shot); m.s.setVisible(true) } continue }
      const [x0, y0, x1, y1, sec] = m.d; m.t += dt; const k = .5 - .5 * Math.cos(m.t / sec * Math.PI); m.s.setPosition((x0 + (x1 - x0) * k) * T, (y0 + (y1 - y0) * k) * T + Math.sin(m.t * 9) * 1.5).setFrame(Math.floor(m.t * 9) % 2)
    }
    for (const k of this.stills.slice()) { k.t -= dt; if (k.t > 0 && k.e.s.active) { k.e.s.setPosition(k.s.x, k.s.y - 6).setVelocity(0, 0); k.s.setAlpha(k.t < .8 ? .5 + .5 * Math.sign(Math.sin(s.clock * 30)) : 1) } else { k.s.destroy(); if (k.e.s.active) k.e.s.setVisible(true); this.stills = this.stills.filter(o => o !== k) } }
    // The Twilight Sad: it always leaves a little faster than you can follow, unless a photograph holds it.
    const r = s.pickups.find(k => k.kind === 'record' && k.i === 3); if (r) { const near = p.x > 88 * T && p.x < 104 * T; if (this.held <= 0) this.bye = near ? Math.min(1, this.bye + dt / 3.4) : Math.max(0, this.bye - dt / 3); r.s.x = (92 + this.bye * 9.6) * T; r.s.setAlpha(this.held > 0 ? 1 : 1 - this.bye * .75); if (this.bye > .97 && this.held <= 0) r.s.setAlpha(.12) }
  }
  song() { return this.s.bossState === 'fight' ? 'pit' + ((this.s.boss?.phase ?? 0) + 1) : 'bar' }
  startBoss() { this.f = new Fight(this.s, 'vo-guard', 78, 46, 88) }
  resetBoss() { this.f!.again(); this.shades = false }
  bossStep(step: number, bar: number) {
    const f = this.f!, { s } = this, b = f.b, d = Math.sign(s.p.x - b.s.x) || 1; if (s.busy || f.open > 0 || f.wait > 0) return
    if (step === 0 && f.state === 'idle') { f.state = 'reach'; f.t = 0; f.vx = d; b.s.setFrame(2); audio.sfx.slam() }
    if (b.phase >= 1 && step === 6 && bar % 2) throwAt(s, 'vo-ring', 'wave', b.s.x + d * 34, f.floor - 9, d * 135, 0, 14, 11, 3)
    if (b.phase > 1 && step === 4 && bar % 2 === 0) throwAt(s, 'vo-case', 'drop', s.p.x, f.floor - 11 * T, 0, 0, 26, 26)
  }
  updateBoss(dt: number) {
    const f = this.f!, { s } = this, b = f.b, k = b.s, dx = s.p.x - k.x
    if (f.state === 'dazed') { k.setVelocityX(0).setAngle(Math.sin(s.clock * 9) * 3); if (f.open <= 0) { f.state = 'idle'; f.wait = .5; k.setAngle(0) } }
    else if (f.state === 'reach') { k.setVelocityX(f.t < .4 ? -f.vx * 14 : f.t < .95 ? f.vx * (215 + b.phase * 25) : 0); if (f.t >= .95) { f.state = 'look'; f.t = 0; this.shades = b.phase > 1; k.setFrame(this.shades ? 4 : 0) } }
    else if (f.state === 'look') { k.setVelocityX(0); if (f.t > 1.35) { f.state = 'idle'; f.wait = .35 } }
    else { k.setFrame(1).setVelocityX(Math.abs(dx) < 100 ? 0 : Math.sign(dx) * 40) }
    if (f.state === 'idle' || f.state === 'look') k.setFlipX(dx > 0)
    f.tick(dt, f.open > 0, !(f.state === 'reach' && f.t > .35)) // Only the grab hurts, so there is always a way past him.
  }
}

export const volkas: StageData = {
  id: 'volkas', editor: 'Γιάννης Βόλκας', title: 'ΠΕΝΤΕ ΣΤΑ ΠΕΝΤΕ', mod, five: 'Οι 5 πρώτοι της λίστας του για το 2026',
  width: 188, height: 26, sea: 23, start: [8, 15],
  skin: { walker: 'vo-phone', gull: 'vo-beer', quant: 'vo-case', heavy: 'vo-case', npc: 'vo-ed', power: 'vo-cam', terrain: 'own', sky: 'vo-sky', far: 'vo-far', mid: 'vo-mid', sea: 'vo-sea', clouds: 'vo-clouds', cloudTint: 0xffffff, rain: false },
  power: { kind: 'own', button: 'ΦΛΑΣ', found: 'ΦΩΤΟΓΡΑΦΙΚΗ ΜΗΧΑΝΗ!' }, assist: 'ΕΝΑ ΤΕΛΕΥΤΑΙΟ ΚΑΡΕ',
  solids: [[0, 17, 28, 9], [38, 17, 65, 9], [129, 17, 59, 9]],
  slabs: [[56.5, 6.4, 3], [111, 15, 2]], breaks: [], rivers: [], dice: [],
  enemies: [{ type: 'walker', x: 22, y: 17 }, { type: 'walker', x: 44, y: 17 }, { type: 'gull', x: 59, y: 13 }, { type: 'walker', x: 68, y: 17 }, { type: 'walker', x: 77, y: 17 }, { type: 'quant', x: 86, y: 8 }, { type: 'walker', x: 97, y: 17 }, { type: 'gull', x: 119, y: 10 }, { type: 'walker', x: 134, y: 17 }, { type: 'walker', x: 145, y: 17 }],
  records: [
    { x: 58, y: 5, cover: 'vo-chamber', real: 'Fontaines D.C. · Dopamine Chamber' }, { x: 80, y: 15.6, cover: 'vo-door', real: "And Also The Trees · The Devil's Door" }, { x: 115.5, y: 6.6, cover: 'vo-station', real: 'Station Model Violence · Station Model Violence' },
    { x: 92, y: 15.6, cover: 'vo-goodbye', real: "The Twilight Sad · It's The Long Goodbye" }, { x: 141, y: 13.6, cover: 'vo-stories', real: "Meryl Streek · Stories They Don't Teach You At School" },
  ],
  hearts: [[25, 16], [47, 16], [62, 16], [84, 16], [101, 16], [131, 16], [147, 16]],
  checkpoints: [[39.5, 17], [63, 17], [88, 17], [101.5, 17], [130.5, 17], [149, 17]],
  signs: [
    { x: 11, y: 17, text: 'Δέκατη τρίτη στη λίστα. Πίσω από τη μπάρα, μπροστά από τη σκηνή.' }, { x: 25, y: 17, text: 'Ό,τι φωτογραφίσεις με το ΦΛΑΣ μένει στον αέρα για λίγο. Πάτα πάνω του.' }, { x: 47.5, y: 17, text: 'Δύο νυχτοπεταλούδες, δύο καρέ. Περίμενε το σωστό ύψος.' },
    { x: 61.5, y: 17, text: 'Κάτι κοιτάζει μέσα από τα δέντρα.' }, { x: 89.5, y: 17, text: 'Ο αποχαιρετισμός κρατάει όσο κρατάει μια φωτογραφία.' }, { x: 137, y: 17, text: 'Στον μαυροπίνακα δεν φαίνεται τίποτα. Με αυτό το φως.' },
    { x: 151, y: 17, text: 'Κρύβει τον φακό με το χέρι. Μόλις ορμήσει για να σε πιάσει, κοιτάζει. Αλλιώς περνάς από δίπλα του.' },
  ],
  // Verbatim from "Τα καλύτερα άλμπουμ του 2026".
  posters: [
    { x: 18, y: 17, art: 'vo-mirror', artist: 'Interpol', album: 'This Mirror Weighs A Ton', quote: 'Ο καλύτερός τους δίσκος εδώ και πολλά χρόνια' }, { x: 41.5, y: 17, art: 'vo-venceremos', artist: 'Villagers Of Ioannina City', album: 'Venceremos', quote: 'Δεν έχει σημασία αν κερδίσεις αρκεί να μην σταματήσεις να αγωνίζεσαι' },
    { x: 45, y: 17, art: 'vo-love', artist: 'Converge', album: 'Love Is Not Enough', quote: 'Ανίκανοι να κάνουν λάθος' }, { x: 59, y: 17, art: 'vo-crown', artist: 'Crown Lands', album: 'Apocalypse', quote: 'In Canada we trust και στους απογόνους των Rush' },
    { x: 72.5, y: 17, art: 'vo-dark', artist: 'Chelsea Wolfe', album: 'The Dark', quote: 'Παρά τον τίτλο, ο δίσκος είναι πιο φωτεινός συγκριτικά με το παρελθόν της Chelsea.' }, { x: 83, y: 17, art: 'vo-solstice', artist: 'A.A. Williams', album: 'Solstice', quote: 'Συγκινητικές μελωδίες και ερμηνείες' },
    { x: 95.5, y: 17, art: 'vo-killing', artist: 'Emma Ruth Rundle', album: 'These Killing Times', quote: 'Όμορφο και ώριμο songwriting από την δραστήρια Emma' }, { x: 99.5, y: 17, art: 'vo-burning', artist: 'Neurosis', album: 'An Undying Love For A Burning World', quote: 'Neurosis με Aaron Turner, τι άλλο χρειαζόμαστε;' },
    { x: 133, y: 17, art: 'vo-inferno', artist: 'Boards Of Canada', album: 'Inferno', quote: 'Μεγάλη επιστροφή από τους lo-fi μάστορες' }, { x: 145.5, y: 17, art: 'vo-nail', artist: 'Disfear', album: 'The Last Nail', quote: 'Δημιουργικότητα μέσω της απώλειας' },
  ],
  props: [{ x: 4.4, y: 14.2, kind: 'vo-sign' }, { x: 4, y: 17, kind: 'vo-bar' }, { x: 8.5, y: 17, kind: 'vo-stool' }, { x: 65, y: 17, kind: 'vo-tree' }, { x: 70, y: 17, kind: 'vo-tree' }, { x: 75, y: 17, kind: 'vo-tree' }, { x: 91, y: 17, kind: 'vo-lamp' }, { x: 102, y: 17, kind: 'vo-lamp' }, { x: 131.5, y: 17, kind: 'vo-depart' }, { x: 140.6, y: 17, kind: 'vo-board' }, { x: 154.5, y: 17, kind: 'vo-barrier' }],
  skies: [], chaos: ['ΚΟΥΝΗΜΕΝΗ', 'ΚΛΙΚ!', 'ΕΚΤΟΣ ΚΑΔΡΟΥ'], carvings: [], cave: [0, 0], bass: [14.5, 15.8],
  boss: { x0: 152, x1: 186, floor: 17, name: 'Ο ΣΕΚΙΟΥΡΙΤΑΣ', kind: 'own', acts: ['ΟΧΙ ΦΛΑΣ', 'ΜΑΥΡΑ ΓΥΑΛΙΑ'] },
  // From the profile's own bio.
  ending: ['«Χωρίς μουσικά όρια αλλά δηλωμένος fan»', '«Μοιράζει τον χρόνο του ανάμεσα στο Stones Rock Bar στη Θεσσαλονίκη, το Rocking.gr,»', '«τις συναυλιακές φωτογραφήσεις και τα δίδυμα παιδιά του.»'],
}
