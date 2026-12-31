import type { StageData } from './types'
import type { Mod, Rules } from '../engine/mod'
import type { Foe, Spr, StageScene } from '../engine/StageScene'
import type { Pen } from '../engine/art'
import * as audio from '../engine/audio'
import { canvas, poster, sheet, skyOf } from '../engine/art'
import { Fight, INK, T, editor, ground, hash, hills, mix, pool, puffs, skyline, song, throwAt } from '../engine/kit'

const _ = null
const covers: Record<string, (p: Pen) => void> = {
  'pz-dusk': p => { p.r(1, 1, 16, 16, '#d87a3a').r(1, 1, 16, 5, '#f0b860').disc(9, 8, 3, '#fff0c0').r(1, 11, 16, 6, '#3a2a4a').line(4, 12, 13, 12, INK).line(4, 12, 2, 9, INK).line(13, 12, 15, 9, INK).r(8, 6, 1, 6, INK) },
  'pz-icon': p => { p.r(1, 1, 16, 16, '#2a1c3a').r(5, 3, 8, 13, '#d5a84a').r(6, 5, 6, 10, '#7a2a4a').disc(9, 7, 2, '#f0d8b0').r(7, 10, 4, 5, '#4a6ab0').r(8, 1, 2, 3, '#ffe2a0') },
  'pz-four': p => { p.r(1, 1, 16, 16, '#1a1a1a').disc(9, 5, 2, '#f0a030').r(7, 7, 5, 6, '#f0a030').line(7, 8, 3, 3, '#f0a030', 2).line(11, 8, 14, 3, '#f0a030', 2).r(7, 13, 2, 4, '#f0a030').r(10, 13, 2, 4, '#f0a030') },
  'pz-contract': p => { p.r(1, 1, 16, 16, '#3a1418').r(4, 2, 10, 14, '#e8d8a8'); for (let i = 0; i < 4; i++) p.r(6, 4 + i * 2, 6, 1, '#7a5a3a'); p.disc(9, 13, 2, '#c23a3a') },
  'pz-coma': p => { p.r(1, 1, 16, 16, '#4a2a1a').disc(9, 9, 6, '#d8905a').disc(7, 8, 1, INK).disc(11, 8, 1, INK).r(6, 12, 7, 1, INK).disc(3, 4, 2, '#a8603a').disc(15, 14, 2, '#a8603a') },
}
const ink = (p: Pen, x: number, y: number, w: number, h: number, c: string, dot: string) => { p.r(x, y, w, h, c); for (let i = 0; i < w; i += 3) for (let j = (i / 3) % 2 ? 1 : 0; j < h; j += 3) if (i + j > (w + h) * .45) p.r(x + i, y + j, 1, 1, dot) }

const mod: Mod = {
  badge(s) {
    for (const k in covers) sheet(s, 'cover-' + k, 18, 18, [covers[k]])
    editor(s, 'pz-ed', '#7a2f2a', '#54201e', '#2a2a30', (p, b) => p.r(11, 24 + b, 18, 2, '#d5a84a').line(31, 12 + b, 31, 38, '#8a5a30', 2).r(26, 9 + b, 6, 9, '#c8d0d8').r(25, 11 + b, 2, 5, '#f0f4f8').r(33, 10 + b, 3, 6, '#8a94a0').r(28, 22 + b, 5, 3, '#7a2f2a').r(14, 20 + b, 6, 8, '#f8e8b0').r(15, 21 + b, 4, 3, '#4a8ad0'))
    skyOf(s, 'pz-sky', [[52, 34, 92], [196, 72, 84], [246, 160, 74], [255, 226, 150]], p => { p.disc(350, 92, 30, '#fff0b8'); for (let a = 0; a < 20; a++) { const r = a * Math.PI / 10; p.line(350 + Math.cos(r) * 38, 92 + Math.sin(r) * 38, 350 + Math.cos(r) * (a % 2 ? 54 : 70), 92 + Math.sin(r) * (a % 2 ? 54 : 70), '#fff0b8') } for (let y = 0; y < 90; y += 6) for (let x = y % 12 ? 0 : 3; x < 480; x += 6) p.r(x, y, y < 36 ? 2 : 1, y < 36 ? 2 : 1, '#2a1a4a') })
    skyline(s, 'pz-far', '#8a4a6a', INK, x => hills(92, 20, 2)(x) + Math.max(0, 60 - Math.abs(x - 150) * 1.4) + Math.max(0, 44 - Math.abs(x - 380) * 1.1), (p, y) => { for (let i = 0; i < 190; i++) { const x = hash(i, 811) * 508; p.r(x, y(x) + 8 + hash(i, 812) * 90, 2, 2, '#6a3458') } p.r(244, 118, 40, 50, '#8a4a6a').r(240, 112, 10, 40, '#8a4a6a').r(276, 104, 12, 50, '#8a4a6a').r(240, 111, 10, 2, INK).r(276, 103, 12, 2, INK).r(250, 117, 26, 2, INK) })
  },
  art(s) {
    skyline(s, 'pz-mid', '#4a2648', INK, hills(56, 16, 4, 1), (p, y) => { for (let i = 0; i < 6; i++) { const x = 30 + i * 84, b = y(x); p.r(x - 5, b - 34, 10, 40, '#4a2648').r(x - 7, b - 36, 14, 4, INK).r(x - 5, b - 33, 1, 34, '#7a4468') } })
    pool(s, 'pz-sea', [40, 34, 60], [14, 10, 24], '#8a78b8', 821); puffs(s, 'pz-clouds', INK, '#fff4d8', 831)
    sheet(s, 'pz-axe', 24, 24, [p => { p.line(6, 21, 15, 4, '#8a5a30', 3); p.disc(15, 7, 5, '#c8d0d8').r(9, 2, 4, 11, '#f0f4f8').r(17, 4, 4, 6, '#8a94a0') }])
    // Enemies: a marker that crosses things out, an angry balloon, a black bar.
    sheet(s, 'pz-pen', 26, 28, [0, 1].map(k => (p: Pen) => { p.r(7, 7, 12, 14, '#2a2a34').r(7, 7, 3, 14, '#5a5a6c').r(8, 2, 10, 5, '#c23a3a').r(10, 0, 6, 3, '#1a1a20').r(9, 11, 3, 3, '#fff').r(14, 11, 3, 3, '#fff').r(11, 12, 1, 2, INK).r(16, 12, 1, 2, INK).r(10, 17, 6, 1, '#fff').r(8 - k * 2, 21, 3, 6, '#5a5a6c').r(15 + k * 2, 21, 3, 6, '#5a5a6c') }))
    sheet(s, 'pz-balloon', 30, 22, [0, 1].map(k => (p: Pen) => { p.r(3, 3 + k, 24, 12, '#fffaf0').r(5, 1 + k, 20, 16, '#fffaf0').r(18, 16 + k, 4, 3, '#fffaf0').r(20, 18 + k, 3, 2, '#fffaf0').line(9, 5 + k, 13, 7 + k, INK, 2).line(21, 5 + k, 17, 7 + k, INK, 2).r(10, 9 + k, 2, 2, '#c23a3a').r(18, 9 + k, 2, 2, '#c23a3a').r(10, 13 + k, 10, 1, INK) }))
    sheet(s, 'pz-bar', 32, 32, [0, 1].map(k => (p: Pen) => { p.r(1, 9, 30, 14, '#0c0a10').r(3, 11, 26, 1, '#4a4458'); for (let i = 0; i < 5; i++) p.r(4 + i * 5, k ? 17 : 15, 3, k ? 1 : 3, k ? '#e24a3a' : '#7a7488') }))
    sheet(s, 'pz-board', 16, 16, [p => p.r(0, 0, 16, 16, '#8a5a30').r(0, 0, 16, 2, '#b88048').r(0, 7, 16, 2, '#5a3820').r(4, 0, 1, 16, '#5a3820').r(11, 0, 1, 16, '#5a3820').r(2, 3, 1, 1, '#e8d8a0').r(13, 11, 1, 1, '#e8d8a0')], false)
    sheet(s, 'pz-seal', 20, 20, [p => p.disc(10, 10, 8, '#c23a3a').disc(10, 10, 5, '#8a1c24').r(9, 5, 2, 10, '#ffb0a0').r(6, 9, 8, 2, '#ffb0a0'), p => p.disc(10, 10, 5, '#5a4a4a').line(4, 4, 16, 16, '#2a1a1a', 2)])
    sheet(s, 'pz-blot', 22, 20, [0, 1].map(k => (p: Pen) => p.disc(10, 13, 6, '#0c0a10').disc(4 + k * 2, 14, 3, '#0c0a10').disc(16, 11 + k * 2, 3, '#0c0a10').r(8, 9, 3, 2, '#6a6480')))
    // The Censor: a rubber stamp with a coat, holding a blackened page as a shield.
    sheet(s, 'pz-censor', 84, 96, [0, 1, 2].map(k => (p: Pen) => {
      const y = k === 1 ? 5 : 0; p.r(24, 80, 14, 14, '#1a1620').r(46, 80, 14, 14, '#1a1620').r(18, 38 + y, 48, 44 - y, '#3a3448').r(18, 38 + y, 9, 44 - y, '#262034').r(40, 42 + y, 4, 34, '#6a6078')
      p.r(24, 12 + y, 36, 26, '#b8543a').r(24, 12 + y, 7, 26, '#8a3a2a').r(36, 0 + y, 12, 14, '#8a5a30').r(32, 0 + y, 20, 5, '#b88048').r(22, 34 + y, 40, 6, '#2a1a20').r(32, 21 + y, 8, 5, '#fff').r(46, 21 + y, 8, 5, '#fff').r(k === 2 ? 38 : 33, 22 + y, 3, 4, INK).r(k === 2 ? 52 : 47, 22 + y, 3, 4, INK).r(36, 30 + y, 14, 2, INK)
      if (k < 2) { p.r(0, 34 + y * 2, 20, 46, '#f4ecd6').r(0, 34 + y * 2, 3, 46, '#c8b890'); for (let i = 0; i < 5; i++) p.r(4, 39 + y * 2 + i * 8, i % 2 ? 9 : 13, 4, '#0c0a10') } else p.r(60, 40, 20, 12, '#3a3448').r(74, 34, 8, 22, '#8a5a30')
    }))
    const props: Record<string, [number, number, (p: Pen) => void]> = {
      stump: [26, 16, p => p.r(3, 5, 20, 11, '#6a4428').r(3, 5, 20, 4, '#c89a60').r(8, 6, 9, 1, '#8a5a30')],
      window: [34, 46, p => { p.r(3, 10, 28, 36, '#1a1226').disc(17, 14, 13, '#1a1226').r(6, 14, 22, 29, '#d5a84a').disc(17, 14, 10, '#d5a84a').r(8, 15, 18, 26, '#5a2a5a').disc(17, 17, 5, '#f0d8b0').r(11, 24, 12, 17, '#3a5ab0').r(16, 6, 2, 38, '#1a1226').r(6, 26, 22, 1, '#1a1226') }],
      ship: [70, 50, p => { p.line(6, 34, 14, 44, '#5a3420', 4).r(14, 40, 42, 7, '#7a4a2a').line(56, 44, 64, 32, '#5a3420', 4).r(34, 8, 2, 34, '#4a2c1a').r(22, 10, 26, 20, '#e8d8b0').r(22, 10, 6, 20, '#c23a3a').r(34, 10, 7, 20, '#c23a3a').r(64, 28, 4, 5, '#7a4a2a') }],
      mic: [22, 44, p => p.r(10, 12, 2, 30, '#8a94a0').r(4, 41, 14, 3, '#5a6470').disc(11, 8, 5, '#2a2a34').r(8, 5, 6, 1, '#8a94a0')],
      scroll: [44, 40, p => { p.r(5, 4, 34, 32, '#e8d8a8').r(2, 2, 40, 5, '#c8a868').r(2, 34, 40, 5, '#c8a868'); for (let i = 0; i < 7; i++) p.r(9, 10 + i * 3, 26 - (i % 3) * 6, 1, '#7a5a3a') }],
      sleeper: [30, 24, p => p.disc(15, 13, 10, '#d8905a').r(8, 11, 5, 1, INK).r(17, 11, 5, 1, INK).r(11, 18, 8, 1, INK).disc(15, 5, 4, '#a8603a')],
    }
    for (const k in props) sheet(s, 'prop-pz-' + k, props[k][0], props[k][1], [props[k][2]])
    const ps: Record<string, (p: Pen) => void> = {
      acid: p => { p.r(0, 0, 20, 20, '#3a1a4a').disc(10, 9, 6, '#e8b04a').disc(10, 9, 3, '#7a2a5a').r(3, 16, 14, 2, '#8ac84a') },
      achilles: p => { p.r(0, 0, 20, 20, '#e8a03a').r(7, 3, 7, 9, '#b8743a').r(6, 2, 9, 3, '#c23a3a').line(4, 17, 16, 17, '#5a2a1a', 2).r(9, 12, 3, 5, '#d8a878') },
      sunset: p => { p.r(0, 0, 20, 20, '#d8603a').disc(10, 11, 5, '#ffd080').r(0, 13, 20, 7, '#3a1c20').r(8, 9, 4, 5, INK).r(9, 7, 2, 2, INK) },
      idols: p => { p.r(0, 0, 20, 20, '#c8c0b0').r(5, 4, 10, 16, '#6a6258').disc(10, 6, 3, '#8a8274').r(9, 10, 2, 8, '#2a2620').r(6, 12, 8, 2, '#2a2620') },
      dungeon: p => { p.r(0, 0, 20, 20, '#2a3040').r(4, 5, 12, 15, '#0c0e16'); for (let i = 0; i < 4; i++) p.r(5 + i * 3, 5, 1, 15, '#8a94a0'); p.r(2, 2, 3, 5, '#ff9a3a') },
      yoth: p => { p.r(0, 0, 20, 20, '#5a1420').disc(10, 10, 5, '#e8b04a').line(5, 6, 2, 1, '#e8b04a', 2).line(14, 6, 17, 1, '#e8b04a', 2).r(8, 9, 1, 2, INK).r(12, 9, 1, 2, INK) },
      coronach: p => { p.r(0, 0, 20, 20, '#24303c').line(2, 18, 9, 5, '#5a7a6a', 3).line(17, 18, 9, 5, '#5a7a6a', 3).disc(15, 4, 2, '#e8e0c8').r(8, 13, 3, 6, '#c8d0d8') },
      fiends: p => { p.r(0, 0, 20, 20, '#1a1a1a').line(2, 4, 17, 15, '#c8d0d8', 3).line(2, 15, 17, 4, '#c23a3a', 3) },
      aegis: p => { p.r(0, 0, 20, 20, '#e8dcc0').disc(10, 10, 8, '#b8803a').disc(10, 10, 5, '#d5a84a').r(9, 3, 2, 14, '#7a4a20').r(3, 9, 14, 2, '#7a4a20') },
      volume: p => { p.r(0, 0, 20, 20, '#4a5a3a').r(4, 4, 3, 10, '#e8dcc0').line(5, 14, 10, 17, '#e8dcc0', 2).line(15, 4, 10, 17, '#e8dcc0', 2) },
    }
    for (const k in ps) poster(s, 'pz-' + k, ps[k])
  },
  terrain(p, d, ox, CW, H) {
    // White gutters between the panels, with the panels' black frames.
    for (const x of [33.5, 80, 133, 163]) { const X = x * T - ox; if (X > -20 && X < CW) p.r(X, 0, 12, H, INK).r(X + 2, 0, 8, H, '#fff8e8') }
    const st = d.solids.findIndex(v => v[0] === 94)
    ground(p, d, ox, CW, {
      block(p, x, y, bx, dy, k) { const n = hash(bx / 8, dy / 8 + k * 7), c = k === st ? [124, 128, 140] : [150, 92, 66], q = mix(c, [44, 26, 40], Math.min(.8, dy / 130)); p.r(x, y, 8, 8, q); for (let i = 0; i < 8; i += 4) for (let j = i % 8 ? 2 : 0; j < 8; j += 4) if (n < .4 + dy / 200) p.r(x + i, y + j, dy > 40 ? 2 : 1, dy > 40 ? 2 : 1, '#2a1828'); const [sx, , sw] = d.solids[k]; if (bx === sx * T) p.r(x, y, 2, 8, INK); if (bx + 8 === (sx + sw) * T) p.r(x + 6, y, 2, 8, INK) },
      cap(p, x, y, bx) { const g = Math.abs(bx / T - 107) > 13; p.r(x, y, 8, 6, g ? '#7ab048' : '#f0f4ff').r(x, y + 5 + (bx / 8) % 2, 8, 2, g ? '#3f7a34' : '#a8b8e0').r(x, y, 8, 1, INK) },
      slab(p, x, y, w) { p.r(x, y, w, 8, '#b88048').r(x, y, w, 2, '#e8b878').r(x, y + 7, w, 1, INK).r(x, y, w, 1, INK).r(x, y, 1, 8, INK).r(x + w - 1, y, 1, 8, INK) },
    })
    // The statue that stands taller than everyone: an unnamed giant with a guitar.
    const X = 94 * T - ox, y = 3 * T
    if (X > -80 && X < CW) {
      p.r(X, y, 64, 128, '#2a2438').r(X + 2, y + 2, 60, 124, '#6a7088'); for (let i = 0; i < 60; i += 6) for (let j = 0; j < 124; j += 6) p.r(X + 3 + i, y + 3 + j, 1, 1, '#4a5068')
      p.disc(X + 32, y + 20, 11, '#c8ccd8').r(X + 19, y + 9, 26, 7, '#e8ecf4').r(X + 18, y + 12, 6, 34, '#e8ecf4').r(X + 41, y + 12, 6, 34, '#a8acb8').r(X + 26, y + 20, 4, 2, INK).r(X + 35, y + 20, 4, 2, INK).r(X + 28, y + 27, 9, 2, '#8a8e9c')
      p.r(X + 17, y + 38, 31, 38, '#a8acb8').r(X + 17, y + 38, 8, 38, '#c8ccd8').r(X + 19, y + 76, 11, 36, '#8a8e9c').r(X + 36, y + 76, 11, 36, '#8a8e9c').line(X + 8, y + 78, X + 58, y + 46, '#5a3420', 5).disc(X + 18, y + 72, 10, '#b8543a').disc(X + 18, y + 72, 3, INK).r(X + 6, y + 112, 52, 14, '#4a4e60').r(X + 6, y + 112, 52, 2, '#c8ccd8')
    }
  },
  songs: {
    // A slow epic gallop; our own tune.
    saga: song({ bar: 8, lv: [.05, .02], kick: 'X.xXX.xX', snare: '..X...X.', hat: 'x.x.x.x.', loud: true, vol: .1, long: 2.2, late: true,
      low: [[28, _, 28, 28, 28, _, 28, 31], [28, _, 28, 28, 33, _, 31, 30], [24, _, 24, 24, 24, _, 26, 26], [28, _, 28, 28, 26, _, 24, 23]], lead: [[64, _, _, 67, 66, _, 64, _], [71, _, _, 69, 67, _, 66, _], [67, _, _, 64, 62, _, 60, _], [59, _, 62, _, 64, _, _, _]], pad: [[52, 59], [52, 59], [48, 55], [50, 57]] }),
    ink1: song({ bar: 8, kick: 'X...X.x.', snare: '..X...X.', hat: 'xxxxxxxx', loud: true, low: [[28, _, 28, 29, _, 28, 34, 33], [28, _, 28, 29, _, 28, 31, 30]] }),
    ink2: song({ bar: 8, kick: 'X.xxX.xx', snare: '..X...X.', hat: 'xxxxxxxx', loud: true, vol: .1, low: [[28, 28, 40, 28, 29, 28, 39, 28], [28, 28, 40, 28, 34, 33, 31, 30]], lead: [[76, _, 75, _, 76, _, 71, _], [74, _, 72, _, 70, _, 71, _]] }),
    ink3: song({ bar: 8, kick: 'XxXxXxXx', snare: '.x.x.x.X', hat: 'XxXxXxXx', loud: true, vol: .1, low: [[28, 28, 29, 28, 34, 28, 33, 28], [31, 31, 30, 30, 29, 29, 23, 26]], lead: [[76, 75, 76, 79, 78, 75, 71, 70], [71, _, 74, _, 77, _, 78, _]] }),
  },
  rules: s => new Axe(s),
  help(s, seen) { audio.sfx.crack(); s.cameras.main.shake(200, .006); for (const e of seen) { if (e.type === 'quant') s.blind(e, 4); else { s.pop(e.s.x, e.s.y - 14, 'ΤΣΑΚ!', '#ffd98a'); s.hitFoe(e); if (e.s.active) s.hitFoe(e) } } },
}

class Axe implements Rules {
  st: 'held' | 'out' | 'stuck' | 'back' = 'held'; o: Phaser.GameObjects.Sprite; step: Spr; vx = 0; far = 0; struck = new Set<unknown>(); seals: Phaser.GameObjects.Sprite[]; f?: Fight; faceT = 0; stuckT = 0; again = 0
  constructor(public s: StageScene) {
    this.o = s.add.sprite(0, 0, 'pz-axe').setDepth(6).setVisible(false)
    this.step = s.physics.add.sprite(-99, -99, 'dot').setVisible(false) as Spr; this.step.body.setSize(26, 6); s.platform(this.step); s.physics.add.collider(s.p, this.step); this.step.body.enable = false
    this.seals = [[115, 11], [121, 8.4], [127, 11]].map(([x, y]) => s.add.sprite(x * T, y * T, 'pz-seal', 0).setDepth(3))
  }
  sound() { audio.sfx.slam() }
  use() {
    const { s, o } = this; s.bassCd = .04; if (this.st === 'back') this.again = .25 // Pressed a little early: thrown as soon as it is caught.
    if (this.st === 'held') { this.st = 'out'; this.vx = s.face * 340; this.far = 0; this.struck.clear(); o.setPosition(s.p.x + s.face * 8, s.p.y).setVisible(true).setFlipX(s.face < 0); s.pose = 8; s.poseT = .16; audio.sfx.throw() }
    else if (this.st !== 'back') this.recall()
  }
  recall() { this.st = 'back'; this.struck.clear(); this.step.body.enable = false; audio.sfx.throw() }
  placed() { this.st = 'held'; this.o.setVisible(false); this.step.body.enable = false }
  locked(i: number) { return i === 3 && this.seals.some(k => k.frame.name !== '1' && String(k.frame.name) !== '1') }
  wall(x: number, y: number) { return this.s.d.solids.find(([a, b, w, h]) => x > a * T && x < (a + w) * T && y > b * T && y < (b + h) * T) ?? (this.s.bossState === 'fight' && x < (this.s.d.boss.x0 + 1) * T ? [this.s.d.boss.x0, 0, .9, 0] : undefined) }
  update(dt: number) {
    const { s, o } = this, p = s.p; this.again -= dt
    if (this.st === 'stuck') { this.stuckT += dt; if (Math.abs(o.x - p.x) > 340) this.recall(); return }
    if (this.st === 'held') return
    o.angle += dt * 900 * (this.vx < 0 ? -1 : 1)
    if (this.st === 'out') {
      o.x += this.vx * dt; this.far += Math.abs(this.vx * dt)
      const w = this.wall(o.x + Math.sign(this.vx) * 8, o.y)
      if (w) { const edge = (this.vx > 0 ? w[0] : w[0] + w[2]) * T; this.st = 'stuck'; this.stuckT = 0; o.setPosition(edge - Math.sign(this.vx) * 9, o.y).setAngle(this.vx > 0 ? 60 : -60); this.step.body.enable = true; this.step.body.reset(edge - Math.sign(this.vx) * 13, o.y); audio.sfx.slam(); s.burst(edge, o.y, 0xffe2a0, 6); return }
      if (this.far > 13.5 * T) this.recall()
    } else {
      const dx = p.x - o.x, dy = p.y - o.y, d = Math.hypot(dx, dy); if (d < 15) { this.st = 'held'; o.setVisible(false); if (this.again > 0) { this.again = 0; this.use() } return }
      const v = Math.min(d, 470 * dt); this.vx = Math.sign(dx) || 1; o.x += dx / d * v; o.y += dy / d * v
    }
    for (const e of s.foes.slice()) if (!this.struck.has(e) && Math.abs(e.s.x - o.x) < 22 && Math.abs(e.s.y - o.y) < 20) { this.struck.add(e); if (e.type === 'quant') { audio.sfx.crack(); s.burst(e.s.x, e.s.y, 0x2a2434, 18); s.remove(e) } else { s.hitFoe(e); if (e.s.active) s.hitFoe(e) } }
    for (const k of this.seals) if (!Number(k.frame.name) && Math.hypot(k.x - o.x, k.y - o.y) < 22) { k.setFrame(1); audio.sfx.crack(); s.burst(k.x, k.y, 0xc23a3a, 16); if (!this.locked(3)) audio.sfx.record() }
    const near = (s.breaks.getChildren().slice() as Phaser.GameObjects.Sprite[]).filter(k => Math.abs(k.x - o.x) < 17 && Math.abs(k.y - o.y) < 40)
    if (near.length) { audio.sfx.crack(); for (const k of near) { s.burst(k.x, k.y, 0x8a5a30, 5); k.destroy() } }
    const b = s.boss?.s; if (b?.active && s.bossState === 'fight' && !this.struck.has(b) && Math.abs(b.x - o.x) < 36 && Math.abs(b.y - o.y) < 50) {
      this.struck.add(b); const back = Math.sign(this.vx) === (b.flipX ? 1 : -1)
      if (back) { this.f!.hit(this.st === 'back' ? 6 : 4); s.pop(b.x, b.y - 52, 'ΤΣΑΚ!', '#ffd98a') } else audio.sfx.clink()
    }
  }
  song() { return this.s.bossState === 'fight' ? 'ink' + ((this.s.boss?.phase ?? 0) + 1) : 'saga' }
  startBoss() { this.f = new Fight(this.s, 'pz-censor', 90, 46, 88) }
  resetBoss() { this.f!.again() }
  bossStep(step: number, bar: number) {
    const f = this.f!, { s } = this, b = f.b, { floor, x0, x1 } = s.d.boss; if (s.busy || f.wait > 0) return
    // On the first beat it stamps; later in the fight whole lines of the page are blacked out.
    if (step === 0 && bar % 2 === 0) { f.state = 'stamp'; f.t = 0; b.s.setFrame(1) }
    if (b.phase >= 1 && step === 4 && bar % 2) for (const k of b.phase > 1 ? [0, 2.6] : [0]) { throwAt(s, 'pz-bar', 'drop', Math.max((x0 + 2) * T, Math.min((x1 - 1) * T, s.p.x + k * T * s.face)), (floor - 11) * T, 0, 0, 28, 12); audio.sfx.clink() }
  }
  updateBoss(dt: number) {
    const f = this.f!, { s } = this, b = f.b, k = b.s
    // It faces the player, until it learns to watch the axe behind it.
    const watch = b.phase >= 1 && this.st === 'stuck' && this.stuckT > 1.1, tx = watch ? this.o.x : s.p.x; this.faceT -= dt
    if (Math.abs(tx - k.x) > 14 && this.faceT <= 0 && k.flipX !== tx > k.x) { k.setFlipX(tx > k.x); this.faceT = .5 }
    if (f.state === 'stamp') { k.setVelocityX(0); if (f.t > .38) { f.state = 'idle'; f.t = 0; k.setFrame(0); audio.sfx.slam(); s.cameras.main.shake(110, .005); for (const d of [-1, 1]) throwAt(s, 'pz-blot', 'wave', k.x + d * 34, f.floor - 9, d * (118 + b.phase * 20), 0, 12, 11, 3) } }
    else k.setVelocityX(f.wait > 0 || Math.abs(s.p.x - k.x) < 116 ? 0 : Math.sign(s.p.x - k.x) * (30 + b.phase * 12))
    f.tick(dt, false)
  }
}

export const pzarkadoulas: StageData = {
  id: 'pzarkadoulas', editor: 'Πάνος Ζαρκαδούλας', title: 'ΜΕΤΑΞΥ ΤΡΕΛΑΣ ΚΑΙ ΧΑΡΤΙΟΥ', mod,
  width: 200, height: 27, sea: 25, start: [4, 15],
  skin: { walker: 'pz-pen', gull: 'pz-balloon', quant: 'pz-bar', heavy: 'pz-bar', npc: 'pz-ed', power: 'pz-axe', terrain: 'own', sky: 'pz-sky', far: 'pz-far', mid: 'pz-mid', sea: 'pz-sea', clouds: 'pz-clouds', block: 'pz-board', cloudTint: 0xffffff, rain: false },
  power: { kind: 'own', button: 'ΤΣΕΚΟΥΡΙ', found: 'ΕΝΑ ΤΣΕΚΟΥΡΙ!' }, assist: 'ΕΝΑ ΤΣΕΚΟΥΡΙ',
  solids: [[0, 17, 30, 10], [30, 11, 10, 16], [40, 17, 22, 10], [49, 8, 8, 5], [67, 12, 3, 15], [75, 9, 3, 18], [83, 14, 23, 13], [94, 3, 4, 8], [111, 14, 24, 13], [135, 14, 6, 6], [135, 23, 16, 4], [151, 17, 49, 10]],
  slabs: [[173, 13.4, 5], [187, 13.4, 5], [43, 9, 4], [88.5, 10.6, 4.4], [107.2, 19.4, 3]],
  breaks: [[52, 13, 2, 4], [51, 5, 1, 3], [55, 5, 1, 3], [140, 20, 1, 3]], rivers: [], dice: [],
  enemies: [{ type: 'walker', x: 22, y: 17 }, { type: 'gull', x: 36, y: 6 }, { type: 'walker', x: 46, y: 17 }, { type: 'walker', x: 59, y: 17 }, { type: 'gull', x: 72, y: 7 }, { type: 'walker', x: 91, y: 14 }, { type: 'quant', x: 101, y: 7 }, { type: 'walker', x: 118, y: 14 }, { type: 'gull', x: 124, y: 8 }, { type: 'walker', x: 131, y: 14 }, { type: 'walker', x: 147, y: 23 }, { type: 'gull', x: 156, y: 11 }],
  records: [
    { x: 96, y: 1.6, cover: 'pz-dusk', real: 'Bathory · Twilight Of The Gods' }, { x: 53.5, y: 6.6, cover: 'pz-icon', real: 'Paradise Lost · Icon 30' }, { x: 108.4, y: 18, cover: 'pz-four', real: 'Black Sabbath · Vol. 4' },
    { x: 121, y: 12.6, cover: 'pz-contract', real: 'Rotting Christ · Thy Mighty Contract' }, { x: 137, y: 21.6, cover: 'pz-coma', real: 'Kreator · Coma Of Souls' },
  ],
  hearts: [[37, 10], [60.5, 16], [76.5, 8], [103, 13], [133, 13], [149, 22], [160, 16]],
  checkpoints: [[41, 17], [84, 14], [112, 14], [142, 23], [153, 17]],
  signs: [
    { x: 7, y: 17, text: 'Ένατη στη λίστα. Εδώ τελειώνει η πραγματικότητα και αρχίζει το χαρτί.' },
    { x: 24, y: 17, text: 'Ρίξε το τσεκούρι ενώ πηδάς. Καρφώνεται στον τοίχο και γίνεται σκαλοπάτι.' },
    { x: 44.5, y: 17, text: 'Ξαναπάτα το κουμπί και γυρίζει στο χέρι σου. Χτυπάει και στον γυρισμό. Σπάει και σανίδες.' },
    { x: 86, y: 14, text: 'Στέκει ψηλότερα από όλους. Πήδα από το τσεκούρι, κάλεσέ το και ξαναρίξ᾽ το πιο πάνω.' },
    { x: 113, y: 14, text: 'Ένα ισχυρό συμβόλαιο έχει τρεις σφραγίδες.' }, { x: 144.5, y: 23, text: 'Σσσ. Πίσω από τις σανίδες κοιμούνται.' },
    { x: 158, y: 17, text: 'Ο Λογοκριτής κρατάει μια μαυρισμένη σελίδα μπροστά του. Πίσω του δεν κρατάει τίποτα.' },
  ],
  // Verbatim from "Τα καλύτερα άλμπουμ του 2026".
  posters: [
    { x: 12, y: 17, art: 'pz-acid', artist: 'Uncle Acid And The Deadbeats', album: 'Shapes Of Midnight', quote: 'Επιστροφή σε έναν κόσμο όπου η ψυχεδέλεια συναντά τον τρόμο' },
    { x: 34.5, y: 11, art: 'pz-achilles', artist: 'Audrey Horne', album: 'Achilles', quote: 'Μάλλον ο πιο διασκεδαστικός δίσκος της χρονιάς' },
    { x: 47.5, y: 17, art: 'pz-dungeon', artist: 'Sandstorm', album: 'Dungeon Of Death', quote: 'Το μπουντρουμίσιο και ρωμαλέο heavy metal' },
    { x: 58, y: 17, art: 'pz-idols', artist: 'Fvneral Fvkk', album: 'Indecent Idols', quote: 'Οι ντουμάδες περιμέναμε καιρό έναν τέτοιο δίσκο με τέτοια φωνητικά και τέτοια θεματική' },
    { x: 90, y: 14, art: 'pz-yoth', artist: 'Yoth Iria', album: 'Gone With The Devil', quote: 'εξελίχθηκαν και εντυπωσίασαν εκ νέου' },
    { x: 101.5, y: 14, art: 'pz-coronach', artist: 'Hellripper', album: 'Coronach', quote: 'το άλμπουμ ισορροπεί ανάμεσα στην πρωτόγονη επιθετικότητα και τη σατανική μελωδικότητα' },
    { x: 117, y: 14, art: 'pz-sunset', artist: 'Wayfarer', album: 'Riders Of The Setting Sun', quote: 'δημιουργούν το ιδανικό soundtrack της αμερικάνικης Δύσης' },
    { x: 129.5, y: 14, art: 'pz-aegis', artist: "Idmon's Aegis", album: 'Ad Gloriam', quote: 'αν έφεραν αμερικάνικη ή σουηδική σημαία, θα μιλάγαμε για μεγάλη ανακάλυψη' },
    { x: 154.5, y: 17, art: 'pz-fiends', artist: 'Aggressive Perfector', album: 'Come Creeping Fiends', quote: 'το ατσάλι εξακολουθεί να έχει κάτι να αποδείξει' },
    { x: 161, y: 17, art: 'pz-volume', artist: 'Down', album: 'Volume V', quote: 'κάνει ορισμένες μπάντες να μοιάζουν αδύνατον να γεράσουν' },
  ],
  props: [{ x: 14.5, y: 17, kind: 'pz-stump' }, { x: 50.5, y: 8, kind: 'pz-window' }, { x: 104, y: 14, kind: 'pz-ship' }, { x: 121, y: 14, kind: 'pz-scroll' }, { x: 138.6, y: 23, kind: 'pz-sleeper' }, { x: 109.4, y: 19.4, kind: 'pz-mic' }],
  skies: [], chaos: ['ΣΒΗΣΤΗΚΕ', 'ΕΚΤΟΣ ΚΑΔΡΟΥ', 'ΣΚΙΣΤΗΚΕ'], carvings: [], cave: [0, 0], bass: [14.5, 15.2],
  boss: { x0: 166, x1: 199, floor: 17, name: 'Ο ΛΟΓΟΚΡΙΤΗΣ', kind: 'own', acts: ['ΚΟΒΕΙ ΓΡΑΜΜΕΣ', 'ΚΟΒΕΙ ΣΕΛΙΔΕΣ'] },
  // From the profile's own bio.
  ending: ['«Μεταξύ «τρέλας» και πραγματικότητας, δίπλα στους Slaine MacRoth, Elric, Jesse Custer και άλλους χάρτινους ήρωες,»', '«στέκει ψηλότερα από όλους ο Thomas Forsberg. Εννοείται και ολόκληρη η κληρονομιά του.»', '«Sláinte.»'],
}
