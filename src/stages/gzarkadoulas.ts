import type { StageData } from './types'
import type { Mod, Rules } from '../engine/mod'
import type { Spr, StageScene } from '../engine/StageScene'
import type { Pen } from '../engine/art'
import * as audio from '../engine/audio'
import { canvas, poster, sheet, skyOf } from '../engine/art'
import { Fight, INK, T, editor, ground, hash, pool, puffs, skyline, song, throwAt } from '../engine/kit'

const _ = null
const covers: Record<string, (p: Pen) => void> = {
  'gz-midnight': p => { p.r(1, 1, 16, 16, '#1a1040').disc(9, 9, 6, '#f0e0a0').line(9, 9, 9, 4, INK, 2).line(9, 9, 10, 5, INK).r(1, 14, 5, 3, '#c23a7a').r(12, 13, 5, 4, '#3a8a5a') },
  'gz-achilles': p => { p.r(1, 1, 16, 16, '#d8c8a0').r(6, 2, 4, 9, '#8a7a5a').r(6, 11, 8, 4, '#8a7a5a').line(1, 13, 6, 13, '#c23a3a', 2).r(4, 11, 2, 5, '#c23a3a') },
  'gz-five': p => { p.r(1, 1, 16, 16, '#2a3424').line(4, 4, 9, 14, '#c8b050', 3).line(14, 4, 9, 14, '#c8b050', 3) },
  'gz-idols': p => { p.r(1, 1, 16, 16, '#5a1c3a').r(3, 5, 3, 10, '#e8c050').r(8, 3, 3, 12, '#e8c050').r(13, 5, 3, 10, '#e8c050').r(2, 15, 15, 2, '#2a0c1c') },
  'gz-fever': p => { p.r(1, 1, 16, 16, '#e8a050').r(8, 2, 3, 11, '#fff').disc(9, 14, 3, '#d82a2a').r(9, 5, 1, 9, '#d82a2a') },
}

const mod: Mod = {
  badge(s) {
    for (const k in covers) sheet(s, 'cover-' + k, 18, 18, [covers[k]])
    editor(s, 'gz-ed', '#7a4a2a', '#54301c', '#3a3a50', (p, b) => { p.r(7, 6 + b, 26, 3, '#3a2418').r(12, 1 + b, 16, 6, '#54341f').r(12, 5 + b, 16, 1, '#c23a3a').r(14, 16 + b, 12, 4, '#c23a3a').r(28, 21 + b, 8, 10, '#d8c8a8').r(30, 18 + b, 4, 3, '#d8c8a8').r(29, 24 + b, 6, 1, INK).r(29, 27 + b, 6, 1, INK) })
    skyOf(s, 'gz-sky', [[58, 24, 58], [142, 48, 60], [226, 104, 56], [250, 186, 96]], p => { p.disc(338, 116, 30, '#ffdc8a').disc(338, 116, 24, '#fff0b8'); for (let i = 0; i < 9; i++) p.r(306, 100 + i * 6, 64, i / 2.5 + 1, '#ee8e4c'); for (let i = 0; i < 30; i++) p.r(hash(i, 1201) * 480, hash(i, 1202) * 50, 1, 1, '#f0c8c8') })
    canvas(s, 'gz-far', 512, 256, p => { for (const [x, w, y] of [[20, 90, 96], [150, 60, 74], [240, 120, 110], [400, 80, 82]]) { for (let i = 0; i < 160; i++) { const o = i < 22 ? 0 : (i - 22) * .28; p.r(x - o, y + i, w + o * 2, 1, i % 26 < 5 ? '#a84838' : '#8a3630') } p.r(x, y, w, 2, '#d8764a').r(x + w - 9, y + 2, 9, 40, '#6a2830') } for (let x = 0; x < 512; x += 2) p.r(x, 212 + Math.sin(x / 41) * 5, 2, 60, '#6a2a30') })
  },
  art(s) {
    skyline(s, 'gz-mid', '#3a1a24', '#6a3034', x => 40 + Math.sin(x / 512 * Math.PI * 4) * 6, (p, y) => { for (const x of [30, 130, 215, 330, 440]) { const b = y(x), h = 26 + hash(x, 7) * 16; p.r(x, b - h, 7, h + 4, '#3a1a24').r(x - 9, b - h * .6, 5, 11, '#3a1a24').r(x - 9, b - h * .6 + 8, 10, 4, '#3a1a24').r(x + 11, b - h * .8, 5, 13, '#3a1a24').r(x + 6, b - h * .8 + 10, 10, 4, '#3a1a24') } })
    pool(s, 'gz-sea', [120, 60, 40], [60, 24, 24], '#ffc878', 1211); puffs(s, 'gz-clouds', '#c85a50', '#ee8a5a', 1215)
    sheet(s, 'gz-jug', 18, 20, [p => p.r(3, 8, 12, 11, '#d8c8a8').r(4, 6, 10, 3, '#d8c8a8').r(7, 2, 4, 5, '#d8c8a8').r(6, 1, 6, 2, '#8a5a30').r(12, 5, 3, 5, '#b8a484').r(3, 17, 12, 2, '#a89474').line(6, 10, 7, 14, INK).line(7, 14, 9, 10, INK).line(9, 10, 11, 14, INK).line(11, 14, 12, 10, INK)])
    sheet(s, 'gz-pick', 26, 24, [p => { p.r(6, 11, 14, 12, '#d8c8a8').r(7, 8, 12, 4, '#d8c8a8').r(10, 3, 5, 6, '#d8c8a8').r(9, 1, 7, 3, '#8a5a30').r(17, 7, 4, 6, '#b8a484').r(9, 14, 8, 5, INK).r(11, 15, 1, 3, '#fff').r(14, 15, 1, 3, '#fff') }])
    // What usually ends up on the table: fried squid, a flying bowl of tzatziki, a barrel.
    sheet(s, 'gz-squid', 26, 28, [0, 1].map(k => (p: Pen) => { p.disc(13, 9, 8, '#e8a83a').disc(11, 6, 3, '#ffd070').r(6, 9, 14, 8, '#e8a83a').r(9, 9, 3, 4, '#fff').r(14, 9, 3, 4, '#fff').r(10, 10, 2, 3, INK).r(15, 10, 2, 3, INK); for (let i = 0; i < 5; i++) p.r(5 + i * 3.4, 17, 2, 7 + ((i + k) % 2) * 3, '#c8842a') }))
    sheet(s, 'gz-bowl', 30, 22, [0, 1].map(k => (p: Pen) => p.r(5, 9, 20, 8, '#3a6ab0').r(8, 17, 14, 3, '#2a4a88').r(6, 5, 18, 5, '#f4f8f0').r(9, 3, 9, 3, '#f4f8f0').r(11, 5, 3, 1, '#5aa04a').r(18, 6, 3, 1, '#5aa04a').r(10, 11, 3, 3, '#fff').r(17, 11, 3, 3, '#fff').r(11, 12, 1, 2, INK).r(18, 12, 1, 2, INK).r(k ? 0 : 1, k ? 4 : 11, 5, 3, '#c8d8e8').r(k ? 25 : 24, k ? 4 : 11, 5, 3, '#c8d8e8')))
    sheet(s, 'gz-barrel', 32, 32, [0, 1].map(k => (p: Pen) => p.r(5, 2, 22, 28, '#8a5a30').r(3, 7, 26, 18, '#8a5a30').r(8, 2, 3, 28, '#a87440').r(17, 2, 2, 28, '#6a4020').r(3, 8, 26, 3, '#5a5a68').r(3, 21, 26, 3, '#5a5a68').r(11, 13, 10, 6, k ? '#ff7a2a' : '#f0e0c0')))
    sheet(s, 'gz-rock', 16, 16, [p => p.r(0, 0, 16, 16, '#a86a44').r(0, 0, 16, 2, '#d89a64').r(0, 14, 16, 2, '#6a3a2c').line(4, 3, 8, 9, '#5a2c24', 2).line(8, 9, 5, 14, '#5a2c24', 2).line(8, 9, 14, 11, '#5a2c24', 2)])
    sheet(s, 'gz-idol', 26, 44, [p => p.r(3, 36, 20, 8, '#6a4a3a').r(3, 36, 20, 2, '#8a6a50').r(8, 14, 10, 22, '#e8c050').disc(13, 9, 7, '#e8c050').r(5, 16, 3, 12, '#c89a30').r(18, 16, 3, 12, '#c89a30').r(9, 7, 3, 2, INK).r(14, 7, 3, 2, INK).r(10, 11, 6, 3, INK).r(6, 0, 3, 5, '#fff0a0').r(12, 0, 3, 4, '#fff0a0').r(18, 0, 2, 5, '#fff0a0'), p => p.r(3, 36, 20, 8, '#6a4a3a').r(3, 36, 20, 2, '#8a6a50').r(6, 32, 6, 4, '#c89a30').r(15, 33, 5, 3, '#c89a30')])
    sheet(s, 'gz-hero', 70, 116, [p => p.r(6, 106, 58, 10, '#8a7a5a').r(6, 106, 58, 2, '#b8a884').r(22, 66, 9, 40, '#d8ccb0').r(40, 66, 9, 40, '#d8ccb0').r(18, 100, 13, 6, '#d8ccb0').r(36, 100, 13, 6, '#d8ccb0').r(18, 98, 5, 7, '#c23a3a').r(20, 34, 31, 34, '#c8bc9c').r(20, 60, 31, 9, '#a89a78').r(27, 14, 17, 18, '#d8ccb0').r(25, 8, 21, 9, '#a89a78').r(31, 1, 9, 8, '#c23a3a').r(10, 36, 9, 26, '#d8ccb0').disc(10, 58, 13, '#a88a40').disc(10, 58, 9, '#c8a850').r(52, 36, 8, 24, '#d8ccb0').r(60, 6, 3, 100, '#8a5a30').r(58, 0, 7, 9, '#c8d0d8'), p => p.r(6, 106, 58, 10, '#8a7a5a').r(6, 106, 58, 2, '#b8a884').r(40, 88, 9, 18, '#d8ccb0').r(2, 98, 32, 8, '#c8bc9c').r(52, 98, 14, 8, '#a89a78').disc(24, 99, 6, '#d8ccb0')])
    sheet(s, 'gz-vote', 18, 14, [0, 1].map(k => (p: Pen) => p.r(1, 2 + k, 16, 10, '#fffaf0').r(1, 2 + k, 16, 1, '#c8c0b0').line(5, 7 + k, 8, 10 + k, '#c23a3a', 2).line(8, 10 + k, 13, 4 + k, '#c23a3a', 2)))
    sheet(s, 'gz-dust', 22, 20, [0, 1].map(k => (p: Pen) => p.disc(6, 13, 4 + k, '#e8a878').disc(12, 10, 6 - k, '#ffd0a0').disc(17, 14, 3 + k, '#e8a878')))
    // The ballot box. 1: lid up. 2: stuffed and dizzy.
    sheet(s, 'gz-box', 88, 84, [0, 1, 2].map(k => (p: Pen) => {
      p.r(4, 22, 80, 54, '#8a5a30').r(4, 22, 80, 3, '#c88a4c').r(4, 22, 5, 54, '#a87040').r(79, 22, 5, 54, '#5a3820').r(4, 72, 80, 4, '#5a3820').r(10, 76, 14, 8, INK).r(64, 76, 14, 8, INK)
      if (k === 1) p.r(4, 14, 80, 9, '#2a1410').r(10, 0, 72, 8, '#a87040').r(10, 0, 72, 2, '#e0a868').r(9, 6, 5, 12, '#5a3820').r(18, 12, 12, 9, '#fffaf0').r(38, 10, 12, 11, '#fffaf0').r(58, 13, 12, 8, '#fffaf0'); else p.r(2, 14, 84, 9, '#a87040').r(2, 14, 84, 2, '#e0a868').r(30, 16, 28, 4, INK)
      if (k === 2) { p.r(34, 6, 12, 12, '#fffaf0').r(48, 9, 9, 9, '#fffaf0'); for (const x of [22, 54]) p.line(x, 32, x + 11, 42, INK, 2).line(x + 11, 32, x, 42, INK, 2) } else p.r(20, 32, 15, 11, '#fff').r(53, 32, 15, 11, '#fff').r(26, 35, 6, 8, INK).r(56, 35, 6, 8, INK).line(18, 28, 36, 33, INK, 3).line(70, 28, 52, 33, INK, 3)
      p.r(22, 50, 44, 18, '#fffaf0').r(26, 53, 2, 9, INK).r(24, 53, 6, 2, INK).r(33, 53, 6, 9, INK).r(35, 55, 2, 5, '#fffaf0').r(42, 53, 2, 9, INK).r(42, 53, 6, 2, INK).r(46, 53, 2, 5, INK).r(42, 57, 6, 1, INK).r(52, 53, 3, 9, '#c23a3a').r(58, 53, 4, 9, '#c23a3a').r(24, 65, 40, 1, '#8a8274')
    }))
    const props: Record<string, [number, number, (p: Pen) => void]> = {
      still: [64, 56, p => { p.disc(20, 34, 16, '#c87a3a').disc(15, 28, 5, '#ffb878').r(8, 46, 24, 10, '#4a3a3a').r(12, 50, 16, 5, '#ff7a2a').r(16, 10, 8, 12, '#c87a3a').line(20, 10, 46, 16, '#a86030', 3).r(42, 14, 14, 30, '#8a94a0').line(44, 20, 54, 24, '#c87a3a', 2).line(44, 28, 54, 32, '#c87a3a', 2).r(46, 44, 10, 12, '#d8c8a8') }],
      wanted: [34, 44, p => p.r(2, 2, 30, 34, '#e8d4a0').r(2, 2, 30, 1, '#fff0c8').r(6, 6, 22, 3, INK).r(9, 12, 16, 14, '#c8a870').r(8, 13, 18, 2, INK).r(12, 10, 10, 4, INK).disc(17, 20, 4, INK).r(7, 29, 20, 2, INK).r(10, 33, 14, 1, INK).r(16, 36, 3, 8, '#6a4020')],
      saloon: [96, 74, p => p.r(2, 14, 92, 60, '#7a4a34').r(0, 10, 96, 5, '#a86a44').r(16, 0, 64, 13, '#54301f').r(20, 3, 56, 7, '#ffd890').r(8, 26, 20, 20, '#ffc86a').r(17, 26, 2, 20, '#4a2a1c').r(68, 26, 20, 20, '#ffc86a').r(77, 26, 2, 20, '#4a2a1c').r(38, 32, 20, 42, '#1a0c10').r(38, 40, 9, 22, '#c88a4c').r(49, 40, 9, 22, '#c88a4c')],
      clock: [48, 112, p => p.r(8, 24, 32, 88, '#5a3a3a').r(8, 24, 3, 88, '#8a5a4c').r(2, 18, 44, 7, '#7a4a44').disc(24, 44, 14, '#f0e0a0').disc(24, 44, 12, '#fff8d8').line(24, 44, 24, 34, INK, 2).line(24, 44, 25, 37, INK, 3).r(18, 66, 12, 18, '#1a1040').r(20, 72, 3, 12, '#c23a7a').r(26, 69, 3, 15, '#3a8a5a').r(18, 0, 12, 18, '#5a3a3a')],
      grave: [24, 28, p => p.r(3, 7, 18, 21, '#8a8490').disc(12, 8, 8, '#8a8490').r(10, 8, 4, 12, '#5a5460').r(7, 11, 10, 3, '#5a5460').r(3, 9, 2, 19, '#b0a8b8')],
      thermo: [30, 98, p => p.r(9, 2, 12, 78, '#f4f0e8').disc(15, 84, 13, '#f4f0e8').disc(15, 84, 9, '#d82a2a').r(12, 6, 6, 74, '#3a2430').r(21, 14, 5, 2, INK).r(21, 34, 5, 2, INK).r(21, 54, 5, 2, INK)],
      radio: [40, 40, p => p.r(2, 14, 36, 24, '#6a3a24').r(5, 17, 17, 18, '#2a1a14').disc(30, 24, 5, '#ffe28a').r(27, 32, 7, 3, '#c89a60').line(31, 14, 37, 1, '#c8d0d8').r(8, 21, 11, 1, '#8a6a4a').r(8, 25, 11, 1, '#8a6a4a').r(8, 29, 11, 1, '#8a6a4a')],
    }
    for (const k in props) sheet(s, 'prop-gz-' + k, props[k][0], props[k][1], [props[k][2]])
    const ps: Record<string, (p: Pen) => void> = {
      haunted: p => { p.r(0, 0, 20, 20, '#c8d8e0').line(5, 19, 5, 6, INK, 2).line(5, 10, 1, 6, INK).line(14, 19, 14, 3, INK, 2).line(14, 9, 18, 5, INK).disc(10, 13, 3, '#c23a3a') },
      city: p => { p.r(0, 0, 20, 20, '#0c1a2a').r(2, 8, 4, 12, '#3ad8d8').r(8, 4, 5, 16, '#d83a9a').r(15, 10, 4, 10, '#3ad8d8') },
      tyrann: p => { p.r(0, 0, 20, 20, '#a82424').line(10, 2, 10, 17, '#e8e8f0', 2).r(5, 12, 11, 2, '#ffd040').disc(10, 17, 1, '#ffd040') },
      velvet: p => { p.r(0, 0, 20, 20, '#3a1c5a').r(0, 0, 5, 20, '#5a2c8a').r(15, 0, 5, 20, '#5a2c8a').disc(10, 9, 4, '#d8e0f0') },
      riders: p => { p.r(0, 0, 20, 20, '#e8803a').disc(10, 12, 6, '#ffe28a').r(0, 14, 20, 6, INK).r(8, 9, 5, 5, INK).r(12, 7, 3, 3, INK) },
      infinite: p => { p.r(0, 0, 20, 20, '#1a2a3a'); for (const r of [9, 6, 3]) p.disc(10, 10, r, r === 6 ? '#1a2a3a' : '#ffe28a') },
      echoes: p => { p.r(0, 0, 20, 20, '#8a9a4a').r(5, 4, 10, 12, '#2a3a1a').r(7, 6, 2, 2, '#fff').r(12, 6, 2, 2, '#fff').line(6, 13, 14, 11, '#fff') },
      panorama: p => { p.r(0, 0, 20, 20, '#c86a9a').r(0, 13, 20, 7, '#3a2a5a').line(2, 14, 8, 7, '#3a2a5a', 3).line(8, 7, 15, 14, '#3a2a5a', 3).disc(15, 5, 2, '#ffe28a') },
      dark: p => { p.r(0, 0, 20, 20, '#0c0c12').r(9, 2, 3, 16, '#8a8a98').r(5, 6, 11, 3, '#8a8a98') },
      voices: p => { p.r(0, 0, 20, 20, '#e8a03a').disc(10, 10, 6, '#3a2418').r(8, 8, 5, 5, '#e8d0a0') },
    }
    for (const k in ps) poster(s, 'gz-' + k, ps[k])
  },
  terrain(p, d, ox, CW) {
    ground(p, d, ox, CW, {
      block(p, x, y, bx, dy, k) { const band = Math.floor((dy + Math.sin(bx / 37 + k) * 5) / 13); p.r(x, y, 8, 8, dy > 130 ? '#4a1e22' : ['#a85038', '#94422f', '#b4603e', '#863a30'][((band % 4) + 4) % 4]); if (hash(bx, dy + k) > .86) p.r(x + 2, y + 3, 4, 2, '#7a3028') },
      cap(p, x, y, bx) { p.r(x, y, 8, 5, '#e8a464').r(x, y, 8, 1, '#ffd89a').r(x, y + 5, 8, 2, '#c06a44'); if (hash(bx, 71) > .8) p.r(x + 3, y - 4, 1, 4, '#8a7a3a').r(x + 5, y - 3, 1, 3, '#8a7a3a') },
      slab(p, x, y, w) { p.r(x, y, w, 7, '#8a5a3a').r(x, y, w, 1, '#d89a64').r(x, y + 6, w, 1, '#4a2a1c') },
    })
  },
  songs: {
    ride: song({ bar: 8, lv: [.02, 0], kick: 'X.xXX.xX', snare: '..X...X.', hat: 'x.xxx.xx', low: [[40, _, 40, 40, 47, _, 47, 47], [36, _, 36, 36, 43, _, 43, 43], [38, _, 38, 38, 45, _, 45, 45], [40, _, 40, 40, 47, _, 46, 45]], lead: [[76, _, 79, _, 78, 76, 74, _], [72, _, _, 74, 76, _, _, _], [74, _, 78, _, 81, 79, 78, _], [76, _, _, _, 71, _, 74, _]], loud: true, voice: 'triangle', vol: .13, late: true }),
    vote1: song({ bar: 8, kick: 'X..XX..X', snare: '..X...X.', hat: 'xxxxxxxx', low: [[40, _, _, 40, 43, _, 45, _], [40, _, _, 40, 46, _, 45, 43]], lead: [[64, _, 67, _, _, 69, _, 67]], loud: true, vol: .1 }),
    vote2: song({ bar: 8, kick: 'X.xXX.xX', snare: '..X...XX', hat: 'xxxxxxxx', low: [[40, 40, 52, 40, 43, 43, 55, 43], [45, 45, 57, 45, 46, 46, 45, 43]], lead: [[76, _, 79, 76, 81, _, 79, 76], [82, 81, 79, _, 76, 74, 71, 74]], loud: true, vol: .1 }),
    vote3: song({ bar: 8, kick: 'XxXxXxXx', snare: '..X.X.XX', hat: 'XxXxXxXx', low: [[40, 40, 52, 40, 40, 50, 40, 47], [36, 36, 48, 36, 38, 38, 50, 38]], lead: [[88, 86, 83, 86, 88, 91, 88, 86], [84, 86, 88, 84, 86, 90, 93, 90]], loud: true, vol: .09 }),
  },
  rules: s => new Still(s),
  help(s, seen) { audio.sfx.boom(); s.cameras.main.shake(220, .012); for (const e of seen) { s.burst(e.s.x, e.s.y, 0xffa03a, 26); s.remove(e) } if (s.boss && s.bossState === 'fight') { s.boss.hp = Math.max(1, s.boss.hp - 8); s.boss.hurt = .12; s.nextAct() } },
}

const IDOLS = [[108, 17], [113.5, 13.6], [119.5, 10.2]] as const, REACH = 54
class Still implements Rules {
  jug: { s: Spr; t: number } | null = null; idols: Phaser.GameObjects.Sprite[]; hero: Phaser.GameObjects.Sprite; heat = 0; hot = false; glass: Phaser.GameObjects.Graphics; f?: Fight; cap = 0
  constructor(public s: StageScene) {
    this.idols = IDOLS.map(([x, y]) => s.add.sprite(x * T, y * T - 22, 'gz-idol').setDepth(2)); this.hero = s.add.sprite(68 * T, 17 * T - 58, 'gz-hero').setDepth(1); this.glass = s.add.graphics().setDepth(2)
  }
  sound() { audio.sfx.clink() }
  use() {
    const { s } = this, p = s.p; s.bassCd = .16; if (this.jug) { this.blow(); return }
    // Thrown forward in a low arc.
    const o = s.physics.add.sprite(p.x + s.face * 6, p.y - 4, 'gz-jug').setDepth(5) as Spr; o.body.setSize(12, 15).setOffset(3, 4); o.setDrag(260, 0).setBounce(.15).setVelocity(s.face * 170, -210)
    for (const g of [s.solids, s.slabs, s.breaks]) s.physics.add.collider(o, g, () => o.setVelocityX(o.body.velocity.x * .8)); this.jug = { s: o, t: 1.6 }; s.pose = 8; s.poseT = .16; audio.sfx.throw()
  }
  blow() {
    const { s } = this, o = this.jug!.s, x = o.x, y = o.y, p = s.p; this.jug = null; o.destroy(); s.bassCd = .3; audio.sfx.boom(); s.cameras.main.shake(130, .007); s.burst(x, y, 0xffa03a, 34); s.burst(x, y, 0xfff0b0, 14);
    const near = (q: { x: number; y: number }, r = REACH) => Math.hypot(q.x - x, q.y - y) < r
    if (!s.busy && near(p, 50)) { this.cap ||= p.body.maxVelocity.y; p.body.maxVelocity.y = 900; p.setVelocityY(-505); s.rising = false; s.coyote = 0; p.y -= 2; audio.sfx.jump() }
    for (const e of s.foes.slice()) if (near(e.s, REACH + 6)) { s.burst(e.s.x, e.s.y, 0xffd98a, 14); s.remove(e) }
    const gone = (s.breaks.getChildren().slice() as Phaser.GameObjects.Sprite[]).filter(k => near(k)); if (gone.length) { const all = (s.breaks.getChildren().slice() as Phaser.GameObjects.Sprite[]).filter(k => gone.some(g => Math.abs(g.x - k.x) < 40)); for (const k of all) { s.burst(k.x, k.y, 0xc87a4c, 5); k.destroy() } audio.sfx.crack() }
    this.idols.forEach(k => { if (!Number(k.frame.name) && near(k, REACH + 8)) { k.setFrame(1); audio.sfx.crack(); s.burst(k.x, k.y, 0xffd98a, 24); if (!this.locked(3)) audio.sfx.record() } })
    if (!Number(this.hero.frame.name) && Math.hypot(this.hero.x - 14 - x, 16.4 * T - y) < 44) { this.hero.setFrame(1); audio.sfx.slam(); s.burst(this.hero.x, this.hero.y, 0xd8ccb0, 50); s.pop(this.hero.x, this.hero.y - 40, 'Η ΦΤΕΡΝΑ!', '#ffe2a0') }
    if (Math.abs(x - 93 * T) < 9 * T && !this.hot) { this.heat += .36; if (this.heat >= 1) { this.hot = true; audio.sfx.record(); s.pop(93 * T, 10.4 * T, '40 ΚΑΙ ΣΗΜΕΡΑ!', '#ff9a6a') } }
    const f = this.f; if (f && s.bossState === 'fight' && Math.hypot(f.spr.x - x, f.spr.y - y) < 78) {
      if (f.state === 'open') { f.state = 'stuffed'; f.open = 2.4; f.spr.setFrame(2).setVelocityX(0); f.hit(9); s.pop(f.spr.x, f.spr.y - 50, 'ΝΟΘΕΙΑ!', '#ffe2a0') } else f.hit(f.open > 0 ? 4 : 1)
    }
  }
  locked(i: number) { return i === 1 ? !Number(this.hero.frame.name) : i === 3 ? this.idols.some(k => !Number(k.frame.name)) : i === 4 ? !this.hot : false }
  placed() { this.jug?.s.destroy(); this.jug = null }
  update(dt: number) {
    const { s } = this, j = this.jug; if (this.cap && s.p.body.velocity.y > 0) { s.p.body.maxVelocity.y = this.cap; this.cap = 0 }
    if (j) { j.t -= dt; j.s.angle += j.s.body.velocity.x * dt * 2.4; if (j.t < .5) j.s.setTintFill(Math.sin(s.clock * 50) > 0 ? 0xffffff : 0xff7a2a); if (j.s.y > s.d.sea * T) this.placed(); else if (j.t <= 0) this.blow() }
    if (!this.hot) this.heat = Math.max(0, this.heat - dt * .085); const h = this.hot ? 1 : this.heat, k = 74 * h; this.glass.clear().fillStyle(0xd82a2a).fillRect(93 * T - 2, 17 * T - 18 - k, 4, k)
  }
  song() { return this.s.bossState === 'fight' ? 'vote' + ((this.s.boss?.phase ?? 0) + 1) : 'ride' }
  startBoss() { this.f = new Fight(this.s, 'gz-box', 84, 72, 66) }
  resetBoss() { this.f!.again(); this.f!.spr.setFrame(0) }
  bossStep(step: number, bar: number) {
    const f = this.f!, { s } = this, b = f.b, d = Math.sign(s.p.x - b.s.x) || 1; if (s.busy || f.open > 0 || f.wait > 0) return
    // Two hops, then the lid goes up and the votes fly.
    if (f.state === 'idle' && bar % 3 !== 2 && (step === 0 || (b.phase > 1 && step === 4))) { f.state = 'hop'; f.t = 0; f.vx = d * Math.min(120, Math.abs(s.p.x - b.s.x) * 1.4); audio.sfx.jump() }
    if (bar % 3 === 2 && step === 0 && f.state === 'idle') { f.state = 'open'; f.t = 0; b.s.setFrame(1).setVelocityX(0); audio.sfx.door() }
    if (f.state === 'open' && (step === 3 || step === 5 || (b.phase && step === 7))) { audio.sfx.throw(); for (const k of b.phase > 1 ? [-1, 0, 1] : [0]) throwAt(s, 'gz-vote', 'tone', b.s.x + d * 20, b.s.y - 26, d * (120 + k * 34), -10 + k * 34 + Math.sign(s.p.y - b.s.y) * 14, 14, 9, 3) }
  }
  updateBoss(dt: number) {
    const f = this.f!, { s } = this, b = f.b, k = b.s, base = f.floor - 38
    if (f.state === 'hop') { const q = Math.min(1, f.t / .62); k.setPosition(Math.max(f.left, Math.min(f.right, k.x + f.vx * dt)), base - Math.sin(q * Math.PI) * 46); k.setAngle(Math.sin(q * Math.PI * 2) * 5); if (q >= 1) { f.state = 'idle'; k.setAngle(0).setPosition(k.x, base); audio.sfx.slam(); s.cameras.main.shake(110, .005); if (b.phase > 0) for (const d of [-1, 1]) throwAt(s, 'gz-dust', 'wave', k.x + d * 40, f.floor - 9, d * 125, 0, 13, 11, 1.2) } }
    else { k.setPosition(k.x, base).setVelocity(0, 0); if (f.state === 'open' && f.t > 2.1) { f.state = 'idle'; k.setFrame(0) } if (f.state === 'stuffed') { k.setAngle(Math.sin(s.clock * 12) * 3); if (f.open <= 0) { f.state = 'idle'; f.wait = .4; k.setFrame(0).setAngle(0) } } }
    f.tick(dt, f.open > 0, f.open > 0)
  }
}

export const gzarkadoulas: StageData = {
  id: 'gzarkadoulas', editor: 'Γιώργος Ζαρκαδούλας', title: 'ΠΡΟΣΕΧΩΣ ΕΠΙΚΗΡΥΓΜΕΝΟΣ', mod, five: 'Οι 5 πρώτοι της λίστας του για το 2026',
  width: 188, height: 27, sea: 24, start: [5, 15],
  skin: { walker: 'gz-squid', gull: 'gz-bowl', quant: 'gz-barrel', heavy: 'gz-barrel', npc: 'gz-ed', power: 'gz-pick', block: 'gz-rock', terrain: 'own', sky: 'gz-sky', far: 'gz-far', mid: 'gz-mid', sea: 'gz-sea', clouds: 'gz-clouds', cloudTint: 0xffffff, rain: false },
  power: { kind: 'own', button: 'ΚΑΝΑΤΑ', found: 'ΣΠΙΤΙΚΟ ΑΠΟΣΤΑΓΜΑ!' }, assist: 'ΚΕΡΑΣΜΑ ΓΙΑ ΟΛΟΥΣ',
  solids: [[0, 17, 25, 10], [25, 9.5, 19, 17.5], [50, 17, 78, 10], [56, 0, 5, 12.5], [128, 18.6, 2, 8.4], [130, 20.2, 2, 6.8], [132, 22, 4, 5], [136, 20.2, 2, 6.8], [138, 18.6, 2, 8.4], [140, 17, 48, 10]],
  slabs: [[111.5, 13.6, 4], [117.5, 10.2, 4]], breaks: [[57, 12.5, 2, 4.5]], rivers: [], dice: [],
  enemies: [{ type: 'walker', x: 21, y: 17 }, { type: 'walker', x: 31, y: 9.5 }, { type: 'gull', x: 47, y: 6 }, { type: 'walker', x: 53, y: 17 }, { type: 'walker', x: 74, y: 17 }, { type: 'quant', x: 79, y: 8 }, { type: 'walker', x: 88, y: 17 }, { type: 'walker', x: 98, y: 17 }, { type: 'gull', x: 104, y: 11 }, { type: 'walker', x: 123, y: 17 }, { type: 'gull', x: 134, y: 12 }, { type: 'walker', x: 145, y: 17 }],
  records: [
    { x: 37, y: 1.6, cover: 'gz-midnight', real: 'Uncle Acid And The Deadbeats · Shapes Of Midnight' }, { x: 68, y: 13.6, cover: 'gz-achilles', real: 'Audrey Horne · Achilles' }, { x: 134, y: 14.4, cover: 'gz-five', real: 'Down · Volume V' },
    { x: 119.5, y: 7, cover: 'gz-idols', real: 'Fvneral Fvkk · Indecent Idols' }, { x: 93, y: 9.4, cover: 'gz-fever', real: 'Graveyard · Fever' },
  ],
  hearts: [[18, 16], [28, 8.5], [42, 8.5], [63, 16], [83, 16], [102, 16], [126, 16], [148, 16]],
  checkpoints: [[27, 9.5], [51.5, 17], [63, 17], [82, 17], [104, 17], [125, 17], [150, 17]],
  signs: [
    { x: 7.5, y: 17, text: 'Δέκατη τέταρτη στη λίστα. Το απόσταγμα δεν πωλείται. Φυλάγεται για γάμο.' }, { x: 17, y: 17, text: 'Πέτα την ΚΑΝΑΤΑ, ανέβα πάνω της και ξαναπάτα. Η έκρηξη σε εκτοξεύει.' }, { x: 40.5, y: 9.5, text: 'Στα μεσάνυχτα, οι σκιές ανεβαίνουν στο ρολόι.' },
    { x: 54.5, y: 17, text: 'Ο βράχος είναι ραγισμένος.' }, { x: 64.5, y: 17, text: 'Κάθε ήρωας έχει μια φτέρνα.' }, { x: 84.5, y: 17, text: 'Τρεις εκρήξεις στη σειρά και ανεβάζει πυρετό.' }, { x: 106, y: 17, text: 'Τρία είδωλα. Η κανάτα σκάει και στον αέρα, αν ξαναπατήσεις.' },
    { x: 126.5, y: 17, text: 'Κάτω στο V, μια εκτόξευση φτάνει.' }, { x: 152, y: 17, text: 'Η κάλπη του Top 30. Ρίξε της μια κανάτα όταν ανοίγει το καπάκι.' },
  ],
  // Verbatim from "Τα καλύτερα άλμπουμ του 2026".
  posters: [
    { x: 11, y: 17, art: 'gz-haunted', artist: 'Panopticon', album: 'Det Hjemsøkte Hjertet', quote: 'ένα black metal άλμπουμ που δεν τηρεί όσα υποσχέθηκε. Σπάνιο. Πολύτιμο' }, { x: 33.5, y: 9.5, art: 'gz-city', artist: 'The Protomen', album: 'Act III: This City Made Us', quote: 'Ο επίλογος μιας τριλογίας που συνάρπασε. Μην τους λησμονήσετε' },
    { x: 52.8, y: 17, art: 'gz-tyrann', artist: 'Tyrann', album: 'Tyrann Forever', quote: 'Το σωστό, το αυθεντικό σουηδικό hard and heavy' }, { x: 73, y: 17, art: 'gz-velvet', artist: 'The Night Eternal', album: 'Cold Velvet', quote: 'Τους αδικήσαμε και αναλαμβάνουμε τις ευθύνες μας' },
    { x: 77, y: 17, art: 'gz-riders', artist: 'Wayfarer', album: 'Riders Of The Setting Sun', quote: 'Μαζί τους μέχρι να σβήσει ο ήλιος' }, { x: 88.5, y: 17, art: 'gz-infinite', artist: 'Spirit Adrift', album: 'Infinite Illumination', quote: 'Ένας εκκωφαντικός αποχαιρετισμός' },
    { x: 100, y: 17, art: 'gz-echoes', artist: 'KANT', album: 'Echoes Of Unfortunate Times', quote: 'Οι μουρλοί της χρονιάς στην πιο άμεση μουσική τους πρόταση' }, { x: 123, y: 17, art: 'gz-panorama', artist: 'Hällas', album: 'Panorama', quote: 'Άργησαμε λίγο να αγαπηθούμε αλλά τα καταφέραμε τελικά' },
    { x: 142.5, y: 17, art: 'gz-dark', artist: 'Iommi', album: 'From The Dark', quote: 'αποστομωτικές απαντήσεις ενός ειδώλου' }, { x: 146.5, y: 17, art: 'gz-voices', artist: 'Jayler', album: 'Voices Unheard', quote: 'Πείσανε χωρίς να μας τα ζαλίσουν με εξωσχολικές μεθόδους' },
  ],
  props: [{ x: 2.5, y: 17, kind: 'gz-still' }, { x: 14, y: 17, kind: 'gz-wanted' }, { x: 37, y: 9.5, kind: 'gz-clock' }, { x: 80, y: 17, kind: 'gz-saloon' }, { x: 75, y: 17, kind: 'gz-radio', text: 'Τρίτη. Η εκπομπή αργεί, τα καλαμαράκια όχι.' }, { x: 86.5, y: 17, kind: 'gz-grave' }, { x: 90.5, y: 17, kind: 'gz-grave' }, { x: 96, y: 17, kind: 'gz-grave' }, { x: 93, y: 17, kind: 'gz-thermo' }, { x: 144.5, y: 17, kind: 'gz-wanted' }],
  skies: [], chaos: ['ΣΤΗΝ ΥΓΕΙΑ ΣΟΥ', 'ΑΛΛΟ ΕΝΑ', 'ΕΚΤΟΣ ΝΟΜΟΥ'], carvings: [], cave: [0, 0], bass: [14.2, 15.8],
  boss: { x0: 154, x1: 186, floor: 17, name: 'Η ΚΑΛΠΗ', kind: 'own', acts: ['ΕΠΑΝΑΚΑΤΑΜΕΤΡΗΣΗ', 'ΟΛΑ ΤΑ ΨΗΦΟΔΕΛΤΙΑ'] },
  // From the profile's own bio.
  ending: ['«Ένας Moonshiner που δεν πουλάει το παράνομο αλκοόλ που παρασκευάζει και το φυλάει για τον γάμο του.»', '«Έχει κάνει ήδη μια νοθεία στο Top 30 του Rocking και είναι θέμα χρόνου για την επόμενη.»', '«Προσεχώς επικηρυγμένος.»'],
}
