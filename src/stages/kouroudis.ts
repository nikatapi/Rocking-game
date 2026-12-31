import type { StageData } from './types'
import type { Mod, Rules } from '../engine/mod'
import type { Foe, Spr, StageScene } from '../engine/StageScene'
import type { Pen } from '../engine/art'
import * as audio from '../engine/audio'
import { canvas, poster, sheet, skyOf } from '../engine/art'
import { Fight, INK, T, editor, ground, hash, hills, pool, puffs, skyline, song, throwAt } from '../engine/kit'

const _ = null
const covers: Record<string, (p: Pen) => void> = {
  'ku-prey': p => { p.r(1, 1, 16, 16, '#3a1c2c').disc(9, 9, 6, '#c8743a').disc(9, 9, 4, '#3a1c2c').r(8, 0, 2, 18, '#ffd0a0').r(0, 8, 18, 2, '#ffd0a0') },
  'ku-unbreak': p => { p.r(1, 1, 16, 16, '#8a98a8').r(3, 3, 12, 12, '#c8d4e0').r(5, 5, 8, 8, '#5a6878').disc(9, 8, 2, '#ffd87a').r(8, 9, 2, 4, '#ffd87a') },
  'ku-lips': p => { p.r(1, 1, 16, 16, '#f4d8c0').disc(6, 8, 3, '#d8283f').disc(12, 8, 3, '#d8283f').r(3, 8, 12, 2, INK).disc(9, 11, 3.5, '#e84a5a').r(4, 9, 10, 1, '#fff') },
  'ku-window': p => { p.r(1, 1, 16, 16, '#1c2c5a').r(4, 3, 10, 12, '#ffe8a0').r(8, 3, 2, 12, '#6a4a3a').r(4, 8, 10, 2, '#6a4a3a').disc(9, 9, 2.5, '#e83a3a') },
  'ku-waters': p => { p.r(1, 1, 16, 8, '#6a8ab0').r(1, 9, 16, 8, '#1c3a5a').disc(9, 6, 3, '#f4f4f0').r(4, 11, 10, 1, '#c8dcf0').r(6, 13, 6, 1, '#8ab0d0') },
}
const MILL = [62, 99] as const, ROOM = [146, 192] as const

const mod: Mod = {
  badge(s) {
    for (const k in covers) sheet(s, 'cover-' + k, 18, 18, [covers[k]])
    editor(s, 'ku-ed', '#f0ece0', '#c4bca8', '#2c3c5c', (p, b) => { p.r(13, 26 + b, 16, 10, '#3a4252').r(14, 27 + b, 14, 7, '#12301c'); for (let i = 0; i < 3; i++) p.r(15, 28 + b + i * 2, 9 - i * 3, 1, '#6aff8a'); p.r(11, 35 + b, 20, 2, '#8a94a8').disc(8, 27 + b, 4, '#fff').disc(6, 24 + b, 3, '#fff') })
    skyOf(s, 'ku-sky', [[60, 56, 110], [156, 92, 134], [244, 156, 120], [255, 222, 168]], p => { p.disc(110, 186, 30, '#fff0c0'); for (let i = 0; i < 30; i++) p.r(hash(i, 2401) * 480, hash(i, 2402) * 80, 1, 1, '#fff') })
    // The plain: rows of cotton up to a mill with its chimneys.
    skyline(s, 'ku-far', '#8a5a7a', '#b88098', hills(34, 9), (p, y) => { for (const [x, w, h] of [[80, 70, 30], [330, 50, 24]]) { p.r(x, y(x + w / 2) - h, w, h + 14, '#6a4468'); for (let i = 0; i < w / 10; i++) p.r(x + i * 10, y(x + w / 2) - h - 5, 6, 5, '#6a4468').r(x + 3 + i * 10, y(x + w / 2) - h + 8, 4, 6, '#ffd890'); p.r(x + w - 10, y(x + w / 2) - h - 34, 6, 36, '#6a4468').disc(x + w - 4, y(x + w / 2) - h - 40, 5, '#d8a0a8').disc(x + w + 6, y(x + w / 2) - h - 46, 7, '#e0b0b0') } })
  },
  art(s) {
    skyline(s, 'ku-mid', '#4a5a4a', '#7a8a5a', hills(20, 5, 2), (p, y) => { for (let i = 0; i < 64; i++) { const x = i * 8, h = y(x); p.disc(x + 4, h - 1, 2.5, '#fff8ec'); for (let j = 1; j < 4; j++) p.disc(x + hash(i, 2410 + j) * 8, h + j * 6, 1.5, '#e0d4c8') } })
    pool(s, 'ku-sea', [58, 92, 128], [20, 40, 74], '#c8dcf0', 2411); puffs(s, 'ku-clouds', '#d8909a', '#ffe0d0', 2415)
    sheet(s, 'ku-power', 24, 24, [p => p.r(3, 9, 18, 7, '#a8703f').r(1, 11, 2, 3, '#c8d0d8').r(21, 11, 2, 3, '#c8d0d8').r(7, 10, 10, 5, '#fff8ec').r(9, 10, 1, 5, '#d8ccb8').r(13, 10, 1, 5, '#d8ccb8').line(17, 12, 23, 4, '#fff8ec')])
    sheet(s, 'ku-shuttle', 24, 10, [p => p.r(3, 1, 18, 8, '#a8703f').r(0, 4, 3, 2, '#e8f0f8').r(21, 4, 3, 2, '#e8f0f8').r(7, 2, 10, 6, '#fff8ec')])
    canvas(s, 'ku-cloth', 16, 8, p => { p.r(0, 0, 16, 8, '#fff8ec'); for (let i = 0; i < 4; i++) p.r(i * 4, 0, 2, 2, '#e8503a').r(i * 4 + 2, 2, 2, 2, '#3a7ac8').r(i * 4, 4, 2, 2, '#d8ccb8'); p.r(0, 7, 16, 1, '#a89a88') })
    // A bollworm, a moth, a window about cookies.
    sheet(s, 'ku-worm', 28, 20, [0, 1].map(k => (p: Pen) => { for (let i = 0; i < 4; i++) p.disc(5 + i * 6, 13 - (i % 2 === k ? 3 : 0), 4.5, i === 3 ? '#8a2c4a' : i % 2 ? '#ff9ab0' : '#e8708a'); p.r(23, 9 - (k ? 3 : 0), 2, 2, '#fff').line(24, 6, 27, 2, '#8a2c4a') }))
    sheet(s, 'ku-moth', 34, 24, [0, 1].map(k => (p: Pen) => p.line(17, 12, 4, k ? 3 : 20, '#c8a878', 7).line(17, 12, 30, k ? 3 : 20, '#e0c898', 7).disc(17, 12, 4, '#6a4a3a').r(15, 5, 1, 4, INK).r(20, 5, 1, 4, INK).r(18, 10, 2, 2, '#ffe28a')))
    sheet(s, 'ku-cookie', 28, 28, [0, 1].map(k => (p: Pen) => p.r(1, 2, 26, 24, '#f4f4f8').r(1, 2, 26, 6, '#3a5ac8').r(22, 3, 4, 4, '#e83a3a').disc(14, 15, 5, '#c8864a').disc(12, 14, 1, INK).disc(16, 16, 1, INK).disc(15, 12, 1, INK).r(4, 21, 9, 4, k ? '#4ac86a' : '#3a9a4a').r(15, 21, 9, 4, '#b8b8c8')))
    // A punch-card loom that is also a gate; the lamps show which rows have run.
    for (const [k, two] of [['a', 0], ['b', 1]] as const) for (const n of [0, 1, 2, 3]) canvas(s, `ku-loom-${k}${n}`, 40, 96, p => {
      p.r(2, 0, 36, 96, '#5a3a2c').r(5, 0, 30, 96, '#7a5038').r(8, 4, 24, 88, '#f0e0b8'); for (let r = 0; r < 10; r++) for (let c = 0; c < 4; c++) if (hash(r * 4 + c, 2420 + two) > .5) p.r(11 + c * 5, 8 + r * 8, 3, 3, '#5a3a2c')
      for (const [y, need, on] of [[82, 1, n & 1], [38, two, n & 2]] as const) if (need) p.r(8, y - 9, 24, 19, on ? '#4ac86a' : '#e8503a').r(11, y - 6, 18, 13, INK).r(17, y - 4, 2, 8, on ? '#a0ffb0' : '#ffd0c0').r(20, y - 4, 2, 8, on ? '#a0ffb0' : '#ffd0c0')
    })
    sheet(s, 'ku-lipsbig', 72, 46, [0, 1].map(k => (p: Pen) => { const g = k ? 9 : 0; if (k) p.disc(36, 23, 15, INK).r(16, 17, 40, 12, INK).r(20, 15, 32, 4, '#fff'); for (let x = 0; x < 72; x++) { const u = (x - 36) / 36, up = 13 * Math.sqrt(1 - u * u) * (1 - .3 * Math.exp(-u * u * 40)), lo = 16 * Math.sqrt(1 - u * u), e = g * Math.sqrt(1 - u * u); p.r(x, 22 - e - up * (k ? .8 : 1), 1, up * (k ? .8 : 1), '#d8283f').r(x, 22 + e, 1, lo * (k ? .8 : 1), '#f04a5a') } if (!k) p.r(4, 21, 64, 2, '#7a1428'); p.r(24, 28 + g, 14, 2, '#ffb0b8') }))
    sheet(s, 'ku-pin', 20, 28, [0, 1].map(k => (p: Pen) => p.disc(10, 9, 8, k ? '#4ac86a' : '#e83a3a').line(4, 13, 10, 26, k ? '#4ac86a' : '#e83a3a', 3).line(16, 13, 10, 26, k ? '#4ac86a' : '#e83a3a', 3).disc(10, 9, 3.5, '#fff')))
    sheet(s, 'ku-window', 60, 66, [0, 1].map(k => (p: Pen) => { p.r(6, 0, 48, 64, '#6a4a3a').r(10, 4, 40, 54, k ? '#ffe8a0' : '#2a3458').r(28, 4, 4, 54, '#6a4a3a').r(10, 28, 40, 4, '#6a4a3a').r(2, 60, 56, 5, '#8a6a4a'); if (k) p.r(0, 2, 6, 60, '#a88460').r(54, 2, 6, 60, '#a88460') }))
    sheet(s, 'ku-hawk', 44, 30, [0, 1].map(k => (p: Pen) => p.line(22, 14, 3, k ? 4 : 22, '#5a3a2c', 7).line(22, 14, 41, k ? 4 : 22, '#7a5038', 7).disc(22, 15, 6, '#8a5a3a').r(20, 20, 5, 6, '#e8d0a8').r(21, 26, 3, 3, '#ffb03a').r(18, 13, 2, 2, '#ffe28a').r(25, 13, 2, 2, '#ffe28a')))
    canvas(s, 'ku-cross', 34, 12, p => { for (let a = 0; a < 40; a++) p.r(17 + Math.cos(a / 6.36) * 14, 6 + Math.sin(a / 6.36) * 4, 2, 1, '#ff5a3a'); p.r(16, 0, 2, 12, '#ff5a3a').r(0, 5, 34, 2, '#ff5a3a') })
    sheet(s, 'ku-fish', 18, 24, [p => p.disc(9, 9, 6, '#8ab0d0').r(4, 14, 10, 4, '#6a90b8').line(9, 16, 3, 23, '#6a90b8', 3).line(9, 16, 15, 23, '#6a90b8', 3).r(6, 6, 2, 2, INK).r(11, 6, 2, 2, INK)])
    // The bug: a boll weevil with a trunk, and the same on its back, tied up.
    sheet(s, 'ku-bug', 84, 56, [0, 1, 2].map(k => (p: Pen) => {
      const f = k === 2, y = f ? 26 : 30; for (let i = 0; i < 3; i++) for (const d of [0, 6]) { const x = 30 + i * 14 + d; f ? p.line(x, 20, x + (i - 1) * 5, 4 + d / 2, '#3a1c1c', 3) : p.line(x, 40, x + ((i + k) % 2 ? 6 : -5), 54, '#3a1c1c', 3) }
      for (let x = 24; x < 74; x++) { const h = Math.sqrt(1 - ((x - 49) / 26) ** 2) * 21; p.r(x, y - h * (f ? .7 : 1), 1, h * (f ? 1.8 : 1.5), f ? '#c8864a' : (x >> 2) % 3 ? '#8a3a2c' : '#a84a34') }
      f ? p.r(26, 24, 46, 1, '#7a4a2c') : p.r(48, 10, 2, 32, '#5a1c1c').r(34, 14, 10, 2, '#d8806a')
      p.disc(21, y + 2, 9, '#5a2420').line(14, y + 5, 3, y + 16, '#5a2420', 4).line(9, y + 10, 6, y + 1, '#3a1c1c', 2).r(15, y - 3, 6, 5, f ? '#fff' : '#6aff8a').r(17, y - 1, 2, 2, INK)
      if (f) for (let i = 0; i < 9; i++) p.line(22 + i * 6, 8, 30 + i * 6, 46, '#fff8ec', 2)
    }))
    sheet(s, 'ku-spark', 26, 18, [0, 1].map(k => (p: Pen) => { for (let i = 0; i < 4; i++) p.line(i * 6, i % 2 === k ? 4 : 15, i * 6 + 6, i % 2 === k ? 15 : 4, '#6aff8a', 3) }))
    sheet(s, 'ku-404', 38, 22, [p => { p.r(0, 0, 38, 22, '#e83a3a').r(2, 2, 34, 18, '#2a1420'); for (const x of [6, 26]) p.r(x, 5, 2, 7, '#fff').r(x + 4, 5, 2, 12, '#fff').r(x, 11, 6, 2, '#fff'); p.r(16, 5, 7, 12, '#fff').r(18, 7, 3, 8, '#2a1420') }])
    canvas(s, 'ku-mill', 96, 96, p => { for (let y = 0; y < 12; y++) for (let x = -1; x < 7; x++) { const v = hash(x + 9 * y, 2431) * 14; p.r(x * 16 + (y % 2) * 8, y * 8, 15, 7, `rgb(${92 + v | 0},${54 + v | 0},${56 + v | 0})`) } p.r(28, 14, 40, 58, '#3a2430').r(31, 17, 34, 52, '#f0a880').r(47, 17, 2, 52, '#3a2430').r(31, 34, 34, 2, '#3a2430').r(31, 51, 34, 2, '#3a2430') })
    canvas(s, 'ku-room', 96, 96, p => { p.r(0, 0, 96, 96, '#141c2c'); for (let i = 0; i < 2; i++) { p.r(6 + i * 48, 0, 36, 96, '#222e44').r(8 + i * 48, 0, 32, 96, '#1a2436'); for (let y = 0; y < 12; y++) { p.r(10 + i * 48, 2 + y * 8, 28, 6, '#2c3a54'); for (let q = 0; q < 4; q++) p.r(12 + i * 48 + q * 5, 4 + y * 8, 2, 2, hash(y * 4 + q + i * 60, 2433) > .7 ? '#ffb03a' : '#4ae88a') } } })
    const props: Record<string, [number, number, (p: Pen) => void]> = {
      cotton: [44, 40, p => { for (let i = 0; i < 4; i++) { const x = 6 + i * 10; p.line(x, 40, x + (i % 2 ? 2 : -2), 12 - (i % 2) * 5, '#5a4a2a', 2).line(x, 26, x + 5, 20, '#5a4a2a').disc(x + 5, 19, 3.5, '#fff8ec').disc(x + (i % 2 ? 2 : -2), 10 - (i % 2) * 5, 4.5, '#fff').disc(x - 3, 28, 3, '#f0e4d8').disc(x + 2, 34, 3, '#4a7a3a') } }],
      bale: [58, 40, p => { p.r(2, 4, 54, 36, '#fff8ec').r(2, 32, 54, 8, '#d8ccb8'); for (const x of [14, 28, 42]) p.r(x, 3, 3, 37, '#a8703f'); for (let i = 0; i < 20; i++) p.r(4 + hash(i, 2441) * 48, 6 + hash(i, 2442) * 28, 3, 1, '#e0d4c8') }],
      spools: [70, 64, p => { p.r(2, 0, 4, 64, '#5a3a2c').r(64, 0, 4, 64, '#5a3a2c').r(0, 30, 70, 3, '#5a3a2c').r(0, 60, 70, 4, '#5a3a2c'); for (let i = 0; i < 8; i++) { const x = 10 + (i % 4) * 14, y = i < 4 ? 8 : 38; p.r(x, y, 10, 22, ['#e8503a', '#fff8ec', '#3a7ac8', '#ffc83a'][i % 4]).r(x - 1, y, 12, 2, '#a8703f').r(x - 1, y + 20, 12, 2, '#a8703f') } }],
      desk: [78, 52, p => { p.r(2, 28, 74, 5, '#8a94a8').r(8, 33, 4, 19, '#5a6478').r(66, 33, 4, 19, '#5a6478'); for (const x of [8, 42]) { p.r(x, 4, 28, 20, '#2a3040').r(x + 2, 6, 24, 15, '#0e2418').r(x + 12, 24, 5, 4, '#2a3040'); for (let i = 0; i < 5; i++) p.r(x + 4 + i % 3 * 2, 8 + i * 3, 8 + hash(i, x) * 9, 1, '#6aff8a') } }],
    }
    for (const k in props) sheet(s, 'prop-ku-' + k, props[k][0], props[k][1], [props[k][2]])
    const ps: Record<string, (p: Pen) => void> = {
      rabbit: p => { p.r(0, 0, 20, 20, '#5a3a8a').r(5, 13, 10, 6, INK).r(3, 12, 14, 2, INK).disc(10, 9, 4, '#fff').r(7, 0, 2, 7, '#fff').r(11, 0, 2, 7, '#fff').r(8, 8, 1, 2, '#e83a5a').r(12, 8, 1, 2, '#e83a5a') },
      dance: p => { p.r(0, 0, 20, 20, '#2a1c2c').disc(10, 6, 4, '#f4ecd6').r(8, 5, 2, 2, INK).r(11, 5, 2, 2, INK).line(10, 9, 4, 19, '#8a2c3a', 4).line(10, 9, 16, 19, '#8a2c3a', 4).line(17, 2, 17, 18, '#c8a04a') },
      disaster: p => { p.r(0, 0, 20, 12, '#5a7a9a').r(0, 12, 20, 8, '#1c2c44').r(4, 9, 8, 7, '#8a94a0').line(13, 0, 13, 12, '#e8f0ff').disc(15, 4, 2, '#e8f0ff') },
      sayyou: p => { p.r(0, 0, 20, 20, '#f0d0a0').disc(7, 9, 4, '#a85a3a').disc(13, 9, 4, '#a85a3a').line(4, 11, 10, 18, '#a85a3a', 3).line(16, 11, 10, 18, '#a85a3a', 3) },
      appetite: p => { p.r(0, 0, 20, 20, '#c8283f').disc(10, 10, 6, '#f4ecd6').disc(10, 10, 4, '#d8ccb8').r(1, 3, 1, 14, '#e8f0f8').r(3, 3, 1, 14, '#e8f0f8').r(1, 8, 3, 1, '#e8f0f8').r(17, 3, 2, 14, '#e8f0f8') },
      crystal: p => { p.r(0, 0, 20, 20, '#1c1c3a').line(10, 1, 4, 9, '#b0e0ff', 2).line(10, 1, 16, 9, '#b0e0ff', 2).line(4, 9, 10, 19, '#8ac0f0', 2).line(16, 9, 10, 19, '#8ac0f0', 2).line(4, 9, 16, 9, '#fff') },
      honey: p => { p.r(0, 0, 20, 20, '#4a7a3a'); for (const [x, y] of [[6, 6], [14, 6], [10, 13]]) p.disc(x, y, 4.5, '#ffb03a').disc(x, y, 2.5, '#c8742a') },
      trees: p => { p.r(0, 0, 20, 20, '#8ac8e0').r(0, 14, 20, 6, '#5a9a4a').r(5, 8, 2, 8, '#6a4a2a').disc(6, 6, 4, '#3a7a3a').r(13, 9, 2, 7, '#6a4a2a').disc(14, 7, 4, '#3a7a3a') },
    }
    for (const k in ps) poster(s, 'ku-' + k, ps[k])
  },
  terrain(p, d, ox, CW) {
    ground(p, d, ox, CW, {
      block(p, x, y, bx, dy, k) {
        const X = bx / T, v = hash(bx + dy, 2451 + k) * 9 | 0, wall = d.solids[k][2] < 3
        if (wall && X < 60) p.r(x, y, 8, 8, '#8a98a8').r(x, y, 8, 1, '#c8d4e0').r(x, y, 1, 8, '#c8d4e0').r(x + 3, y + 3, 2, 2, '#4a5868')
        else if (X >= ROOM[0]) p.r(x, y, 8, 8, `rgb(${34 + v},${46 + v},${66 + v})`).r(x, y, 8, 1, '#1a2436').r(x + (dy >> 3) % 2 * 4, y + 4, 4, 1, hash(bx, dy + 7) > .9 ? '#4ae88a' : '#2a3a54')
        else if (X >= MILL[0] && X < MILL[1]) p.r(x, y, 8, 8, `rgb(${98 + v},${60 + v},${52 + v})`).r(x, y, 8, 1, '#5a3434').r(x + (dy >> 3) % 2 * 4, y, 1, 8, '#5a3434')
        // Soil that is already half woven.
        else p.r(x, y, 8, 8, `rgb(${112 + v},${72 + v},${58 + v})`).r(x + ((bx + dy) >> 3) % 2 * 4, y + 2, 4, 2, dy > 40 ? '#8a5a48' : '#7a4c3c')
      },
      cap(p, x, y, bx) { const X = bx / T; if (X >= 52 && X < 53 && y < 11 * T || X >= 57 && X < 58 && y < 11 * T) { p.r(x, y, 8, 4, '#e8f0f8'); return } X >= ROOM[0] ? p.r(x, y, 8, 4, '#8a94a8').r(x, y, 8, 1, '#d0d8e8') : X >= MILL[0] && X < MILL[1] ? p.r(x, y, 8, 4, '#c8905a').r(x, y, 8, 1, '#f0c890') : p.r(x, y, 8, 4, '#6a8a3a').r(x, y, 8, 1, '#a8c85a') },
      slab(p, x, y, w) { p.r(x, y, w, 7, '#8a5a38').r(x, y, w, 2, '#e0b078') },
    })
  },
  songs: {
    // Bright, melodic hard rock over the clack of the looms.
    weave: song({ bar: 8, lv: [.02, 0], kick: 'X..xX...', snare: '..X...X.', hat: 'XxXxXxXx', loud: true, low: [[45, _, 45, 45, _, 45, 47, _], [41, _, 41, 41, _, 41, 43, _], [48, _, 48, 48, _, 48, 47, _], [43, _, 43, 43, _, 43, 47, _]], lead: [[69, _, 72, _, 76, _, 74, 72], [_, 72, _, 77, 76, _, 72, _], [79, _, 76, _, 74, _, 76, 72], [_, 74, _, 71, 74, _, _, _]], vol: .1, long: 1.7 }),
    hush: song({ bar: 8, low: [[45, _, _, _, 52, _, _, _], [41, _, _, _, 48, _, _, _]], lead: [[76, _, _, 72, _, _, 69, _], [_, _, 72, _, _, 77, _, _]], pad: [[57, 60, 64], [53, 57, 60]], vol: .11, long: 3 }),
    bug1: song({ bar: 8, kick: 'X...X...', snare: '..X...X.', hat: 'xxxxxxxx', loud: true, low: [[38, 38, _, 38, 41, _, 40, _], [38, 38, _, 38, 44, _, 43, 41]], lead: [[74, _, 77, _, 80, _, 77, _]], voice: 'square', vol: .05 }),
    bug2: song({ bar: 8, kick: 'X.xXX.xX', snare: '..X...X.', hat: 'xxxxxxxx', loud: true, low: [[38, 38, 50, 38, 41, 41, 40, 40], [38, 38, 50, 38, 44, 44, 43, 41]], lead: [[74, 77, 80, 77, 81, 80, 77, 74]], voice: 'square', vol: .055 }),
    bug3: song({ bar: 8, kick: 'XxXxXxXx', snare: '..X...XX', hat: 'XxXxXxXx', loud: true, low: [[38, 38, 38, 38, 41, 41, 43, 44], [45, 45, 45, 45, 44, 44, 43, 41]], lead: [[86, 81, 77, 81, 87, 81, 77, 74], [89, 86, 81, 77, 88, 85, 81, 77]], voice: 'square', vol: .055 }),
  },
  rules: s => new Loom(s),
  help(s, seen) { audio.sfx.ok(); for (const e of seen) { s.blind(e, 9); s.hitFoe(e) } s.pop(s.p.x, s.p.y - 30, 'DEBUG!', '#6aff8a') },
}

const REACH = 104, GATES = [{ x: 70, need: 1 }, { x: 84, need: 3 }], MOUTH = [92.5, 11] as const, PINS = [[115, 9.4], [106.5, 14], [119.5, 15.4]] as const, LAKE = [126, 144] as const
/** Throws a shuttle that weaves a springy cloth, runs the looms' programs and ties up bugs. */
class Loom implements Rules {
  k: Spr; cloth: Phaser.GameObjects.TileSprite; sh: Phaser.GameObjects.Sprite; x0 = 0; top = 0; dir = 1; far = 0; w = 0; t = 0; spare = 1; was = false; hitB = false
  gates: { s: Spr; x: number; need: number; on: number; key: string }[]; lips: Phaser.GameObjects.Sprite; pins: Phaser.GameObjects.Sprite[]; next = 0; win: Phaser.GameObjects.Sprite; arrow: Phaser.GameObjects.Graphics; cross: Phaser.GameObjects.Image; hawk = 2; quiet = 0; f?: Fight; calm = 0; open = false; cap = 0
  constructor(public s: StageScene) {
    s.add.tileSprite(MILL[0] * T, 0, (MILL[1] - MILL[0]) * T, 17 * T, 'ku-mill').setOrigin(0).setDepth(.8); s.add.tileSprite(ROOM[0] * T, 0, (ROOM[1] - ROOM[0]) * T, 17 * T, 'ku-room').setOrigin(0).setDepth(.8)
    this.k = s.physics.add.sprite(-300, 0, 'dot').setOrigin(0).setVisible(false) as Spr; s.platform(this.k); s.physics.add.collider(s.p, this.k); this.k.body.enable = false
    this.cloth = s.add.tileSprite(-300, 0, 16, 8, 'ku-cloth').setOrigin(0).setDepth(3.5); this.sh = s.add.sprite(-300, 0, 'ku-shuttle').setDepth(4.5)
    this.gates = GATES.map((g, i) => { const key = 'ku-loom-' + 'ab'[i], k = s.physics.add.sprite((g.x + 1) * T, 14 * T, key + 0).setDepth(2) as Spr; k.body.setAllowGravity(false).setImmovable(true).setSize(32, 96); s.physics.add.collider(s.p, k); return { s: k, ...g, on: 0, key } })
    this.lips = s.add.sprite(MOUTH[0] * T, MOUTH[1] * T, 'ku-lipsbig').setDepth(1.5); this.win = s.add.sprite(123 * T, 17 * T - 33, 'ku-window').setDepth(1.5)
    this.pins = PINS.map(([x, y]) => s.add.sprite(x * T, y * T, 'ku-pin').setDepth(3)); this.arrow = s.add.graphics().setDepth(6); this.cross = s.add.image(0, 17 * T - 4, 'ku-cross').setDepth(3).setVisible(false)
  }
  sound() { audio.sfx.dash(false) }
  stands() { const b = this.s.p.body; return b.blocked.down || b.touching.down }
  on() { const b = this.s.p.body; return this.t > 0 && this.stands() && Math.abs(b.bottom - this.top) < 4 && b.right > this.k.x && b.left < this.k.x + this.w }
  use() {
    const { s } = this, p = s.p, firm = this.stands() && (!this.on() || p.body.blocked.down); if (!firm && this.spare <= 0) { audio.sfx.clink(); s.bassCd = .15; return }
    if (!firm) this.spare = 0
    s.bassCd = .4; this.dir = s.face; this.x0 = p.x - this.dir * 9; this.top = p.body.bottom; this.far = 9; this.t = 5; this.hitB = false; this.lay(); if (p.body.velocity.y > 0) p.setVelocityY(0); this.sound()
  }
  /** Stretches the cloth from where it was thrown to the shuttle. */
  lay() {
    const x = this.dir > 0 ? this.x0 : this.x0 - this.far; this.w = Math.max(18, this.far); this.k.body.enable = true; this.k.body.setSize(this.w, 6, false).setOffset(0, 0); this.k.body.reset(x, this.top)
    this.cloth.setPosition(x, this.top - 1).setSize(this.w, 8).setVisible(true); this.sh.setPosition(this.x0 + this.dir * this.far, this.top - 3).setVisible(true).setFlipX(this.dir < 0)
  }
  cut() { this.t = 0; this.far = REACH; this.k.body.enable = false; this.cloth.setVisible(false); this.sh.setVisible(false) }
  placed() { this.cut(); if (this.cap) { this.s.p.body.setMaxVelocityY(this.cap); this.cap = 0 } this.spare = 1; this.hawk = 2; this.cross.setVisible(false) }
  locked(i: number) { return i === 2 ? !this.open : i === 3 ? this.next < 3 : false }
  /** The shuttle reached a loom: a low throw runs the bottom row of its card, a throw from a jump the row above. */
  run(g: Loom['gates'][0]) {
    const { s } = this, h = 17 * T - this.top, bit = h < 13 ? 1 : h > 34 && h < 62 ? 2 : 0; if (!(bit & g.need) || g.on & bit) { audio.sfx.clink(); if (!(bit & g.need)) s.pop(g.s.x - 10, this.top - 14, '0', '#ffb0b0'); return }
    g.on |= bit; g.s.setTexture(g.key + g.on); audio.sfx.key(g.on); s.pop(g.s.x - 10, this.top - 14, '1', '#6aff8a')
    if (g.on === g.need) { audio.sfx.door(); g.s.body.enable = false; s.cameras.main.shake(140, .004); s.tweens.add({ targets: g.s, y: g.s.y - 88, duration: 700 }) }
  }
  update(dt: number) {
    const { s } = this, p = s.p, b = p.body
    if (this.stands() && (!this.on() || b.blocked.down)) this.spare = 1
    // The cloth throws whoever jumps off it twice as high.
    if (this.was && s.rising && b.velocity.y < -250) { this.cap = b.maxVelocity.y; b.setMaxVelocityY(600).setVelocityY(-500); audio.sfx.jump(); s.burst(p.x, this.top, 0xfff8ec, 6) }
    else if (this.cap && b.velocity.y > -this.cap) { b.setMaxVelocityY(this.cap); this.cap = 0 }
    this.was = this.on()
    if (this.t > 0) {
      this.t -= dt; if (this.t <= 0) this.cut()
      else {
        this.cloth.setAlpha(this.t < .8 ? .45 + .45 * Math.sign(Math.sin(s.clock * 34)) : 1)
        if (this.far < REACH) {
          this.far = Math.min(REACH, this.far + 460 * dt); const x = this.x0 + this.dir * this.far, y = this.top - 4
          const wall = s.d.solids.find(([a, c, w, h]) => x > a * T && x < (a + w) * T && y > c * T && y < (c + h) * T), g = this.gates.find(g => g.s.body.enable && Math.abs(x - g.s.x) < 17 && y > 11 * T)
          if (g) { this.far = Math.abs(g.s.x - this.dir * 17 - this.x0); this.lay(); this.run(g); this.far = REACH } else if (wall) { this.far = Math.abs((this.dir > 0 ? wall[0] * T : (wall[0] + wall[2]) * T) - this.x0); this.lay(); this.far = REACH } else this.lay()
          for (const e of s.foes) if (!((e.blind ?? 0) > 1) && Math.abs(e.s.x - x) < 18 && Math.abs(e.s.y - y) < 18) { s.blind(e, 6); audio.sfx.paste(); s.pop(e.s.x, e.s.y - 26, 'ΚΟΥΚΟΥΛΙ!', '#fff8ec') }
          const f = this.f; if (f && s.bossState === 'fight' && !this.hitB && f.open <= 0 && this.calm <= 0 && Math.abs(f.spr.x - x) < 38 && Math.abs(f.spr.y - y) < 28) { this.hitB = true; f.open = 2.1; audio.sfx.crack(); s.cameras.main.shake(160, .006); s.pop(f.spr.x, f.spr.y - 40, 'ΔΕΘΗΚΕ!', '#6aff8a'); s.burst(f.spr.x, f.spr.y, 0xfff8ec, 24) }
        } else this.sh.setVisible(false)
      }
    }
    // The hawk over the field marks its prey, then drops.
    if (p.x > 34 * T && p.x < 50 * T && !s.busy && s.bossState === 'none') { this.hawk -= dt; if (this.hawk < 0) { this.hawk = 2.7; this.cross.setX(p.x).setVisible(true); audio.sfx.caw(); throwAt(s, 'ku-hawk', 'drop', p.x, 5.5 * T, 0, 0, 24, 20); s.time.delayedCall(1100, () => this.cross.setVisible(false)) } }
    this.open = s.clock % 3 < 1.7; this.lips.setFrame(this.open ? 1 : 0).setY(MOUTH[1] * T + Math.sin(s.clock * 9) * (this.open ? 1 : 0))
    // Directions, one pin at a time; the second one turns you round.
    const n = this.pins[this.next]; this.pins.forEach((k, i) => k.setVisible(i <= this.next).setFrame(i < this.next ? 1 : 0).setAlpha(i < this.next ? .45 : 1)); this.arrow.clear()
    if (n && p.x > 100 * T && p.x < 126 * T) {
      const a = Math.atan2(n.y - p.y, n.x - p.x), X = p.x, Y = p.y - 34, q = (r: number, d: number) => [X + Math.cos(a + d) * r, Y + Math.sin(a + d) * r]; const [x1, y1] = q(11, 0), [x2, y2] = q(8, 2.5), [x3, y3] = q(8, -2.5); this.arrow.fillStyle(0x0d1620).fillCircle(X, Y, 13).fillStyle(0x6ad0ff).fillTriangle(x1, y1, x2, y2, x3, y3)
      if (!s.busy && Math.hypot(n.x - p.x, n.y - p.y) < 24) { this.next++; audio.sfx.key(this.next); s.pop(n.x, n.y - 24, ['ΑΝΑΣΤΡΟΦΗ', 'ΕΥΘΕΙΑ', 'ΦΤΑΣΑΤΕ'][this.next - 1], '#6ad0ff'); if (this.next === 3) { audio.sfx.door(); this.win.setFrame(1) } }
    }
    // Noise carries over still water.
    this.quiet -= dt; if (this.quiet < 0 && !s.busy && p.x > LAKE[0] * T && p.x < LAKE[1] * T && s.shots.getLength()) { this.quiet = 1.3; s.pop(p.x, p.y - 34, 'ΣΣΣ!', '#c8dcf0'); audio.sfx.splash(); throwAt(s, 'ku-fish', 'tone', p.x + p.body.velocity.x * .3, 23 * T, 0, -330, 12, 18, 1.2) }
  }
  song() { const x = this.s.p.x / T; return this.s.bossState === 'fight' ? 'bug' + ((this.s.boss?.phase ?? 0) + 1) : x > LAKE[0] - 2 && x < LAKE[1] ? 'hush' : 'weave' }
  startBoss() { this.f = new Fight(this.s, 'ku-bug', 96, 54, 38) }
  resetBoss() { this.f!.again(); this.calm = 0 }
  bossStep(step: number, bar: number) {
    const f = this.f!, { s } = this, b = f.b; if (s.busy || f.wait > 0 || f.open > 0) return
    if (step === 0 && bar % 2 === 0) { const d = Math.sign(s.p.x - b.s.x) || 1; audio.sfx.zap(); throwAt(s, 'ku-spark', 'wave', b.s.x + d * 40, f.floor - 9, d * (125 + b.phase * 15), 0, 20, 10, 4) }
    if (step === 4 && bar % 2 && b.phase > 0) for (let i = 0; i < b.phase; i++) throwAt(s, 'ku-404', 'drop', s.p.x + i * 64 * (s.p.x > 174 * T ? -1 : 1), f.floor - 190, 0, 0, 30, 16)
  }
  updateBoss(dt: number) {
    const f = this.f!, { s } = this, b = f.b, k = b.s, open = f.open > 0; this.calm -= dt; if (this.hitB && !open && f.state === 'tied') { this.calm = 1.8; f.state = 'idle' } if (open) f.state = 'tied'
    if (open) k.setVelocity(0, 0).setFrame(2).setY(Math.min(f.floor - 24, k.y + 260 * dt)).setX(k.x + Math.sin(s.clock * 50) * .5)
    else {
      if (!f.vx) f.vx = -1; if (k.x < f.left) f.vx = 1; if (k.x > f.right) f.vx = -1
      // From the second act on it takes off now and then: the shuttle has to be thrown from a jump.
      const y = f.floor - 24 - (b.phase ? Math.max(0, Math.sin(f.t * 1.25)) * 46 : 0); k.setVelocityX(f.wait > 0 ? 0 : f.vx * (58 + b.phase * 20)).setY(k.y + (y - k.y) * Math.min(1, dt * 6)).setFlipX(f.vx > 0).setFrame(Math.floor(s.clock * 9) % 2)
    }
    f.tick(dt, open, open || this.calm > 0, 2)
  }
}

export const kouroudis: StageData = {
  id: 'kouroudis', editor: 'Ηλίας Κουρούδης', title: 'ΚΛΩΣΤΗ ΚΑΙ ΚΩΔΙΚΑΣ', mod,
  width: 192, height: 26, sea: 24, start: [5, 15],
  skin: { walker: 'ku-worm', gull: 'ku-moth', quant: 'ku-cookie', heavy: 'ku-cookie', npc: 'ku-ed', power: 'ku-power', terrain: 'own', sky: 'ku-sky', far: 'ku-far', mid: 'ku-mid', sea: 'ku-sea', clouds: 'ku-clouds', cloudTint: 0xffffff, rain: false },
  power: { kind: 'own', button: 'ΣΑΪΤΑ', found: 'Η ΣΑΪΤΑ!' }, assist: 'DEBUG', five: 'Πρώτα στη λίστα, 2003-2007',
  solids: [[0, 17, 24, 9], [33, 17, 70, 9], [52, 10, 1, 7], [57, 10, 1, 7], [70, 0, 2, 11], [84, 0, 2, 11], [110, 17, 16, 9], [113, 11, 4, 6], [144, 17, 48, 9]],
  slabs: [[90, 14, 5]], breaks: [], rivers: [], dice: [],
  enemies: [{ type: 'walker', x: 18.6, y: 17 }, { type: 'walker', x: 46, y: 17 }, { type: 'gull', x: 63, y: 12 }, { type: 'walker', x: 77, y: 17 }, { type: 'quant', x: 80.5, y: 9 }, { type: 'walker', x: 97, y: 17 }, { type: 'gull', x: 101, y: 11 }, { type: 'quant', x: 151, y: 9 }],
  records: [
    { x: 40, y: 8.3, cover: 'ku-prey', real: 'Tiamat · Prey' }, { x: 55, y: 15.6, cover: 'ku-unbreak', real: 'Scorpions · Unbreakable' }, { x: 92.5, y: 11.1, cover: 'ku-lips', real: 'Gotthard · Lipservice' },
    { x: 123, y: 15, cover: 'ku-window', real: 'GPS · Window To The Soul' }, { x: 137, y: 15.6, cover: 'ku-waters', real: 'Amorphis · Silent Waters' },
  ],
  hearts: [[21, 16], [49, 16], [67.6, 16], [98.6, 16], [124.8, 16], [149.4, 16], [153.6, 16]],
  checkpoints: [[34.4, 17], [59.6, 17], [73.6, 17], [87.4, 17], [111.4, 17], [120.6, 17], [146.4, 17]],
  signs: [
    { x: 7.6, y: 17, text: 'Εικοστή τέταρτη. Κάποιος πρέπει να κρατάει και το site όρθιο.' }, { x: 16.4, y: 17, text: 'Η ΣΑΪΤΑ υφαίνει πανί μπροστά σου. Πήδα από πάνω του: σε τινάζει ψηλά.' }, { x: 36.4, y: 17, text: 'Ένα γεράκι ψάχνει θήραμα. Μη στέκεσαι.' }, { x: 50.4, y: 17, text: 'Αυτό δεν σπάει. Μπαίνεις μόνο από πάνω.' },
    { x: 65.6, y: 17, text: 'Αργαλειός με διάτρητη κάρτα: ο πρώτος κώδικας. Ρίξε τη ΣΑΪΤΑ στη φωτισμένη τρύπα.' }, { x: 79, y: 17, text: 'Δύο γραμμές. Τη δεύτερη ρίξ\' την στον αέρα.' }, { x: 100.6, y: 17, text: 'Ακολούθησε το βέλος, ακόμα κι όταν κάνει λάθος.' }, { x: 124.6, y: 17, text: 'Ήσυχα νερά. Μην πετάξεις τίποτα.' }, { x: 155, y: 17, text: 'BUG στο βαμβάκι, bug στον server. Δέσ\' το με τη ΣΑΪΤΑ.' },
  ],
  // Word for word from the 2003 list and the gig reports of 2004 and 2005.
  posters: [
    { x: 10.6, y: 17, art: 'ku-rabbit', artist: 'Helloween', album: "Rabbit Don't Come Easy", quote: 'Από τα καλύτερα heavy-power metal album της χρονιάς.' }, { x: 22.4, y: 17, art: 'ku-dance', artist: 'Iron Maiden', album: 'Dance Of Death', quote: 'Όσα και να πει κανείς για τους Iron Maiden είναι ελάχιστα' },
    { x: 43.4, y: 17, art: 'ku-honey', artist: 'Tiamat', album: 'Wildhoney', quote: 'με highlight της βραδιάς το καταπληκτικό "Gaia".' }, { x: 61, y: 17, art: 'ku-disaster', artist: 'Anathema', album: 'A Natural Disaster', quote: 'Χαμηλώστε τα φώτα, μελαγχολήστε προσωρινά και βάλτε το cd να παίζει.' },
    { x: 75.6, y: 17, art: 'ku-sayyou', artist: 'Fleetwood Mac', album: 'Say You Will', quote: 'Μπορεί να μην είναι rock, είναι όμως από τις πιο εμπνευσμένες' }, { x: 89, y: 17, art: 'ku-appetite', artist: "Guns N' Roses", album: 'Appetite For Destruction', quote: 'ένα από τα μεγαλύτερα και σημαντικότερα ντεμπούτο album όλων των εποχών' },
    { x: 112.6, y: 17, art: 'ku-trees', artist: 'Terra Vibe', album: 'Rockwave 2005', quote: 'πολλά δέντρα κάτω από τα οποία μπορείς να αράξεις' }, { x: 152.4, y: 17, art: 'ku-crystal', artist: 'Black Sabbath', album: 'Rockwave Festival 2005', quote: 'όποιος βρέθηκε εκεί, κατάλαβε τι πάει να πει "ήχος κρύσταλλο".' },
  ],
  props: [...[2.6, 9.2, 12.4, 14.6, 20, 34.8, 38, 41.4, 45, 48].map(x => ({ x, y: 17, kind: 'ku-cotton' })), { x: 64, y: 17, kind: 'ku-bale' }, { x: 74.8, y: 17, kind: 'ku-spools' }, { x: 82, y: 17, kind: 'ku-spools' }, { x: 95.6, y: 17, kind: 'ku-bale' }, { x: 189, y: 17, kind: 'ku-desk' }],
  skies: [], chaos: ['404', 'NULL', 'RESTART'], carvings: [], cave: [0, 0], bass: [13, 15.8],
  boss: { x0: 156, x1: 191, floor: 17, name: 'ΤΟ BUG', kind: 'own', acts: ['ΔΕΝ ΤΟ ΒΡΙΣΚΩ', 'ΣΤΟΝ ΔΙΚΟ ΜΟΥ ΔΟΥΛΕΥΕΙ'] },
  ending: ['«Έστω και λίγοι περάσαμε καλά.»', '«Καλή αντάμωση (και) του χρόνου.»'],
}
