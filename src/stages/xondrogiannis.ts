import type { StageData } from './types'
import type { Mod, Rules } from '../engine/mod'
import type { Spr, StageScene } from '../engine/StageScene'
import type { Pen } from '../engine/art'
import * as audio from '../engine/audio'
import { canvas, poster, sheet, skyOf } from '../engine/art'
import { Fight, INK, T, editor, ground, hash, pool, puffs, skyline, song, throwAt } from '../engine/kit'

const _ = null
const covers: Record<string, (p: Pen) => void> = {
  'xo-veil': p => { p.r(1, 1, 16, 16, '#c8b0d8').disc(9, 8, 4, '#f8e8e0').line(5, 3, 3, 16, '#fff', 2).line(13, 3, 15, 16, '#fff', 2).r(5, 3, 9, 1, '#fff') },
  'xo-goka': p => { p.r(1, 1, 16, 16, '#2a0c14').disc(9, 12, 5, '#e8341c').line(9, 12, 7, 3, '#e8341c', 3).line(9, 12, 13, 5, '#e8341c', 3).disc(9, 13, 2, '#ffd040') },
  'xo-dark': p => { p.r(1, 1, 16, 16, '#0c0c10'); for (let i = 0; i < 4; i++) p.r(5 + i * 2, 6 + Math.abs(i - 1.5), 1, 7, '#a8a8b8'); p.r(5, 11, 8, 4, '#a8a8b8') },
  'xo-sky': p => { p.r(1, 1, 16, 16, '#4a9ae8').disc(5, 6, 3, '#fff').disc(9, 5, 3, '#fff').line(12, 3, 9, 15, '#ffe84a', 2) },
  'xo-anomaly': p => { p.r(1, 1, 16, 16, '#e0dcd0'); for (let i = 0; i < 9; i++) p.disc(4 + (i % 3) * 5, 4 + Math.floor(i / 3) * 5, 1.6, i === 5 ? '#e83a5a' : '#5a5a6a') },
}

const mod: Mod = {
  badge(s) {
    for (const k in covers) sheet(s, 'cover-' + k, 18, 18, [covers[k]])
    editor(s, 'xo-ed', '#3a3a5a', '#28283f', '#1c1820', (p, b) => { p.r(12, 14 + b, 16, 5, '#e83a5a').r(24, 18 + b, 5, 11, '#e83a5a').r(12, 16 + b, 16, 1, '#ffa0b0') })
    skyOf(s, 'xo-sky', [[34, 38, 54], [62, 66, 86], [112, 112, 130], [176, 172, 180]], p => { p.disc(360, 74, 24, '#c8c8d0').disc(352, 68, 5, '#b4b4be').disc(368, 82, 3, '#b4b4be') })
    // The city, switched off, with a mountain behind it.
    canvas(s, 'xo-far', 512, 256, p => { for (let i = 0; i < 90; i++) p.r(256 - i * 1.9 - 10, 96 + i, i * 3.8 + 20, 1, i < 26 + Math.sin(i) * 3 ? '#e8e8f0' : '#7a7a90'); for (let i = 0; i < 24; i++) { const x = i * 22, h = 40 + hash(i, 1901) * 66; p.r(x, 256 - h, 20, h, i % 2 ? '#565a72' : '#4c5068').r(x, 256 - h, 20, 2, '#e8e8f0'); for (let j = 0; j < h / 9 - 2; j++) for (let q = 0; q < 3; q++) if (hash(i * 9 + j, q) > .55) p.r(x + 3 + q * 5, 256 - h + 7 + j * 9, 3, 4, '#8a8ea4') } })
  },
  art(s) {
    skyline(s, 'xo-mid', '#3c4056', '#d8d8e4', x => 18 + Math.sin(x / 512 * Math.PI * 6) * 7, (p, y) => { for (let i = 0; i < 6; i++) { const x = 30 + i * 86, Y = y(x + 14); p.r(x, Y - 26, 4, 30, '#2e3044').r(x + 26, Y - 26, 4, 30, '#2e3044').r(x - 6, Y - 32, 42, 5, '#2e3044').r(x - 6, Y - 34, 42, 2, '#d8d8e4').r(x - 2, Y - 21, 34, 3, '#2e3044') } })
    pool(s, 'xo-sea', [96, 102, 122], [58, 62, 82], '#e8e8f4', 1911); puffs(s, 'xo-clouds', '#7a7e94', '#a8aabc', 1915)
    const heart = (p: Pen, x: number, y: number, r: number, c: string) => p.disc(x - r * .55, y, r * .7, c).disc(x + r * .55, y, r * .7, c).line(x - r * .8, y + r * .5, x, y + r * 1.4, c, r * .8).line(x + r * .8, y + r * .5, x, y + r * 1.4, c, r * .8)
    sheet(s, 'xo-pick', 22, 20, [p => heart(p, 11, 7, 7, '#ff5a8a')])
    // Snowmen who feel nothing, paper cranes, icicles.
    sheet(s, 'xo-snowman', 24, 30, [0, 1].map(k => (p: Pen) => p.disc(12, 20, 9, '#d8dce8').disc(12, 8, 6, '#eceef6').r(9, 6, 2, 2, INK).r(14, 6, 2, 2, INK).r(9, 11, 7, 1, INK).line(4, 17, 0, 13 + k * 3, '#5a5a6a', 2).line(20, 17, 24, 16 - k * 3, '#5a5a6a', 2)))
    sheet(s, 'xo-crane', 34, 24, [0, 1].map(k => (p: Pen) => p.line(17, 14, 5, k ? 4 : 20, '#c0c4d4', 5).line(17, 14, 29, k ? 4 : 20, '#e4e6f0', 5).line(17, 14, 6, 11, '#e4e6f0', 3).line(17, 14, 30, 12, '#a8acbe', 2).r(3, 10, 3, 2, '#5a5a6a')))
    sheet(s, 'xo-icicle', 28, 34, [0, 1].map(k => (p: Pen) => { for (let i = 0; i < 28; i++) p.r(4 + i * .36, 4 + i, 20 - i * .72, 1, i % 6 < 2 ? '#eef4ff' : '#b0bcd8'); p.r(2, 1, 24, 5, '#eef4ff').r(9, 9, 3, 3, INK).r(16, 9, 3, 3, INK).r(11, 15, 6, k ? 3 : 1, INK) }))
    const branch = (c: string, c2: string, on: boolean) => (p: Pen) => { p.line(0, 9, 56, 7, on ? '#7a4a3a' : '#5a5c6e', 4); for (let i = 0; i < (on ? 26 : 5); i++) p.disc(3 + hash(i, 1921) * 50, 3 + hash(i, 1922) * 9, on ? 3.2 : 2, i % 3 ? c : c2) }
    sheet(s, 'xo-bloom', 56, 18, [branch('#8a8c9e', '#a8aabc', false), branch('#ff9ac0', '#ffd0e0', true)])
    sheet(s, 'xo-fire', 34, 132, [p => { for (let i = 0; i < 40; i++) p.r(10 + hash(i, 1931) * 12, 92 + hash(i, 1932) * 36, 4, 5, '#8a8c9e') }, ...[0, 1].map(k => (p: Pen) => { for (let i = 0; i < 64; i++) { const y = hash(i, 1933 + k) * 126; p.disc(17 + (hash(i, 1935 + k) - .5) * (8 + y * .14), y + 3, 2 + y * .034, ['#e8341c', '#ff8a2a', '#ffd040'][i % 3]) } })])
    sheet(s, 'xo-gate', 50, 60, [p => p.r(6, 10, 5, 50, '#8a4a4a').r(39, 10, 5, 50, '#8a4a4a').r(1, 3, 48, 6, '#8a4a4a').r(1, 1, 48, 2, '#eceef6').r(4, 16, 42, 4, '#8a4a4a')])
    sheet(s, 'xo-stone', 48, 12, [p => p.r(0, 0, 48, 10, '#5a5e78').r(0, 0, 48, 3, '#eceef6').r(4, 10, 40, 2, '#3c4056')])
    sheet(s, 'xo-lantern', 46, 40, [['#8a8c9e', '#a8aabc'], ['#ff6a4a', '#ffe08a']].map(([c, d]) => (p: Pen) => { p.r(6, 0, 34, 5, '#3a2a34').r(8, 5, 30, 28, c).r(17, 5, 12, 28, d); for (let i = 0; i < 4; i++) p.r(8, 11 + i * 6, 30, 1, '#3a2a34'); p.r(12, 33, 22, 4, '#3a2a34') }))
    sheet(s, 'xo-veiled', 44, 48, [3, 2, 1, 0].map(n => (p: Pen) => { for (let i = 0; i < n; i++) { p.g.globalAlpha = .75; for (let x = 0; x < 40; x += 4) p.r(2 + x, 2 + i, 4, 40 + ((x / 4 + i) % 3) * 2, ['#c8b0d8', '#e0d0e8', '#b8a0cc'][(x / 4 + i) % 3]); p.g.globalAlpha = 1 } p.r(0, 0, 44, 3, '#8a7a9a') }))
    const fox = (odd: boolean, on: boolean) => (p: Pen) => { const c = on ? odd ? '#ff8a3a' : '#eceef6' : '#8a8c9e'; p.r(4, 36, 26, 8, '#5a5e78').line(17, 34, 17, 20, c, 12).disc(17, 14, 7, c).line(12, 10, 10, 3, c, 3).line(22, 10, 24, 3, c, 3).r(13, 12, 2, 3, INK).r(20, 12, 2, odd ? 1 : 3, INK).r(16, 17, 3, 2, INK).line(26, 34, 32, odd ? 14 : 24, c, 4).r(12, 21, 11, 3, on ? '#e83a5a' : '#6a6c80') }
    sheet(s, 'xo-fox', 36, 44, [fox(false, false), fox(true, false), fox(true, true)])
    sheet(s, 'xo-petal', 8, 6, [p => p.disc(4, 3, 2.5, '#ff9ac0')])
    sheet(s, 'xo-ball', 18, 18, [0, 1].map(k => (p: Pen) => p.disc(9, 9, 8, '#d8dce8').disc(6 + k * 4, 6, 3, '#fff')))
    // The daruma: grey and blind, painted, squashed.
    const daruma = (on: boolean, y: number) => (p: Pen) => { const c = on ? '#e8283a' : '#8a8c9e', d = on ? '#ffd040' : '#b4b6c6'; p.disc(46, 48 + y, 42 - y * .5, c).disc(46, 44 + y, 26, on ? '#ffe8d0' : '#c8cad6'); for (const x of [35, 57]) p.disc(x, 42 + y, 8, '#fff').disc(x, 42 + y, on ? 4 : 1, on ? INK : '#8a8c9e').line(x - 9, 30 + y, x + 9, 32 + y, on ? INK : '#5a5c6e', 4); p.r(38, 57 + y, 17, on ? 5 : 2, INK).line(20, 60 + y, 28, 78 + y * .4, d, 3).line(72, 60 + y, 64, 78 + y * .4, d, 3).disc(46, 80, 5, d) }
    sheet(s, 'xo-daruma', 92, 92, [daruma(false, 0), daruma(false, 8), daruma(true, 6)])
    const props: Record<string, [number, number, (p: Pen) => void]> = {
      torii: [84, 88, p => p.r(10, 16, 8, 72, '#7a5a62').r(66, 16, 8, 72, '#7a5a62').r(0, 5, 84, 9, '#7a5a62').r(0, 2, 84, 4, '#eceef6').r(6, 25, 72, 6, '#7a5a62').r(37, 14, 10, 12, '#5a5c6e')],
      sign: [30, 66, p => { p.r(13, 40, 4, 26, '#3c4056').r(3, 2, 24, 40, '#2a2c3e').r(5, 4, 20, 36, '#5a5e78'); for (let i = 0; i < 4; i++) p.r(10, 8 + i * 8, 10, 2, '#a8aabc').r(14, 6 + i * 8, 2, 7, '#a8aabc') }],
      machine: [34, 56, p => { p.r(1, 2, 32, 54, '#6a6e88').r(1, 0, 32, 3, '#eceef6').r(4, 7, 26, 26, '#3c4056'); for (let i = 0; i < 9; i++) p.r(7 + (i % 3) * 8, 10 + Math.floor(i / 3) * 8, 4, 6, ['#a8aabc', '#8a8c9e', '#c8cad6'][i % 3]); p.r(8, 40, 18, 7, INK) }],
      sakura: [100, 96, p => { p.line(50, 96, 48, 46, '#4a4654', 9).line(48, 60, 22, 34, '#4a4654', 5).line(48, 52, 78, 28, '#4a4654', 5); for (let i = 0; i < 40; i++) p.disc(12 + hash(i, 1941) * 76, 10 + hash(i, 1942) * 34, 3, '#d8d8e4') }],
    }
    for (const k in props) sheet(s, 'prop-xo-' + k, props[k][0], props[k][1], [props[k][2]])
    const ps: Record<string, (p: Pen) => void> = {
      descent: p => { p.r(0, 0, 20, 20, '#3a0c10'); for (let i = 0; i < 5; i++) p.r(2 + i * 3, 3 + i * 3, 5, 3, '#c83a2a') },
      ceiba: p => { p.r(0, 0, 20, 20, '#1c3a4a').r(9, 9, 3, 10, '#c8a06a').disc(10, 7, 6, '#5ac88a').disc(6, 8, 3, '#8ae0a0') },
      oath: p => { p.r(0, 0, 20, 20, '#5a6a7a').r(7, 6, 6, 14, '#2a343e').disc(10, 6, 3, '#2a343e').r(3, 17, 14, 3, '#8a9aaa') },
      flower: p => { p.r(0, 0, 20, 20, '#a8b0bc').r(0, 13, 20, 7, '#5a6474').r(10, 7, 1, 8, '#2a2c34').disc(10, 6, 2.6, '#f0f0f4') },
      downer: p => { p.r(0, 0, 20, 20, '#1a1418'); for (let i = 0; i < 12; i++) p.disc(10 + Math.cos(i / 12 * 6.28) * 6, 10 + Math.sin(i / 12 * 6.28) * 6, 1.8, '#c8a86a') },
      solitude: p => { p.r(0, 0, 20, 20, '#0c1420').r(9, 9, 2, 7, '#c8d8e8').disc(10, 8, 1.6, '#c8d8e8').r(2, 16, 16, 1, '#4a5a6a') },
      scalar: p => { p.r(0, 0, 20, 20, '#14102a'); for (let i = 0; i < 5; i++) p.line(2, 4 + i * 3, 18, 16 - i * 3, ['#5affd8', '#ff5ad8', '#ffe84a', '#5a9aff', '#fff'][i]) },
      exhion: p => { p.r(0, 0, 20, 20, '#4a2a1c').r(4, 12, 12, 4, '#8a94a4').line(9, 11, 15, 4, '#c8d0dc', 3).disc(6, 9, 1, '#ffd040').disc(12, 10, 1, '#ffd040') },
      shadows: p => { p.r(0, 0, 20, 20, '#3a3a4a').line(4, 18, 8, 5, '#f0f0f8', 3).line(10, 18, 14, 7, '#c8c8d8', 3) },
      sealed: p => { p.r(0, 0, 20, 20, '#4a3a2a').r(4, 7, 12, 11, '#8a7a5a').r(3, 5, 14, 3, '#a8987a').disc(10, 12, 3, '#c83a3a') },
    }
    for (const k in ps) poster(s, 'xo-' + k, ps[k])
  },
  terrain(p, d, ox, CW) {
    ground(p, d, ox, CW, {
      block(p, x, y, bx, dy, k) { const v = hash(Math.floor(bx / 16) + (Math.floor(dy / 8) % 2), Math.floor(dy / 8) + k * 3) * 20, f = Math.max(.4, 1 - dy / 180); p.r(x, y, 8, 8, `rgb(${Math.round((92 + v) * f)},${Math.round((94 + v) * f)},${Math.round((116 + v) * f)})`); if (bx % 16 === (Math.floor(dy / 8) % 2) * 8) p.r(x, y, 1, 8, `rgb(${54 * f},${56 * f},${74 * f})`); p.r(x, y + 7, 8, 1, `rgb(${54 * f},${56 * f},${74 * f})`) },
      cap(p, x, y, bx) { p.r(x, y - 1, 8, 7, '#eceef6').r(x, y + 6, 4 + hash(bx, 71) * 4, 2 + hash(bx, 72) * 3, '#c8cce0') },
      slab(p, x, y, w) { p.r(x, y, w, 8, '#5a5e78').r(x, y, w, 3, '#eceef6') },
    })
  },
  songs: {
    snow: song({ bar: 8, lv: [.02, 0], kick: 'X.....x.', snare: '....X...', hat: 'x.x.x.x.', low: [[38, _, _, 45, _, _, 43, _], [39, _, _, 46, _, _, 45, _], [43, _, _, 50, _, _, 48, _], [33, _, _, 45, _, _, 44, _]], lead: [[74, _, 75, _, 79, _, _, 81], [_, 79, _, 75, 74, _, 72, _], [79, _, 81, _, 84, _, 86, _], [_, 87, _, 86, 81, _, 79, _]], pad: [[62, 67, 69], [63, 67, 70], [62, 67, 71], [61, 64, 69]], vol: .13, long: 2 }),
    oni1: song({ bar: 8, kick: 'XxXxXxXx', snare: '..X...X.', hat: 'x.x.x.x.', loud: true, low: [[38, 38, 38, 39, 38, 38, 43, 45], [38, 38, 38, 39, 46, 45, 43, 39]], lead: [[74, 75, 79, 81, 79, 75, 74, 72]], vol: .11 }),
    oni2: song({ bar: 8, kick: 'XXXXXXXX', snare: '..X...X.', hat: 'xxxxxxxx', loud: true, low: [[38, 38, 38, 38, 34, 34, 36, 36], [31, 31, 31, 31, 33, 33, 37, 37]], lead: [[86, 87, 91, 93, 91, 87, 86, 84], [86, 82, 79, 82, 85, 81, 76, 81]], vol: .1 }),
    oni3: song({ bar: 8, kick: 'XXXXXXXX', snare: '.X.X.X.X', hat: 'XxXxXxXx', loud: true, low: [[40, 40, 40, 40, 36, 36, 38, 38], [33, 33, 33, 33, 35, 35, 39, 39]], lead: [[88, 89, 93, 95, 93, 89, 88, 86], [96, 93, 88, 84, 95, 90, 87, 83]], vol: .1 }),
  },
  rules: s => new Feel(s),
  help(s, seen) { audio.sfx.heart(); s.hp = 5; for (const e of seen) if (e.type !== 'quant') { s.burst(e.s.x, e.s.y, 0xff9ac0, 16); s.remove(e) } s.burst(s.p.x, s.p.y, 0xff9ac0, 40) },
}

const R = 100, HOLD = 4.6, FOXES = [122, 126, 130, 134, 138], ODD = 3, DARK = [83.4, 104.6] as const, VEIL = 47.5, LAMP = 110
interface Sleeper { s: Spr; x: number; y: number; kind: 'bloom' | 'fire' | 'stone' | 'lamp'; t: number }
class Feel implements Rules {
  all: Sleeper[]; ring: Phaser.GameObjects.Graphics; at = { x: 0, y: 0, t: 9 }; veil: Phaser.GameObjects.Sprite; lifted = 0; fox: Phaser.GameObjects.Sprite[]; found = false; night: Phaser.GameObjects.Rectangle; snow: { x: number; y: number; v: number }[]; flakes: Phaser.GameObjects.Graphics; f?: Fight; hops = 0
  constructor(public s: StageScene) {
    const put = (x: number, y: number, key: string, kind: Sleeper['kind']): Sleeper => { const k = s.physics.add.sprite(x * T, y * T, key).setDepth(kind === 'fire' ? 1.4 : 2) as Spr; if (kind !== 'fire') { s.platform(k); s.physics.add.collider(s.p, k) } else k.body.setAllowGravity(false); return { s: k, x: x * T, y: y * T, kind, t: 0 } }
    this.all = [...[[27.5, 15.4], [31.8, 13.8], [36, 15]].map(([x, y]) => put(x, y + .4, 'xo-bloom', 'bloom')), ...[59.5, 64, 68.5].map(x => put(x, 13, 'xo-fire', 'fire')), ...[[87, 16], [91, 14.4], [95.4, 15.6], [99.8, 14.2]].map(([x, y]) => put(x, y + .4, 'xo-stone', 'stone')), put(LAMP, 15.75, 'xo-lantern', 'lamp')]
    for (const o of this.all) { if (o.kind === 'bloom') { o.s.body.setSize(54, 8).setOffset(1, 5).enable = false } if (o.kind === 'stone') { o.s.setDepth(3.7).setAlpha(0); o.s.body.setSize(48, 10) } if (o.kind === 'lamp') o.s.body.setSize(36, 38).setOffset(5, 0) }
    this.veil = s.add.sprite(VEIL * T, 17 * T - 26, 'xo-veiled').setDepth(3.2); this.fox = FOXES.map((x, i) => s.add.sprite(x * T, 17 * T - 22, 'xo-fox', i === ODD ? 1 : 0).setDepth(1.4))
    this.night = s.add.rectangle(240, 135, 480, 270, 0x06070c).setScrollFactor(0).setDepth(3.6).setAlpha(0); this.ring = s.add.graphics().setDepth(4.4); this.flakes = s.add.graphics().setScrollFactor(0).setDepth(4.2); this.snow = Array.from({ length: 60 }, (_, i) => ({ x: hash(i, 1951) * 480, y: hash(i, 1952) * 270, v: 16 + hash(i, 1953) * 26 }))
  }
  sound() { audio.sfx.heart() }
  use() {
    const { s } = this, p = s.p; s.bassCd = .8; this.at = { x: p.x, y: p.y, t: 0 }; this.sound(); const near = (x: number, y: number, r = R) => Math.hypot(x - p.x, y - p.y) < r
    for (const o of this.all) if (near(o.x, o.kind === 'fire' ? p.y : o.s.y, R)) { if (o.t <= 0) s.burst(o.s.x, o.s.y, 0xff9ac0, 10); o.t = HOLD }
    for (const e of s.foes.slice()) if (near(e.s.x, e.s.y, R - 10)) { if (e.type === 'quant') s.blind(e, 3); else { s.burst(e.s.x, e.s.y, 0xff9ac0, 16); s.remove(e) } }
    if (this.lifted < 3 && near(VEIL * T, 16 * T, 60)) { this.veil.setFrame(++this.lifted); s.burst(VEIL * T, 15 * T, 0xe0d0e8, 14); if (this.lifted === 3) { audio.sfx.record(); s.pop(VEIL * T, 13 * T, 'ΑΠΟΚΑΛΥΨΗ', '#ffd0e8') } }
    if (!this.found) { const i = FOXES.findIndex(x => Math.abs(x * T - p.x) < 30); if (i === ODD) { this.found = true; this.fox[i].setFrame(2); audio.sfx.record(); s.burst(FOXES[i] * T, 15 * T, 0xff8a3a, 30); s.pop(FOXES[i] * T, 13 * T, 'ΑΥΤΗ!', '#ffd87a') } else if (i >= 0) { throwAt(s, 'xo-ball', 'drop', p.x, p.y - 84, 0, 0, 14, 14); s.pop(FOXES[i] * T, 13 * T, 'ΟΧΙ', '#c8cad6') } }
    const f = this.f; if (f && f.state === 'rest' && f.open <= 0 && Math.abs(f.b.s.x - p.x) < 130) { f.open = 2.8; f.state = 'felt'; f.t = 0; s.burst(f.b.s.x, f.b.s.y, 0xff5a8a, 40); audio.sfx.ok(); s.pop(f.b.s.x, f.b.s.y - 60, 'ΝΙΩΘΕΙ!', '#ffd0e0') }
  }
  placed() { for (const o of this.all) { o.t = 0; if (o.kind === 'lamp') o.s.body.reset(o.x, o.y) } }
  locked(i: number) { return i === 0 ? this.lifted < 3 : i === 4 ? !this.found : false }
  update(dt: number) {
    const { s } = this, p = s.p, k = this.at; this.ring.clear()
    if (k.t < .5) { k.t += dt; const u = Math.min(1, k.t / .4); this.ring.lineStyle(4, 0xff9ac0, 1 - u).strokeCircle(k.x, k.y, R * u).lineStyle(2, 0xfff0b0, 1 - u).strokeCircle(k.x, k.y, R * u * .8) }
    for (const o of this.all) {
      const on = o.t > 0; o.t -= dt; const blink = o.t < 1.1 && Math.sin(s.clock * 30) < 0
      if (o.kind === 'bloom') { o.s.body.enable = on; o.s.setFrame(on && !blink ? 1 : 0) }
      if (o.kind === 'stone') o.s.setAlpha(on ? blink ? .4 : 1 : 0)
      if (o.kind === 'fire') { o.s.setFrame(on ? 1 + Math.floor(s.clock * 10) % 2 : 0).setAlpha(blink ? .5 : 1); if (on && !s.busy && Math.abs(p.x - o.x) < 20 && p.y > 7.6 * T && p.y < 21 * T) p.setVelocityY(Math.max(-210, Math.min(p.body.velocity.y, 120) - 2600 * dt)) }
      if (o.kind === 'lamp') { o.s.setFrame(on && !blink ? 1 : 0); const Y = on ? 5.8 * T : o.y, dy = Math.sign(Y - o.s.y) * Math.min(Math.abs(Y - o.s.y), (on ? 58 : 80) * dt), b = p.body, up = (b.touching.down || b.blocked.down) && Math.abs(b.bottom - o.s.body.top) < 6 && Math.abs(p.x - o.x) < 26; o.s.body.reset(o.x, o.s.y + dy); if (up) p.y += dy }
    }
    const dark = p.x > DARK[0] * T && p.x < DARK[1] * T; this.night.setAlpha(this.night.alpha + ((dark ? .88 : 0) - this.night.alpha) * Math.min(1, dt * 5))
    this.flakes.clear().fillStyle(0xf4f6ff, .8); for (const q of this.snow) { q.y += q.v * dt; q.x -= q.v * .3 * dt; if (q.y > 270) q.y = -3; if (q.x < 0) q.x = 480; this.flakes.fillRect(Math.round(q.x), Math.round(q.y), q.v > 30 ? 2 : 1, q.v > 30 ? 2 : 1) }
  }
  song() { return this.s.bossState === 'fight' ? 'oni' + ((this.s.boss?.phase ?? 0) + 1) : 'snow' }
  startBoss() { this.f = new Fight(this.s, 'xo-daruma', 64, 70, 84) }
  resetBoss() { this.f!.again(); this.hops = 0 }
  bossStep() { /* It moves by its own clock; see updateBoss. */ }
  updateBoss(dt: number) {
    const f = this.f!, { s } = this, b = f.b, k = b.s, G = f.floor - 44, felt = f.open > 0; k.setFrame(felt ? 2 : f.state === 'crouch' || f.state === 'rest' ? 1 : 0)
    if (f.state === 'idle') { k.setVelocityX(0); if (f.wait <= 0 && !s.busy) { f.state = 'crouch'; f.t = 0 } }
    // Crouch, leap to where the player stood, land, and stay a moment, numb.
    else if (f.state === 'crouch') { k.setX(k.x + Math.sin(s.clock * 60) * .6); if (f.t > .55 - b.phase * .08) { const x = Math.max(f.left, Math.min(f.right, s.p.x)); f.vx = (x - k.x) / .85; f.state = 'air'; f.t = 0; audio.sfx.jump() } }
    else if (f.state === 'air') { const u = f.t / .85; k.setVelocityX(f.vx).setAngle(u * 360 * Math.sign(f.vx || 1)); k.setY(G - Math.sin(Math.min(1, u) * Math.PI) * 112); if (u >= 1) { k.setVelocityX(0).setAngle(0).setY(G); s.cameras.main.shake(130, .006); audio.sfx.slam(); for (const d of [-1, 1]) throwAt(s, 'xo-ball', 'wave', k.x + d * 40, f.floor - 9, d * (112 + b.phase * 12), 0, 12, 12, 2.6); this.hops++; const more = this.hops % (b.phase + 1) !== 0; f.state = more ? 'crouch' : 'rest'; f.t = 0 } }
    else if (f.state === 'rest') { if (f.t > 2.3) { f.state = 'idle'; f.wait = .3 } }
    else if (f.state === 'felt' && !felt) { f.state = 'idle'; f.wait = .5 }
    if (f.state !== 'air' && f.state !== 'crouch') { k.setVelocityX(0).setY(G) }
    f.tick(dt, felt, felt, 2)
  }
}

export const xondrogiannis: StageData = {
  id: 'xondrogiannis', editor: 'Σπύρος Χονδρογιάννης', title: 'ΝΑ ΝΙΩΣΕΙ ΠΑΛΙ ΠΩΣ ΖΕΙ', mod, five: 'Οι 5 πρώτοι της λίστας του για το 2026',
  width: 182, height: 28, sea: 25, start: [5, 15],
  skin: { walker: 'xo-snowman', gull: 'xo-crane', quant: 'xo-icicle', heavy: 'xo-icicle', npc: 'xo-ed', power: 'xo-pick', terrain: 'own', sky: 'xo-sky', far: 'xo-far', mid: 'xo-mid', sea: 'xo-sea', clouds: 'xo-clouds', cloudTint: 0xffffff, rain: false },
  power: { kind: 'own', button: 'ΝΙΩΣΕ', found: 'ΕΝΑ ΣΥΝΑΙΣΘΗΜΑ!' }, assist: 'ΣΥΓΚΙΝΗΣΗ',
  solids: [[0, 17, 24, 11], [40, 17, 16, 11], [72, 17, 12, 11], [104, 17, 78, 11]],
  slabs: [], breaks: [], rivers: [], dice: [],
  enemies: [{ type: 'walker', x: 18, y: 17 }, { type: 'gull', x: 33, y: 7 }, { type: 'walker', x: 53, y: 17 }, { type: 'quant', x: 75, y: 8 }, { type: 'walker', x: 80, y: 17 }, { type: 'walker', x: 116, y: 17 }, { type: 'gull', x: 106, y: 5 }, { type: 'quant', x: 128, y: 8 }, { type: 'quant', x: 136, y: 8 }, { type: 'walker', x: 141, y: 17 }],
  records: [
    { x: 47.5, y: 15.5, cover: 'xo-veil', real: "Angel's Arcana · Unveiled" }, { x: 64, y: 8, cover: 'xo-goka', real: 'Sigh · Goh-Ka' }, { x: 95.4, y: 12.4, cover: 'xo-dark', real: 'Iommi · From The Dark' },
    { x: 110, y: 2.4, cover: 'xo-sky', real: 'Galneryus · A Cry From The Sky Above' }, { x: 134, y: 12.8, cover: 'xo-anomaly', real: 'Wolverine · Anomalies' },
  ],
  hearts: [[22, 16], [42, 16], [55, 16], [74, 16], [82.6, 16], [106, 16], [119, 16], [143, 16]],
  checkpoints: [[41.4, 17], [54, 17], [73.4, 17], [82, 17], [105.4, 17], [120, 17], [144.4, 17]],
  signs: [
    { x: 7.5, y: 17, text: 'Εικοστή πρώτη στη λίστα. Εδώ ξέχασαν πώς είναι να νιώθεις.' }, { x: 21, y: 17, text: 'ΝΙΩΣΕ κοντά σε ό,τι κοιμάται.' }, { x: 44, y: 17, text: 'Τρία πέπλα.' }, { x: 51, y: 17, text: 'Οι φλόγες κοιμούνται. Ζεστές, σε σηκώνουν.' },
    { x: 78, y: 17, text: 'Από το σκοτάδι: οι πέτρες είναι εκεί, κι ας μη φαίνονται.' }, { x: 107.4, y: 17, text: 'Κάτι φωνάζει από τον ουρανό.' }, { x: 117.6, y: 17, text: 'Πέντε αλεπούδες. Η μία δεν είναι σαν τις άλλες.' }, { x: 145.6, y: 17, text: 'Όταν σταθεί, κάνε τον να νιώσει.' },
  ],
  // Verbatim from "Τα καλύτερα άλμπουμ του 2026".
  posters: [
    { x: 11, y: 17, art: 'xo-descent', artist: 'Immolation', album: 'Descent', quote: 'Το καθαρό, σκοτεινό death metal έχει φέτος το όνομα Immolation' }, { x: 15.4, y: 17, art: 'xo-ceiba', artist: 'Temic', album: 'Ceiba', quote: 'Η απώλεια δεν αισθάνεται πλέον μόνη, με ένα τέτοιο soundtrack στο όνομά της' },
    { x: 50 - 1.2, y: 17, art: 'xo-oath', artist: 'Silent Oath', album: 'Stranded Within', quote: 'Το απόλυτο επικό, προοδευτικό doom metal της χρονιάς είναι ελληνικής προέλευσης' }, { x: 76.2, y: 17, art: 'xo-flower', artist: 'Playgrounded', album: 'A Flower To Water', quote: 'Μονοχρωματικό φυλαχτό για κάθε γκρίζα στιγμή που η ψυχή νιώθει θαμμένη στο χιόνι' },
    { x: 80.4, y: 17, art: 'xo-downer', artist: 'Dir En Grey', album: 'Mortal Downer', quote: 'Ο Ουροβόρος από τη Χώρα του Ανατέλλοντος Ηλίου ολοκληρώνει μια ακόμα μεταμόρφωσή του' }, { x: 114, y: 17, art: 'xo-solitude', artist: 'Holissstik', album: 'Chapter 1: This Endless Solitude', quote: 'Ένας από τους πιο εντυπωσιακούς, εθιστικούς δίσκους των Manes, που δεν κυκλοφόρησε με το όνομα Manes' },
    { x: 124, y: 17, art: 'xo-scalar', artist: 'The Scalar Process', album: 'Agnomysticism', quote: 'Με ειδοποιούν από το κοσμικό control ότι έχουμε νικητή' }, { x: 132, y: 17, art: 'xo-exhion', artist: 'Forsaker Of The Throne', album: 'Exhion', quote: 'Ένας Έλληνας Σιδηρουργός παραδίδει μαθήματα λυρικού, επικού μέταλλου' },
    { x: 136, y: 17, art: 'xo-shadows', artist: 'Master Massive', album: 'White Shadows', quote: 'Massive attack!' }, { x: 140, y: 17, art: 'xo-sealed', artist: 'Exxûl', album: 'Sealed Into None', quote: 'το πιο αποστομωτικό μεταλλικό ντεμπούτο του 2026' },
  ],
  props: [{ x: 3, y: 17, kind: 'xo-torii' }, { x: 14, y: 17, kind: 'xo-machine' }, { x: 19.4, y: 17, kind: 'xo-sign' }, { x: 53, y: 17, kind: 'xo-torii' }, { x: 78.6, y: 17, kind: 'xo-sakura' }, { x: 112, y: 17, kind: 'xo-machine' }, { x: 147, y: 17, kind: 'xo-sakura' }],
  skies: [], chaos: ['ΕΥΑΙΣΘΗΣΙΑ', 'ΑΝΑΤΡΙΧΙΛΑ', 'ΔΑΚΡΥ'], carvings: [], cave: [0, 0], bass: [12.8, 15.8],
  boss: { x0: 147, x1: 181, floor: 17, name: 'Ο ΝΤΑΡΟΥΜΑ', kind: 'own', acts: ['ΔΙΠΛΟ ΑΛΜΑ', 'ΤΡΙΠΛΟ ΑΛΜΑ'] },
  // No bio on the profile: lines from the year's list.
  ending: ['«για να θυμηθεί πάλι πως νιώθει, για να νιώσει πάλι πως ζει»', '«Η απώλεια δεν αισθάνεται πλέον μόνη»', '«Massive attack!»'],
}
