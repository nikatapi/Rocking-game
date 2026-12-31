import type { StageData } from './types'
import type { Mod, Rules } from '../engine/mod'
import type { Spr, StageScene } from '../engine/StageScene'
import type { Pen } from '../engine/art'
import * as audio from '../engine/audio'
import { canvas, poster, sheet, skyOf } from '../engine/art'
import { Fight, INK, T, editor, ground, hash, pool, puffs, skyline, song, throwAt } from '../engine/kit'

const _ = null
const covers: Record<string, (p: Pen) => void> = {
  'sk-valentine': p => { p.r(1, 1, 16, 16, '#0c1a4a').disc(6, 7, 3, '#4a8aff').disc(12, 7, 3, '#4a8aff'); for (let i = 0; i < 7; i++) p.r(3 + i, 8 + i, 13 - i * 2, 1, '#4a8aff'); p.r(8, 7, 2, 4, '#c8e0ff') },
  'sk-gold': p => { p.r(1, 1, 16, 16, '#3a3a3a').disc(9, 8, 6, '#d8c0a0').r(5, 12, 8, 4, '#d8c0a0').disc(7, 6, 1, '#ffc83a').disc(11, 5, 1, '#ffc83a').disc(9, 9, 2, '#ffc83a').disc(12, 10, 1, '#ffc83a') },
  'sk-opera': p => { p.r(1, 1, 16, 16, '#f0d890').r(1, 1, 5, 16, '#c23a5a').r(12, 1, 5, 16, '#c23a5a').r(1, 1, 16, 3, '#a82a48').disc(9, 11, 3, '#3a8a9a') },
  'sk-deuce': p => { p.r(1, 1, 16, 16, '#7a2a1c').r(3, 4, 6, 9, '#fff').r(9, 6, 6, 9, '#fff').r(5, 7, 2, 3, '#d82a2a').r(11, 9, 2, 3, INK) },
  'sk-love': p => { p.r(1, 1, 16, 16, '#fff0c8').disc(9, 9, 6, '#ffc86a').disc(9, 9, 3, '#e85a3a').line(2, 2, 5, 5, INK).line(16, 2, 13, 5, INK).line(2, 16, 5, 13, INK).line(16, 16, 13, 13, INK) },
}
const platter = (p: Pen, x: number, y: number, r: number, label: string) => { p.disc(x, y, r, '#16141c'); for (let q = r - 3; q > r * .4; q -= 4) p.disc(x, y, q, '#24212e').disc(x, y, q - 1.5, '#16141c'); p.disc(x, y, r * .36, label).disc(x, y, 1.6, '#fff4d8') }

const mod: Mod = {
  badge(s) {
    for (const k in covers) sheet(s, 'cover-' + k, 18, 18, [covers[k]])
    editor(s, 'sk-ed', '#8a5a2a', '#64401c', '#4a3a5a', (p, b) => { p.r(18, 17 + b, 4, 14, '#e8dcc0').r(15, 17 + b, 2, 9, '#c89a60').r(24, 17 + b, 2, 9, '#c89a60'); platter(p, 32, 26 + b, 8, '#e8703a') })
    // Wallpaper from some earlier decade.
    skyOf(s, 'sk-sky', [[238, 206, 148], [234, 192, 128], [226, 172, 104], [214, 150, 84]], p => { for (let y = 0; y < 7; y++) for (let x = 0; x < 11; x++) { const X = x * 48 + (y % 2) * 24, Y = y * 42; p.g.globalAlpha = .5; p.disc(X, Y, 20, '#d8843a').disc(X, Y, 15, '#f0d8a0').disc(X, Y, 10, '#8a9a4a').disc(X, Y, 5, '#f0d8a0') } p.g.globalAlpha = 1 })
    canvas(s, 'sk-far', 512, 256, p => { for (let i = 0; i < 8; i++) { const x = i * 64 + 6, h = [70, 104, 58, 90, 120, 66, 96, 78][i], y = 214 - h, w = 50; p.r(x, y, w, h + 50, '#a8643a').r(x, y, w, 3, '#d08a50').r(x + w - 4, y, 4, h + 50, '#84482a'); if (i % 2) { p.r(x + 6, y + 9, w - 12, h * .4, '#64341f'); for (let j = 0; j < 7; j++) p.r(x + 8, y + 12 + j * 5, w - 16, 1, '#d08a50'); p.disc(x + 14, y + h * .4 + 22, 6, '#f0d8a0').disc(x + 36, y + h * .4 + 22, 6, '#f0d8a0') } else { p.disc(x + w / 2, y + 26, 18, '#64341f').disc(x + w / 2, y + 26, 12, '#84482a').disc(x + w / 2, y + 26, 5, '#d08a50'); p.r(x + 8, y + 52, w - 16, 5, '#f0d8a0') } } p.r(0, 212, 512, 60, '#84482a') })
  },
  art(s) {
    skyline(s, 'sk-mid', '#5a3020', '#8a5030', x => [50, 36, 58, 44][Math.floor(x / 128) % 4], (p, y) => { for (let i = 0; i < 4; i++) { const x = i * 128 + 20, b = y(x); platter(p, x + 24, b - 1, 20, ['#8a9a4a', '#e8703a', '#3a8a9a', '#c23a5a'][i]); p.r(x - 4, b, 60, 22, '#5a3020').r(x + 56, b - 12, 3, 14, '#c89a60').line(x + 57, b - 11, x + 36, b - 6, '#c89a60', 2) } })
    pool(s, 'sk-sea', [90, 48, 34], [44, 22, 20], '#e8a05a', 1301); puffs(s, 'sk-clouds', '#e0a868', '#f0c890', 1305)
    sheet(s, 'sk-pick', 26, 24, [p => { platter(p, 13, 12, 11, '#e8703a'); p.r(11, 9, 1, 6, '#fff4d8').r(14, 9, 2, 6, '#fff4d8') }])
    sheet(s, 'sk-deck', 160, 16, [p => { p.r(0, 0, 160, 5, '#16141c').r(0, 0, 160, 1, '#5a5468').r(4, 5, 152, 9, '#7a4a2c').r(4, 5, 152, 2, '#c88a4c').r(4, 13, 152, 2, '#4a2a1c'); for (let i = 0; i < 6; i++) p.disc(16 + i * 26, 9, 2, '#ffe2a0') }])
    sheet(s, 'sk-arrow', 12, 8, [p => p.r(0, 3, 7, 2, '#ffe2a0').line(6, 0, 11, 4, '#ffe2a0', 2).line(6, 7, 11, 4, '#ffe2a0', 2)])
    sheet(s, 'sk-ledge', 44, 10, [p => p.r(0, 0, 44, 8, '#e8703a').r(0, 0, 44, 2, '#ffc890').r(0, 6, 44, 2, '#a84420').r(19, 2, 6, 4, '#fff4d8')])
    // The bad ones: a scratched single, a flying cassette with its tape out, an eight-track player.
    sheet(s, 'sk-single', 26, 28, [0, 1].map(k => (p: Pen) => { platter(p, 13, 11, 10, '#c23a5a'); p.r(8, 7, 3, 3, '#fff').r(15, 7, 3, 3, '#fff').r(9, 8, 1, 2, INK).r(16, 8, 1, 2, INK).line(4, 3, 9, 6, '#c8c8d8').r(7 - k, 22, 4, 5, '#5a3020').r(15 + k, 22, 4, 5, '#5a3020') }))
    sheet(s, 'sk-tape', 30, 22, [0, 1].map(k => (p: Pen) => p.r(3, 3, 24, 14, '#e8dcc0').r(3, 3, 24, 2, '#fff8e8').r(6, 6, 18, 5, '#3a8a9a').disc(10, 9, 2, '#fff').disc(20, 9, 2, '#fff').r(10, 9, 1, 1, INK).r(20, 9, 1, 1, INK).line(9, 17, k ? 5 : 11, 21, '#5a3020').line(20, 17, k ? 24 : 18, 21, '#5a3020')))
    sheet(s, 'sk-eight', 32, 32, [0, 1].map(k => (p: Pen) => p.r(1, 3, 30, 27, '#3a3a44').r(1, 3, 30, 3, '#8a94a0').r(5, 10, 22, 9, k ? '#c23a5a' : '#8a9a4a').r(5, 22, 22, 3, INK)))
    // A head full of gold: three holes and what is behind them.
    sheet(s, 'sk-head', 92, 104, [p => p.disc(46, 42, 38, '#c8a888').disc(38, 34, 26, '#dcc0a0').r(28, 74, 36, 28, '#c8a888').r(20, 100, 54, 4, '#8a6a54').disc(30, 36, 8, '#3a2420').disc(58, 32, 9, '#3a2420').disc(46, 58, 7, '#3a2420').disc(70, 52, 5, '#3a2420').line(12, 70, 24, 78, '#a88868', 2)])
    sheet(s, 'sk-curtain', 120, 84, [0, 1, 2, 3].map(k => (p: Pen) => { const w = [58, 46, 26, 10][k]; p.r(0, 0, 120, 84, '#6a2a34').r(5, 8, 110, 70, '#2a1420').r(5, 60, 110, 18, '#c88a4c'); p.disc(60, 34, 20, '#f0d890').disc(68, 30, 16, '#2a1420').r(20, 44, 14, 16, '#3a8a9a').r(88, 40, 12, 20, '#8a9a4a'); for (const [x, d] of [[5, 1], [115, -1]]) for (let i = 0; i < w; i += 5) p.r(d > 0 ? x + i : x - i - 5, 8, 5, 70, i % 10 ? '#a82a48' : '#c23a5a'); p.r(0, 0, 120, 10, '#c23a5a').r(0, 8, 120, 3, '#ffd070'); for (let i = 0; i < 3; i++) p.disc(48 + i * 12, 5, 2.5, i < k ? '#ffe28a' : '#6a1a2c') }))
    sheet(s, 'sk-lamp', 40, 44, [0, 1].map(k => (p: Pen) => { const c = k ? '#ff6a4a' : '#6a4a4a'; p.disc(13, 13, 9, c).disc(27, 13, 9, c); for (let i = 0; i < 18; i++) p.r(4 + i * .9, 16 + i, 32 - i * 1.8, 1, c); p.disc(12, 11, 3, k ? '#fff0c8' : '#8a6a6a').r(17, 34, 6, 10, '#5a3020') }))
    for (const [k, c, l] of [['bad', '#16141c', '#c23a5a'], ['good', '#e8b83a', '#fff4d8']] as const) sheet(s, 'sk-roll-' + k, 24, 24, [0, 1].map(q => (p: Pen) => { p.disc(12, 12, 10, c).disc(12, 12, 7, k === 'bad' ? '#2e2a3a' : '#ffd86a').disc(12, 12, 6, c).disc(12, 12, 4, l).r(q ? 11 : 4, q ? 3 : 11, 2, 3, '#fff') }))
    // The jukebox. 1: singing. 2: choking on its own record.
    sheet(s, 'sk-juke', 86, 104, [0, 1, 2].map(k => (p: Pen) => {
      p.disc(43, 34, 33, '#a83a2a').r(10, 34, 66, 68, '#a83a2a').disc(43, 34, 28, '#ffc83a').r(15, 34, 56, 62, '#ffc83a').disc(43, 34, 24, '#5a2418').r(19, 34, 48, 58, '#5a2418'); platter(p, 43, 30, 16, k === 2 ? '#d8d8e0' : '#e8703a')
      p.r(26, 24, 10, k === 2 ? 2 : 8, '#fff').r(50, 24, 10, k === 2 ? 2 : 8, '#fff'); if (k !== 2) p.r(29, 27, 4, 5, INK).r(51, 27, 4, 5, INK).line(24, 20, 37, 24, INK, 2).line(62, 20, 49, 24, INK, 2)
      p.r(22, 50, 42, k === 1 ? 20 : 10, INK); for (let i = 0; i < 6; i++) p.r(23 + i * 7, 50, 5, 4, '#fff4d8'); p.r(22, 76, 42, 3, '#ffc83a').r(22, 82, 42, 3, '#ffc83a').r(22, 88, 42, 3, '#ffc83a').r(10, 98, 66, 6, '#3a1a14').r(12, 40, 3, 50, '#3ab0a8').r(71, 40, 3, 50, '#3ab0a8')
    }))
    sheet(s, 'sk-needle', 26, 20, [p => p.r(3, 1, 20, 8, '#c8d0d8').r(3, 1, 20, 2, '#fff').r(9, 9, 8, 5, '#c23a5a').r(12, 14, 2, 5, '#fff')])
    const props: Record<string, [number, number, (p: Pen) => void]> = {
      gramo: [46, 56, p => { p.r(8, 40, 30, 15, '#7a4a2c').r(8, 40, 30, 2, '#c88a4c').r(6, 37, 34, 3, '#16141c').line(30, 38, 26, 24, '#c89a3a', 3); for (let i = 0; i < 18; i++) p.line(26, 24, 4 + i * 1.4, 3 + i * .9, i % 4 ? '#e8b83a' : '#c89a3a', 2); p.disc(12, 12, 6, '#8a5a20') }],
      piano: [74, 54, p => { p.r(2, 4, 70, 32, '#1c2a5a').r(2, 4, 70, 2, '#4a6ab0').r(0, 34, 74, 6, '#0c1a3a'); for (let i = 0; i < 17; i++) p.r(3 + i * 4, 34, 3, 5, '#fff4d8'); p.r(5, 40, 5, 14, '#0c1a3a').r(64, 40, 5, 14, '#0c1a3a').r(12, 0, 5, 5, '#ffb82a').r(54, 1, 9, 3, '#c8d0d8') }],
      radio: [50, 34, p => { p.r(1, 3, 48, 30, '#7a4a2c').r(1, 3, 48, 2, '#c88a4c').r(5, 8, 22, 20, '#d8b888'); for (let i = 0; i < 6; i++) p.r(6 + i * 3.5, 9, 1, 18, '#a87848'); p.r(31, 8, 14, 8, '#ffe2a0').r(37, 8, 1, 8, '#d82a2a').disc(34, 23, 3, '#3a2014').disc(42, 23, 3, '#3a2014') }],
      cards: [40, 48, p => { p.r(2, 10, 20, 28, '#fff').r(4, 13, 3, 5, INK).disc(12, 24, 5, INK).r(11, 26, 2, 6, INK).r(18, 4, 20, 28, '#fff').r(20, 7, 3, 5, '#d82a2a').disc(26, 16, 3, '#d82a2a').disc(31, 16, 3, '#d82a2a').line(24, 18, 28, 23, '#d82a2a', 3).line(33, 18, 28, 23, '#d82a2a', 3).r(19, 32, 3, 16, '#5a3020') }],
    }
    for (const k in props) sheet(s, 'prop-sk-' + k, props[k][0], props[k][1], [props[k][2]])
    const ps: Record<string, (p: Pen) => void> = {
      deface: p => { p.r(0, 0, 20, 20, '#8aa87a').r(2, 5, 16, 10, '#c8d8b0').disc(10, 10, 4, '#4a6a3a').line(4, 4, 16, 16, '#d82a2a', 2) },
      tomorrow: p => { p.r(0, 0, 20, 20, '#14142a').disc(10, 13, 7, '#3a3a6a').r(0, 14, 20, 6, '#0c0c18').disc(10, 12, 3, '#6a5a9a') },
      mirrors: p => { p.r(0, 0, 20, 20, '#5a2a5a'); for (let i = 0; i < 4; i++) p.r(2 + i * 2, 2 + i * 2, 16 - i * 4, 16 - i * 4, i % 2 ? '#5a2a5a' : '#c8d8e8') },
      zero: p => { p.r(0, 0, 20, 20, '#e8a84a').disc(10, 10, 7, '#2a3a5a').disc(10, 10, 4, '#e8a84a').line(1, 10, 19, 10, '#2a3a5a') },
      times: p => { p.r(0, 0, 20, 20, '#c8c0b0').line(10, 19, 10, 4, '#3a3a3a', 2).line(10, 9, 4, 4, '#3a3a3a').line(10, 11, 16, 6, '#3a3a3a').r(0, 17, 20, 3, '#8a3a2a') },
      hotel: p => { p.r(0, 0, 20, 20, '#1a2a4a').r(5, 3, 10, 17, '#d8c8a0'); for (let i = 0; i < 6; i++) p.r(7 + (i % 2) * 4, 5 + Math.floor(i / 2) * 4, 2, 2, i === 3 ? '#ffc83a' : '#1a2a4a') },
      little: p => { p.r(0, 0, 20, 20, '#ff8ab0').line(7, 15, 7, 5, INK, 2).line(7, 5, 14, 4, INK, 2).line(14, 4, 14, 13, INK, 2).disc(5, 15, 2, INK).disc(12, 13, 2, INK) },
      happy: p => { p.r(0, 0, 20, 20, '#f0e8d0').disc(10, 10, 6, '#ffc83a').r(7, 8, 2, 2, INK).r(12, 8, 2, 2, INK).line(7, 13, 10, 14, INK).line(10, 14, 13, 13, INK) },
      chrome: p => { p.r(0, 0, 20, 20, '#3a3a44').r(3, 8, 14, 5, '#d8e0e8').r(3, 8, 14, 1, '#fff').disc(6, 14, 2, '#8a94a0').disc(14, 14, 2, '#8a94a0') },
      light: p => { p.r(0, 0, 20, 20, '#3a8a9a').disc(10, 8, 5, '#fff0a0').r(0, 14, 20, 6, '#1c4a54').line(10, 8, 2, 1, '#fff0a0').line(10, 8, 18, 1, '#fff0a0') },
    }
    for (const k in ps) poster(s, 'sk-' + k, ps[k])
  },
  terrain(p, d, ox, CW) {
    ground(p, d, ox, CW, {
      block(p, x, y, bx, dy, k) { const row = Math.floor(dy / 8), u = Math.floor(bx / 32) + row % 2, c = ['#a8643a', '#98582f', '#b06c40'][Math.floor(hash(u, row + k) * 3)]; p.r(x, y, 8, 8, dy > 110 ? '#4a2a1c' : c); if (dy < 110) { p.r(x, y + 7, 8, 1, '#6a3a20'); if ((bx / 8 + (row % 2) * 2) % 4 === 0) p.r(x, y, 1, 8, '#6a3a20') } },
      cap(p, x, y, bx) { p.r(x, y, 8, 6, Math.floor(bx / 8) % 2 ? '#8a9a4a' : '#7a8a3e').r(x, y, 8, 1, '#c8d080').r(x, y + 6, 8, 2, '#5a6428') },
      slab(p, x, y, w) { p.r(x, y, w, 7, '#7a4a2c').r(x, y, w, 1, '#d89a5a').r(x, y + 6, w, 1, '#4a2a1c') },
    })
  },
  songs: {
    old: song({ bar: 6, lv: [.02, 0], kick: 'X..x..', snare: '...X..', hat: 'x.xx.x', low: [[33, _, _, 40, _, _], [38, _, _, 45, _, _], [40, _, _, 35, _, _], [33, _, 36, 38, 39, 40]], lead: [[72, _, 71, 69, _, _], [_, 74, _, 77, 76, 74], [71, _, _, 68, _, 71], [69, _, _, _, _, 64]], pad: [[57, 60, 64], [57, 62, 65], [56, 59, 62], [57, 60, 64]], voice: 'triangle', vol: .14, long: 2 }),
    juke1: song({ bar: 8, kick: 'X...X...', snare: '..X...X.', hat: 'x.xxx.xx', low: [[33, 33, 37, 37, 40, 40, 42, 42], [43, 43, 42, 42, 40, 40, 37, 37]], lead: [[_, 69, _, 72, 73, _, 69, _]], vol: .12, late: true }),
    juke2: song({ bar: 8, kick: 'X.x.X.x.', snare: '..X...X.', hat: 'xxxxxxxx', low: [[33, 45, 37, 49, 40, 52, 42, 54], [38, 50, 42, 54, 45, 57, 47, 59]], lead: [[81, _, 81, 79, _, 76, 75, 73], [74, _, 74, 76, _, 78, 81, _]], loud: true, vol: .1, late: true }),
    juke3: song({ bar: 8, kick: 'X.xXX.xX', snare: '..X...XX', hat: 'XxXxXxXx', low: [[33, 45, 37, 49, 40, 52, 42, 54], [40, 52, 44, 56, 47, 59, 50, 49]], lead: [[93, 91, 88, 87, 85, 81, 84, 85], [88, 86, 83, 80, 76, 80, 83, 86]], loud: true, vol: .09, late: true }),
  },
  rules: s => new Side(s),
  help(s, seen) { audio.sfx.record(); for (const e of seen) { e.dir *= -1; s.blind(e, 5) } s.hp = Math.min(5, s.hp + 3) },
}

/** Turntables to walk on: from, to, top, and which way they turn on side A. */
const DECKS = [[26, 36, 17, -1], [62, 71, 17, -1], [128, 138, 17, -1]] as const
/** Records on edge with four ledges: centre, radius, direction on side A. */
const WHEELS = [[51.5, 14.5, 4.4, 1], [89.4, 14, 3.9, 1], [100.6, 14, 3.9, -1]] as const
class Side implements Rules {
  b = 1; w: { s: Spr[]; o: Phaser.GameObjects.Sprite; a: number }[]; arrows: Phaser.GameObjects.Sprite[][]; gold = 0; act = 0; curtain: Phaser.GameObjects.Sprite; lamp: Phaser.GameObjects.Sprite; g: Phaser.GameObjects.Graphics; f?: Fight; rolls: { s: Spr; good: boolean; back: boolean }[] = []; n = 0
  constructor(public s: StageScene) {
    this.w = WHEELS.map(([x, y, r], i) => { const key = `sk-wheel-${i}`, R = r * T; if (!s.textures.exists(key)) canvas(s, key, R * 2, R * 2, p => platter(p, R, R, R, ['#e8703a', '#3a8a9a', '#c23a5a'][i])); return { a: .4, o: s.add.sprite(x * T, y * T, key).setDepth(1).setAlpha(.92), s: [0, 1, 2, 3].map(() => { const k = s.physics.add.sprite(x * T, y * T, 'sk-ledge').setDepth(3) as Spr; s.platform(k); k.body.setSize(44, 8).setOffset(0, 1); s.physics.add.collider(s.p, k); return k }) } })
    for (const [x0, x1, y] of DECKS) s.add.image((x0 + x1) / 2 * T, y * T + 7, 'sk-deck').setDisplaySize((x1 - x0) * T, 16).setDepth(2.2)
    this.arrows = DECKS.map(([x0, x1, y]) => [0, 1, 2].map(() => s.add.sprite(x0 * T, y * T + 3, 'sk-arrow').setDepth(2.4))); void this.arrows
    s.add.image(66.5 * T, 17 * T - 52, 'sk-head').setDepth(1); this.g = s.add.graphics().setDepth(1.2); this.curtain = s.add.sprite(78.5 * T, 17 * T - 42, 'sk-curtain').setDepth(1); this.lamp = s.add.sprite(118 * T, 17 * T - 22, 'sk-lamp').setDepth(1)
  }
  sound() { audio.sfx.paste() }
  use() {
    const { s } = this, x = s.p.x / T; s.bassCd = .5; this.b *= -1; this.sound(); audio.sfx.rub?.(); s.pop(s.p.x, s.p.y - 24, this.b > 0 ? 'ΠΛΕΥΡΑ Α' : 'ΠΛΕΥΡΑ Β', '#fff4d8')
    if (Math.abs(x - 78.5) < 5 && this.act < 3) { this.act++; this.curtain.setFrame(this.act); audio.sfx.drum(0); s.pop(78.5 * T, 10.4 * T, ['', 'ΠΡΑΞΗ 1', 'ΠΡΑΞΗ 2', 'ΠΡΑΞΗ 3'][this.act], '#ffe2a0'); if (this.act === 3) audio.sfx.record() }
    for (const e of s.foes) if (e.type === 'walker' && Math.abs(e.s.x - s.p.x) < 200) e.dir *= -1
    for (const r of this.rolls) { r.back = !r.back; r.s.setVelocityX(-r.s.body.velocity.x) }
  }
  evil() { return this.s.foes.some(e => e.type !== 'quant' && e.x0 > 108 * T && e.x0 < 127 * T) }
  locked(i: number) { return i === 1 ? this.gold < 1 : i === 2 ? this.act < 3 : i === 4 ? this.evil() : false }
  update(dt: number) {
    const { s } = this, p = s.p, foot = p.body.bottom, stand = p.body.blocked.down || p.body.touching.down
    DECKS.forEach(([x0, x1, y, d], i) => {
      const v = d * this.b * 118; this.arrows[i].forEach((q, j) => { const L = (x1 - x0) * T - 16; q.setFlipX(v < 0).setX(x0 * T + 8 + (((j * L / 3 + s.clock * v) % L) + L) % L) })
      if (s.busy || !stand || Math.abs(foot - y * T) > 4 || p.x < x0 * T || p.x > x1 * T) return
      p.x += v * dt; if (i === 1 && this.gold < 1 && p.body.velocity.x * v < -900) { const was = Math.floor(this.gold * 6); this.gold = Math.min(1, this.gold + dt / 2.6); if (Math.floor(this.gold * 6) > was) audio.sfx.key(was); if (this.gold >= 1) { audio.sfx.record(); s.burst(66.5 * T, 13 * T, 0xffc83a, 40) } }
    })
    // The gold rises behind the holes as somebody runs under it.
    this.g.clear().fillStyle(0xffc83a); const top = (y: number, r: number) => Math.max(0, Math.min(r * 2, (y + r) - (68 - this.gold * 48))); for (const [x, y, r] of [[30, 36, 8], [58, 32, 9], [46, 58, 7], [70, 52, 5]]) { const h = top(y, r); for (let q = 0; q < h; q++) { const w = Math.sqrt(Math.max(0, r * r - (r - q) ** 2)); this.g.fillRect(66.5 * T - 46 + x - w, 17 * T - 104 + y + r - q, w * 2, 1) } }
    this.w.forEach((w, i) => { const [x, y, r, d] = WHEELS[i]; w.a += d * this.b * dt * .82; w.o.setRotation(w.a); w.s.forEach((k, j) => { const a = w.a + j * Math.PI / 2, X = (x + Math.cos(a) * r) * T, Y = (y + Math.sin(a) * r) * T; const on = !s.busy && stand && Math.abs(foot - (k.y - 4)) < 5 && Math.abs(p.x - k.x) < 27; if (on) { p.x += X - k.x; p.y += Y - k.y } k.setPosition(X, Y) }) })
    this.lamp.setFrame(this.evil() ? 0 : 1)
  }
  song() { return this.s.bossState === 'fight' ? 'juke' + ((this.s.boss?.phase ?? 0) + 1) : 'old' }
  startBoss() { this.f = new Fight(this.s, 'sk-juke', 72, 64, 98) }
  resetBoss() { this.f!.again(); this.clear(); this.n = 0 }
  clear() { for (const r of this.rolls) r.s.destroy(); this.rolls = [] }
  bossStep(step: number, bar: number) {
    const f = this.f!, { s } = this, b = f.b; if (s.busy || f.open > 0 || f.wait > 0) return
    if (step === 0 || (b.phase > 0 && step === 4 && bar % 2)) { const good = ++this.n % 4 === 3, d = Math.sign(s.p.x - b.s.x) || 1, k = s.physics.add.sprite(b.s.x + d * 40, f.floor - 12, good ? 'sk-roll-good' : 'sk-roll-bad').setDepth(4) as Spr; k.body.setAllowGravity(false).setSize(16, 18); k.setVelocityX(d * (good ? 95 : 128 + b.phase * 16)); this.rolls.push({ s: k, good, back: false }); b.s.setFrame(1); f.t = 0; audio.sfx.throw() }
    if (b.phase > 1 && step === 2 && bar % 2 === 0) throwAt(s, 'sk-needle', 'drop', s.p.x, f.floor - 11 * T, 0, 0, 14, 16)
  }
  updateBoss(dt: number) {
    const f = this.f!, { s } = this, b = f.b, k = b.s, p = s.p, dx = p.x - k.x
    k.setVelocityX(f.open > 0 || Math.abs(dx) < 130 ? 0 : Math.sign(dx) * 26).setFlipX(dx > 0).setAngle(f.open > 0 ? Math.sin(s.clock * 16) * 3 : 0).setFrame(f.open > 0 ? 2 : f.t < .3 ? 1 : 0)
    for (const r of this.rolls.slice()) {
      r.s.setAngle(r.s.angle + r.s.body.velocity.x * dt * 5); const gone = () => { r.s.destroy(); this.rolls = this.rolls.filter(o => o !== r) }
      if (r.back && Math.abs(r.s.x - k.x) < 36) { gone(); if (r.good) { b.hp = Math.min(b.max, b.hp + 2); s.pop(k.x, k.y - 58, 'ΚΡΙΜΑ!', '#ffd070'); audio.sfx.heart() } else { f.hit(7); f.open = 1.9; audio.sfx.crack(); s.pop(k.x, k.y - 58, 'ΚΑΚΗ ΜΟΥΣΙΚΗ!', '#ffe2a0') } }
      else if (!s.busy && !r.back && Math.abs(r.s.x - p.x) < 14 && Math.abs(r.s.y - p.y) < 22) { if (r.good) { gone(); s.hp = Math.min(5, s.hp + 1); audio.sfx.heart(); s.pop(p.x, p.y - 24, 'ΚΑΛΗ ΜΟΥΣΙΚΗ!', '#ffe2a0') } else if (s.inv <= 0) { s.hurtPlayer(r.s.x); gone() } }
      else if (r.s.x < f.left - 60 || r.s.x > f.right + 60) gone()
    }
    if (!f.tick(dt, f.open > 0, f.open > 0)) this.clear()
  }
}

export const sakkalis: StageData = {
  id: 'sakkalis', editor: 'Κώστας Σακκαλής', title: 'ΔΥΟ ΕΙΔΗ ΜΟΥΣΙΚΗΣ', mod,
  width: 188, height: 26, sea: 23, start: [5, 15],
  skin: { walker: 'sk-single', gull: 'sk-tape', quant: 'sk-eight', heavy: 'sk-eight', npc: 'sk-ed', power: 'sk-pick', terrain: 'own', sky: 'sk-sky', far: 'sk-far', mid: 'sk-mid', sea: 'sk-sea', clouds: 'sk-clouds', cloudTint: 0xffffff, rain: false },
  power: { kind: 'own', button: 'ΠΛΕΥΡΑ', found: 'ΔΕΥΤΕΡΗ ΠΛΕΥΡΑ!' }, assist: 'ΚΑΛΗ ΜΟΥΣΙΚΗ',
  solids: [[0, 17, 26, 9], [36, 17, 10, 9], [57, 17, 27, 9], [106, 17, 22, 9], [138, 17, 50, 9]],
  slabs: [[26, 17, 10], [128, 17, 10]], breaks: [], rivers: [], dice: [],
  enemies: [{ type: 'walker', x: 21, y: 17 }, { type: 'gull', x: 42, y: 12 }, { type: 'walker', x: 59.5, y: 17 }, { type: 'quant', x: 74, y: 8 }, { type: 'gull', x: 95, y: 6 }, { type: 'walker', x: 111, y: 17 }, { type: 'gull', x: 116, y: 13 }, { type: 'walker', x: 123, y: 17 }, { type: 'walker', x: 143, y: 17 }],
  records: [
    { x: 51.5, y: 7.4, cover: 'sk-valentine', real: 'Tom Waits · Blue Valentine' }, { x: 73, y: 15.6, cover: 'sk-gold', real: 'Τρύπες · Κεφάλι Γεμάτο Χρυσάφι' }, { x: 78.5, y: 15, cover: 'sk-opera', real: 'Robert Wyatt · Comicopera' },
    { x: 95, y: 8.8, cover: 'sk-deuce', real: 'Rory Gallagher · Deuce' }, { x: 118, y: 13.6, cover: 'sk-love', real: 'Roky Erickson & Okkervil River · True Love Cast Out All Evil' },
  ],
  hearts: [[24, 16], [44, 16], [60, 16], [83, 16], [107.5, 16], [126, 16], [147, 16]],
  checkpoints: [[37, 17], [58, 17], [82, 17], [107, 17], [139.5, 17], [148.5, 17]],
  signs: [
    { x: 8, y: 17, text: 'Δέκατη πέμπτη στη λίστα. Υπάρχουν μόνο δύο είδη μουσικής: η καλή και η κακή.' }, { x: 23, y: 17, text: 'Το πικάπ γυρίζει ανάποδα. Άλλαξε ΠΛΕΥΡΑ.' }, { x: 40.5, y: 17, text: 'Ο δίσκος σε ανεβάζει. Πήδα στην κορυφή.' },
    { x: 61, y: 17, text: 'Τρέξε κόντρα στο πικάπ. Κάτι θα γεμίσει.' }, { x: 74.6, y: 17, text: 'Κωμική όπερα σε τρεις πράξεις. Κάθε πλευρά και μία.' }, { x: 85.8 - 3, y: 17, text: 'Δύο δίσκοι, αντίθετες στροφές.' },
    { x: 109, y: 17, text: 'Η λάμπα ανάβει όταν φύγει από εδώ κάθε κακό.' }, { x: 145, y: 17, text: 'Τους μαύρους στείλ᾽ τους πίσω. Τους χρυσούς κράτα τους.' },
  ],
  // Verbatim from "Τα καλύτερα άλμπουμ του 2026".
  posters: [
    { x: 11, y: 17, art: 'sk-deface', artist: 'The Messthetics And James Brandon Lewis', album: 'Deface The Currency', quote: 'Της δικιάς τους jazz.' }, { x: 17.5, y: 17, art: 'sk-tomorrow', artist: 'Liminal Sky', album: "All Tomorrow's Darkness", quote: 'Ένα σκοτεινό, μελαγχολικό ταξίδι' },
    { x: 38.6, y: 17, art: 'sk-mirrors', artist: 'All Them Witches', album: 'House Of Mirrors', quote: 'κάνουν αυτό που ξέρουν καλύτερα από κάθε άλλο' }, { x: 43, y: 17, art: 'sk-zero', artist: 'Elder', album: 'Through Zero', quote: 'πολλές και πάντα ενδιαφέρουσες δισκογραφικές διαδρομές' },
    { x: 72, y: 17, art: 'sk-little', artist: 'Yard Act', album: "You're Gonna Need A Little Music", quote: 'Από το post punk στο art rock ένα τσιγάρο δρόμος - ρωτήστε και τους Talking Heads.' }, { x: 113.5, y: 17, art: 'sk-hotel', artist: 'Protomartyr', album: 'Hotel Usona', quote: 'τόσο και άδικο είναι να τον αποκαλέσεις άνισο δίσκο' },
    { x: 121.5, y: 17, art: 'sk-happy', artist: 'Jeff Parker ETA IVtet', album: 'Happy Today', quote: 'Πάντα ενδιαφέρων και ενίοτε μεγελοφυής' }, { x: 125, y: 17, art: 'sk-times', artist: 'Emma Ruth Rundle', album: 'These Killing Times', quote: 'Για κάποια που ποτέ δεν έχασε το δρόμο της' },
    { x: 141.5, y: 17, art: 'sk-chrome', artist: 'Ty Segall', album: 'Chrome', quote: 'κάνει αυτό που ήταν γεννημένος να κάνει. Να παίζει φασαριόζικο garage rock.' }, { x: 150, y: 17, art: 'sk-light', artist: 'Soma', album: 'Στη Χώρα Του Φωτός', quote: 'κάνουν ό,τι μπορούν για να το καλύψουν και δεν τα πάνε καθόλου άσχημα.' },
  ],
  props: [{ x: 2.6, y: 17, kind: 'sk-gramo' }, { x: 19.6, y: 17, kind: 'sk-radio' }, { x: 41.8 + 3.2, y: 17, kind: 'sk-radio' }, { x: 57.9, y: 17, kind: 'sk-gramo' }, { x: 36.2, y: 17, kind: 'sk-gramo' }, { x: 106.6, y: 17, kind: 'sk-cards' }, { x: 48, y: 21.6, kind: 'sk-piano' }],
  skies: [], chaos: ['ΓΡΑΤΖΟΥΝΙΣΕ', 'ΚΟΛΛΗΣΕ', '33 ΑΝΤΙ 45'], carvings: [], cave: [0, 0], bass: [14, 15.8],
  boss: { x0: 152, x1: 186, floor: 17, name: 'ΤΟ ΤΖΟΥΚΜΠΟΞ', kind: 'own', acts: ['ΔΕΥΤΕΡΗ ΠΛΕΥΡΑ', 'ΚΡΥΦΟ ΚΟΜΜΑΤΙ'] },
  // From the profile's own bio.
  ending: ['«Πιστεύει ακράδαντα ότι υπάρχουν μόνο δύο είδη μουσικής, η καλή και η κακή.»', '«Σχολιάζει και από τα δύο στις σελίδες του Rocking.gr, αν και οι κακές γλώσσες λένε»', '«ότι γράφει κυρίως για ό,τι είναι ή μοιάζει να είναι παλιότερων δεκαετιών.»'],
}
