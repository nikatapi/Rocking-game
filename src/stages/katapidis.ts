import type { StageData } from './types'
import type { Mod, Rules } from '../engine/mod'
import type { StageScene } from '../engine/StageScene'
import type { Pen } from '../engine/art'
import * as audio from '../engine/audio'
import { canvas, poster, sheet, skyOf } from '../engine/art'
import { Fight, INK, T, editor, ground, hash, pool, puffs, skyline, song, throwAt } from '../engine/kit'

const _ = null
const covers: Record<string, (p: Pen) => void> = {
  'ka-octa': p => { p.r(1, 1, 16, 16, '#8ac8e8').r(1, 12, 16, 5, '#e8dcb0'); for (let i = 0; i < 5; i++) p.line(3 + i * 3, 2, 3 + i * 3 - (i ? 0 : 2), 9, '#5a6a7a').disc(3 + i * 3 - (i ? 0 : 2), 10, 1.4, '#c8d0d8') },
  'ka-cold': p => { p.r(1, 1, 16, 16, '#6a7a8a').r(1, 13, 16, 4, '#d8e4ec').r(12, 8, 2, 6, INK).disc(13, 7, 1, INK).r(3, 11, 1, 3, INK) },
  'ka-lost': p => { p.r(1, 1, 8, 16, '#16161e').r(9, 1, 8, 16, '#e8e8f0').line(11, 3, 6, 15, '#c23a3a', 2) },
  'ka-state': p => { p.r(1, 1, 16, 16, '#0c1430').r(5, 5, 9, 1, '#5ae8e8').r(5, 13, 9, 1, '#5ae8e8').r(5, 5, 1, 9, '#5ae8e8').r(13, 5, 1, 9, '#5ae8e8').r(8, 8, 3, 3, '#e85ac8').line(5, 5, 8, 8, '#5ae8e8').line(13, 5, 10, 8, '#5ae8e8').line(5, 13, 8, 10, '#5ae8e8').line(13, 13, 10, 10, '#5ae8e8') },
  'ka-parallel': p => { p.r(1, 1, 16, 16, '#3a1c4a').r(3, 2, 3, 14, '#e8b84a').r(8, 2, 3, 14, '#e8784a').r(13, 2, 3, 14, '#c84a7a') },
}
const cube = (p: Pen, x: number, y: number, a: number, in_: number, c: string, c2: string) => { const o = (a - in_) / 2; for (const [X, Y, A, C] of [[x, y, a, c], [x + o, y + o, in_, c2]] as const) p.r(X, Y, A, 2, C).r(X, Y + A - 2, A, 2, C).r(X, Y, 2, A, C).r(X + A - 2, Y, 2, A, C); p.line(x, y, x + o, y + o, c).line(x + a - 1, y, x + o + in_ - 1, y + o, c).line(x, y + a - 1, x + o, y + o + in_ - 1, c).line(x + a - 1, y + a - 1, x + o + in_ - 1, y + o + in_ - 1, c) }

const mod: Mod = {
  badge(s) {
    for (const k in covers) sheet(s, 'cover-' + k, 18, 18, [covers[k]])
    editor(s, 'ka-ed', '#2a4a6a', '#1c3450', '#26263a', (p, b) => { p.r(17, 18 + b, 6, 6, '#5ae8e8').r(18, 19 + b, 4, 4, '#2a4a6a').r(19, 20 + b, 2, 2, '#e85ac8').r(11, 8 + b, 3, 5, '#e85ac8').r(26, 8 + b, 3, 5, '#e85ac8').r(12, 5 + b, 16, 2, '#e85ac8') })
    skyOf(s, 'ka-sky', [[14, 16, 48], [30, 30, 84], [66, 46, 122], [122, 74, 150]], p => { for (let i = 0; i < 70; i++) p.r(hash(i, 1401) * 480, hash(i, 1402) * 270, 1, 1, '#a8c8f0'); p.g.globalAlpha = .5; cube(p, 330, 60, 92, 44, '#5a6ac8', '#a85ab8'); cube(p, 70, 130, 54, 26, '#4a5ab0', '#8a4aa0'); p.g.globalAlpha = 1 })
    canvas(s, 'ka-far', 512, 256, p => { for (let i = 0; i < 16; i++) { const x = i * 32, h = 30 + hash(i, 1405) * 90, u = 20 + hash(i, 1406) * 60; p.r(x, 256 - h, 30, h, '#241f5a').r(x, 256 - h, 30, 2, '#5a4a9a').r(x, 0, 30, u, '#1c1a4a').r(x, u - 2, 30, 2, '#4a3f8a').r(x + 4, 256 - h + 6, 3, h, '#2e2868') } })
  },
  art(s) {
    skyline(s, 'ka-mid', '#141236', '#3a3478', x => 60 + ((Math.floor(x / 32) * 5) % 8) * 8, (p, y) => { for (let i = 0; i < 4; i++) { const x = i * 128 + 40; p.g.globalAlpha = .7; cube(p, x, y(x) - 52, 34, 16, '#3a6a9a', '#8a3a8a'); p.g.globalAlpha = 1 } })
    pool(s, 'ka-sea', [70, 40, 110], [20, 14, 50], '#e85ac8', 1411); puffs(s, 'ka-clouds', '#3a3478', '#5448a0', 1415)
    sheet(s, 'ka-pick', 26, 24, [p => { p.r(11, 7, 4, 10, '#5ae8e8').r(9, 8, 8, 2, '#5ae8e8').r(12, 2, 2, 2, '#e85ac8'); for (let i = 0; i < 6; i++) p.r(12 - i, 2 + i, 2 + i * 2, 1, '#5ae8e8').r(12 - i, 22 - i, 2 + i * 2, 1, '#e85ac8') }])
    // The things that insist on four beats: a square on legs, a flying bracket, a block.
    sheet(s, 'ka-square', 26, 28, [0, 1].map(k => (p: Pen) => p.r(3, 3, 20, 18, '#e8b84a').r(3, 3, 20, 2, '#ffe28a').r(7, 8, 4, 5, INK).r(15, 8, 4, 5, INK).r(8, 9, 1, 2, '#fff').r(16, 9, 1, 2, '#fff').r(8, 16, 10, 2, INK).r(5 - k, 21, 5, 6, '#a87a2a').r(16 + k, 21, 5, 6, '#a87a2a')))
    sheet(s, 'ka-tri', 30, 22, [0, 1].map(k => (p: Pen) => { for (let i = 0; i < 14; i++) p.r(15 - i * .8, 3 + i, 1 + i * 1.6, 1, '#e85ac8'); p.r(11, 11, 3, 3, '#fff').r(16, 11, 3, 3, '#fff').r(12, 12, 1, 1, INK).r(17, 12, 1, 1, INK).r(0, k ? 6 : 12, 6, 2, '#c8a8f0').r(24, k ? 6 : 12, 6, 2, '#c8a8f0') }))
    sheet(s, 'ka-block', 32, 32, [0, 1].map(k => (p: Pen) => { p.r(1, 1, 30, 30, '#26265a'); cube(p, 1, 1, 30, 12, k ? '#e85ac8' : '#5ae8e8', '#fff') }))
    sheet(s, 'ka-ball', 14, 14, [p => p.disc(7, 7, 6, '#8a94b0').disc(5, 5, 2, '#d8e0f0'), p => p.disc(7, 7, 6, '#ffe28a').disc(5, 5, 2, '#fff')])
    sheet(s, 'ka-half', 20, 20, [0, 1].map(k => (p: Pen) => p.disc(10, 10, 9, k ? '#ff5a5a' : '#4a4a68').r(10, 0, 10, 20, k ? '#ffb0a0' : '#8a8aa8').disc(10, 10, 3, INK)))
    sheet(s, 'ka-cage', 52, 52, [p => cube(p, 1, 1, 50, 30, '#5ae8e8', '#5ae8e8'), p => cube(p, 1, 1, 50, 44, '#e85ac8', '#7a3a8a')])
    sheet(s, 'ka-spike', 44, 22, [p => { for (let j = 0; j < 4; j++) for (let i = 0; i < 20 - (j % 2) * 7; i++) p.r(6 + j * 11 - i * .24, 21 - (20 - (j % 2) * 7) + i, 1 + i * .5, 1, i % 5 ? '#5ae8e8' : '#c8ffff') }])
    sheet(s, 'ka-bit', 16, 16, [0, 1].map(k => (p: Pen) => p.r(3, 3, 10, 10, k ? '#5ae8e8' : '#e85ac8').r(6, 6, 4, 4, '#fff')))
    sheet(s, 'ka-wave', 20, 20, [0, 1].map(k => (p: Pen) => p.r(2, 9 - k * 3, 6, 11 + k * 3, '#e85ac8').r(10, 6 + k * 3, 6, 14, '#5ae8e8')))
    // The tesseract. 1: awake. 2: cracked open.
    sheet(s, 'ka-tess', 76, 76, [0, 1, 2].map(k => (p: Pen) => { p.r(4, 4, 68, 68, k === 2 ? '#3a1c4a' : '#16163e'); cube(p, 4, 4, 68, k === 1 ? 42 : 34, '#5ae8e8', '#e85ac8'); const o = k === 1 ? 17 : 21; p.r(o + 5, 30, 9, 9, '#fff').r(76 - o - 14, 30, 9, 9, '#fff'); if (k === 2) p.line(o + 5, 30, o + 13, 38, INK, 2).line(76 - o - 14, 38, 76 - o - 6, 30, INK, 2).line(10, 8, 34, 30, '#fff', 2).line(34, 30, 24, 66, '#fff', 2).line(34, 30, 66, 52, '#fff', 2); else p.r(o + 8, 32, 4, 6, INK).r(76 - o - 11, 32, 4, 6, INK); p.r(31, 46, 14, 3, '#e85ac8') }))
    const props: Record<string, [number, number, (p: Pen) => void]> = {
      sevens: [56, 34, p => p.r(1, 1, 54, 24, '#16163e').r(1, 1, 54, 1, '#5ae8e8').r(1, 24, 54, 1, '#5ae8e8').r(8, 6, 9, 2, '#ffe28a').line(16, 7, 11, 19, '#ffe28a', 2).line(26, 5, 20, 20, '#5ae8e8').r(32, 6, 7, 5, '#ffe28a').r(34, 8, 3, 1, '#16163e').r(32, 12, 7, 7, '#ffe28a').r(34, 14, 3, 3, '#16163e').r(27, 25, 2, 9, '#5a4a9a')],
      snowman: [40, 60, p => { p.r(18, 20, 4, 40, '#2a3450'); for (const [x, y] of [[4, 14], [36, 10], [8, 30], [34, 28]]) p.line(20, y + 14, x, y, '#2a3450', 2).r(x - 2, y - 1, 5, 2, '#d8e4ec'); p.r(8, 56, 24, 4, '#d8e4ec') }],
      drum: [60, 40, p => { p.disc(30, 25, 14, '#e8e8f0').disc(30, 25, 11, '#c84a7a').disc(12, 15, 7, '#5ae8e8').disc(48, 15, 7, '#5ae8e8').r(2, 5, 15, 2, '#ffe28a').r(43, 5, 15, 2, '#ffe28a').r(9, 7, 1, 32, '#8a94b0').r(50, 7, 1, 32, '#8a94b0') }],
    }
    for (const k in props) sheet(s, 'prop-ka-' + k, props[k][0], props[k][1], [props[k][2]])
    const ps: Record<string, (p: Pen) => void> = {
      manifeste: p => { p.r(0, 0, 20, 20, '#a8442a').r(8, 2, 4, 16, '#ffe2a0').r(3, 7, 14, 4, '#ffe2a0').disc(10, 9, 3, '#a8442a') },
      sanctuary: p => { p.r(0, 0, 20, 20, '#1a2434').r(4, 8, 12, 12, '#5a6a8a').line(4, 8, 10, 2, '#8a9ab8', 2).line(10, 2, 15, 8, '#8a9ab8', 2).r(8, 12, 4, 8, '#ffe28a') },
      tripping: p => { p.r(0, 0, 20, 20, '#ff5ab0'); for (let r = 9; r > 0; r -= 3) p.disc(10, 10, r, r % 2 ? '#5affb0' : '#3a1a5a') },
      noir: p => { p.r(0, 0, 20, 20, '#0c0c14').line(2, 16, 17, 4, '#5a5a78').line(4, 18, 19, 8, '#3a3a50').disc(6, 5, 2, '#e8e8f0') },
      diamond: p => { p.r(0, 0, 20, 20, '#ffb87a').line(10, 3, 16, 9, '#fff', 2).line(16, 9, 10, 17, '#fff', 2).line(10, 17, 4, 9, '#fff', 2).line(4, 9, 10, 3, '#fff', 2) },
      stranger: p => { p.r(0, 0, 20, 20, '#5a6a78').disc(10, 8, 4, '#c8d0d8').r(5, 12, 10, 8, '#c8d0d8').r(7, 7, 6, 2, '#5a6a78') },
      genotype: p => { p.r(0, 0, 20, 20, '#14343a'); for (let i = 0; i < 18; i++) { const a = Math.sin(i / 3) * 5; p.r(10 + a, 1 + i, 2, 1, '#5affc8').r(10 - a, 1 + i, 2, 1, '#e8e85a') } },
      tee: p => { p.r(0, 0, 20, 20, '#7a1c1c').r(3, 4, 14, 3, '#f0e8d8').r(8, 4, 4, 13, '#f0e8d8') },
      ceiba: p => { p.r(0, 0, 20, 20, '#2a5a4a').r(9, 8, 3, 12, '#c89a60').disc(10, 6, 6, '#5ab06a').line(10, 14, 4, 19, '#c89a60', 2).line(11, 14, 17, 19, '#c89a60', 2) },
      weekend: p => { p.r(0, 0, 20, 20, '#3a4a7a').disc(14, 5, 3, '#ffe8c0').r(0, 13, 20, 7, '#1c2444').r(4, 10, 6, 4, '#c8c8d8').disc(5, 14, 1, INK).disc(9, 14, 1, INK) },
    }
    for (const k in ps) poster(s, 'ka-' + k, ps[k])
  },
  terrain(p, d, ox, CW) {
    ground(p, d, ox, CW, {
      block(p, x, y, bx, dy, k) { const v = hash(Math.floor(bx / 16), Math.floor(dy / 16) + k * 7); p.r(x, y, 8, 8, v > .7 ? '#2a2868' : v > .35 ? '#232158' : '#1d1b4a'); if (dy % 16 === 0) p.r(x, y, 8, 1, '#37347c'); if (bx % 16 === 0) p.r(x, y, 1, 8, '#37347c') },
      cap(p, x, y) { p.r(x, y, 8, 5, '#5ae8e8').r(x, y, 8, 1, '#d8ffff').r(x, y + 5, 8, 2, '#2a8aa0') },
      slab(p, x, y, w) { p.r(x, y, w, 7, '#5a4a9a').r(x, y, w, 1, '#c8a8f0') },
    })
    // The ceilings are floors too.
    for (const [x, y, w, h] of d.solids) if (y < 0 || (h === 2 && y < 14)) { const X = x * T - ox, Y = (y + h) * T; if (X + w * T < 0 || X > CW) continue; p.r(X, Y - 5, w * T, 5, '#e85ac8').r(X, Y - 1, w * T, 1, '#ffd8f8').r(X, Y - 7, w * T, 2, '#8a3a8a') }
  },
  songs: {
    // Seven, then eight, then seven: it takes a while to come round.
    odd: song({ bar: 7, lv: [.02, 0], kick: 'X..X.x.', snare: '..X..X.', hat: 'xxxxxxx', low: [[38, _, 50, 38, _, 45, 48], [38, _, 50, 38, _, 53, 52], [34, _, 46, 34, _, 41, 45], [36, _, 48, 36, 43, 47, 48]], lead: [[74, _, 77, _, 81, _, 79], [_, 77, _, 76, _, 72, _], [74, _, 77, _, 82, 81, _], [79, _, 76, _, _, 72, 73]], pad: [[50, 57, 65], [50, 57, 64], [46, 53, 62], [48, 55, 64]], voice: 'triangle', vol: .12, late: true }),
    cube1: song({ bar: 7, kick: 'X.xX.X.', snare: '...X..X', hat: 'x.x.x.x', low: [[38, 38, _, 39, 38, _, 44], [38, 38, _, 41, 40, _, 37]], lead: [[62, _, 63, _, 68, _, 65]], loud: true, vol: .1 }),
    cube2: song({ bar: 9, kick: 'X.xX.xX.x', snare: '..X..X..X', hat: 'xxxxxxxxx', low: [[38, 38, 50, 39, 39, 51, 44, 43, 41], [38, 38, 50, 36, 36, 48, 41, 40, 39]], lead: [[74, 75, _, 80, _, 77, 75, _, 74]], loud: true, vol: .1 }),
    cube3: song({ bar: 11, kick: 'XxX.XxX.XxX', snare: '...X...X..X', hat: 'XxxXxxXxxXx', low: [[38, 50, 38, 39, 51, 39, 44, 56, 43, 41, 40]], lead: [[86, 87, 92, 89, 87, 86, 84, 80, 81, 84, 85], [86, 84, 80, 77, 75, 74, 77, 80, 84, 87, 89]], loud: true, vol: .09 }),
  },
  rules: s => new Turn(s),
  help(s, seen) { audio.sfx.zap?.(); for (const e of seen) { s.blind(e, 3); s.tweens.add({ targets: e.s, y: e.s.y - 260, angle: 180, duration: 700, onComplete: () => { if (e.s.active) s.remove(e) } }) } },
}

/** Eight weights, four below and four above; two halves; the crystals in the arena. */
const BALLS = [[84, 18], [86.5, 11], [89, 18], [91.5, 11], [94, 18], [96.5, 11], [99, 18], [101.5, 11]] as const
const HALVES = [[112, 18.2], [116, 10.8]] as const, SPIKES = [[160, 1], [165, -1], [173, -1], [178, 1]] as const, FLOOR = 19, CEIL = 10
class Turn implements Rules {
  balls: Phaser.GameObjects.Sprite[]; halves: { s: Phaser.GameObjects.Sprite; t: number }[]; both = false; cage: Phaser.GameObjects.Sprite; strings: Phaser.GameObjects.Graphics; f?: Fight; spikes: Phaser.GameObjects.Sprite[] = []; fallT = -1; cd = 0
  constructor(public s: StageScene) {
    this.strings = s.add.graphics().setDepth(1); this.balls = BALLS.map(([x, y]) => s.add.sprite(x * T, y * T, 'ka-ball').setDepth(3)); this.halves = HALVES.map(([x, y]) => ({ s: s.add.sprite(x * T, y * T, 'ka-half').setDepth(3), t: 0 })); this.cage = s.add.sprite(127 * T, 17.4 * T, 'ka-cage').setDepth(2)
  }
  sound() { audio.sfx.paste() }
  use() { const { s } = this, b = s.p.body; const on = s.up > 0 ? b.blocked.down || b.touching.down : b.blocked.up || b.touching.up; if (!on && this.cd > 0) return; s.bassCd = .22; this.cd = on ? 0 : 99; s.invert(-s.up); b.setVelocityY(-40 * s.up); this.sound(); s.burst(s.p.x, s.p.y, s.up > 0 ? 0x5ae8e8 : 0xe85ac8, 10); if (s.bossState === 'fight' && this.f!.open <= 0) this.fallT = .5 }
  placed() { if (this.s.up < 0) this.s.invert(1) }
  locked(i: number) { return i === 0 ? this.balls.some(k => !Number(k.frame.name)) : i === 2 ? !this.both : i === 3 ? this.s.up > 0 : false }
  update(dt: number) {
    const { s } = this, p = s.p, b = p.body; if (s.up > 0 ? b.blocked.down || b.touching.down : b.blocked.up || b.touching.up) this.cd = 0
    this.strings.clear().lineStyle(1, 0x8a94b0, .8); this.balls.forEach((k, i) => { const [x, y] = BALLS[i], w = Math.sin(s.clock * 2 + i * Math.PI / 4) * 5; k.x = x * T + w; this.strings.lineBetween(x * T, y > 12 ? FLOOR * T : CEIL * T, k.x, k.y); if (!Number(k.frame.name) && !s.busy && Math.hypot(k.x - p.x, k.y - p.y) < 19) { k.setFrame(1); const n = this.balls.filter(q => Number(q.frame.name)).length; audio.sfx.key(n - 1); s.pop(k.x, k.y - 12, `${n}/8`, '#ffe2a0'); if (n === 8) audio.sfx.record() } })
    if (!this.both) { this.halves.forEach(h => { h.t -= dt; if (!s.busy && Math.hypot(h.s.x - p.x, h.s.y - p.y) < 22) { if (h.t <= 0) audio.sfx.clink(); h.t = 2.4 } h.s.setFrame(h.t > 0 ? 1 : 0) }); if (this.halves.every(h => h.t > 0)) { this.both = true; audio.sfx.record(); s.pop(114 * T, 13 * T, 'ΜΑΖΙ', '#ffb0a0') } }
    this.cage.setFrame(s.up > 0 ? 0 : 1)
  }
  song() { return this.s.bossState === 'fight' ? 'cube' + ((this.s.boss?.phase ?? 0) + 1) : 'odd' }
  startBoss() { this.f = new Fight(this.s, 'ka-tess', 60, 54, 60); this.spikes = SPIKES.map(([x, d]) => this.s.add.sprite(x * T, d > 0 ? FLOOR * T - 11 : CEIL * T + 11, 'ka-spike').setFlipY(d < 0).setDepth(2)) }
  resetBoss() { this.f!.again(); this.fallT = -1 }
  bossStep(step: number, bar: number) {
    const f = this.f!, { s } = this, b = f.b; if (s.busy || f.open > 0 || f.wait > 0 || f.state === 'fall') return
    if (step === 0 && bar % 2 === 0) { const a = Math.atan2(s.p.y - b.s.y, s.p.x - b.s.x); for (const k of b.phase ? [-.3, .3] : [0]) throwAt(s, 'ka-bit', 'tone', b.s.x, b.s.y, Math.cos(a + k) * 96, Math.sin(a + k) * 96, 11, 11, 3.2); b.s.setFrame(1); f.t = 0; audio.sfx.throw() }
    if (b.phase > 0 && step === 5 && bar % 3 === 2) throwAt(s, 'ka-block', 'drop', s.p.x, CEIL * T + 16, 0, 0, 26, 26)
  }
  updateBoss(dt: number) {
    const f = this.f!, { s } = this, b = f.b, k = b.s, floor = FLOOR * T - 35, ceil = CEIL * T + 35, dx = s.p.x - k.x
    // It obeys the same gravity as the player, a moment later. A crystal under it cracks it.
    if (this.fallT > 0 && (this.fallT -= dt) <= 0) { f.state = 'fall'; f.vx = 60 }
    if (f.state === 'fall') { f.vx += 900 * dt; k.setVelocityX(0); k.y += f.vx * s.up * dt; k.angle += dt * 260; const end = s.up > 0 ? floor : ceil; if ((k.y - end) * s.up >= 0) { k.setPosition(k.x, end).setAngle(0); f.state = 'idle'; audio.sfx.slam(); s.cameras.main.shake(150, .007); const hit = this.spikes.find((q, i) => SPIKES[i][1] === s.up && Math.abs(q.x - k.x) < 44); if (hit) { f.hit(8); f.open = 2.8; k.setFrame(2); audio.sfx.crack(); s.pop(k.x, k.y - 48 * s.up, 'ΕΚΤΟΣ ΜΕΤΡΟΥ!', '#ffe2a0') } else if (b.phase > 1) for (const d of [-1, 1]) throwAt(s, 'ka-wave', 'tone', k.x + d * 40, end + 26 * s.up, d * 125, 0, 14, 12, 1.4) } }
    else if (f.open > 0) k.setVelocityX(0)
    else { k.setFrame(f.t < .3 ? 1 : 0); // It never reaches the walls, and draws back after touching the player: nobody can be pinned in a corner.
      const back = s.inv > .3 && Math.abs(dx) < 96, v = back ? -Math.sign(dx) * 80 : f.wait > 0 || Math.abs(dx) < 6 ? 0 : Math.sign(dx) * (44 + b.phase * 8); k.setVelocityX(k.x < 160 * T && v < 0 || k.x > 180 * T && v > 0 ? 0 : v) }
    if (!f.tick(dt, f.open > 0, f.open > 0) && s.up < 0) s.invert(1)
  }
}

export const katapidis: StageData = {
  id: 'katapidis', editor: 'Νίκος Καταπίδης', title: 'ΑΝΟΡΘΟΔΟΞΗ ΤΡΟΧΙΑ', mod,
  width: 188, height: 26, sea: 23, start: [5, 17],
  skin: { walker: 'ka-square', gull: 'ka-tri', quant: 'ka-block', heavy: 'ka-block', npc: 'ka-ed', power: 'ka-pick', terrain: 'own', sky: 'ka-sky', far: 'ka-far', mid: 'ka-mid', sea: 'ka-sea', clouds: 'ka-clouds', cloudTint: 0xffffff, rain: false },
  power: { kind: 'own', button: 'ΑΝΑΠΟΔΑ', found: 'ΑΝΕΣΤΡΑΜΜΕΝΗ ΒΑΡΥΤΗΤΑ!' }, assist: 'ΑΠΡΟΒΛΕΠΤΟ ΜΕΤΡΟ',
  solids: [[0, 19, 27, 7], [18, -4, 28, 14], [40, 19, 20, 7], [50, 14, 2, 5], [48, -4, 16, 14], [68, 19, 7, 7], [77, -4, 30, 14], [82, 19, 24, 7], [108, 19, 24, 7], [109, -4, 24, 14], [132, 19, 56, 7], [135, 13, 12, 2], [133, -4, 55, 14]],
  slabs: [], breaks: [], rivers: [], dice: [],
  enemies: [{ type: 'walker', x: 20, y: 19 }, { type: 'gull', x: 33, y: 13 }, { type: 'walker', x: 44, y: 19 }, { type: 'walker', x: 56, y: 19 }, { type: 'gull', x: 79, y: 15 }, { type: 'walker', x: 91, y: 19 }, { type: 'gull', x: 98, y: 14.5 }, { type: 'walker', x: 120, y: 19 }, { type: 'walker', x: 141, y: 19 }],
  records: [
    { x: 104, y: 17.4, cover: 'ka-octa', real: 'Dream Theater · Octavarium' }, { x: 71.5, y: 14.4, cover: 'ka-cold', real: 'Katatonia · The Great Cold Distance' }, { x: 118.5, y: 17.4, cover: 'ka-lost', real: 'Architects · Lost Forever // Lost Together' },
    { x: 127, y: 17.4, cover: 'ka-state', real: 'TesseracT · Altered State' }, { x: 141, y: 11.8, cover: 'ka-parallel', real: 'Fates Warning · Parallels' },
  ],
  hearts: [[24, 18], [42, 18], [58, 18], [73, 18], [83, 18], [109, 18], [131, 18], [149, 18]],
  checkpoints: [[41, 19], [57.5, 19], [69, 19], [83, 19], [109, 19], [124, 19], [151, 19]],
  signs: [
    { x: 8, y: 19, text: 'Δέκατη έκτη στη λίστα. Εδώ το πάνω και το κάτω αλλάζουν στα εφτά όγδοα.' }, { x: 22.5, y: 19, text: 'Πάτα ΑΝΑΠΟΔΑ. Το ταβάνι είναι πάτωμα.' }, { x: 47, y: 19, text: 'Ο τοίχος είναι ψηλός μόνο από εδώ κάτω.' }, { x: 59, y: 19, text: 'Μεγάλη, παγωμένη απόσταση. Γύρνα στη μέση του δρόμου.' },
    { x: 86, y: 19, text: 'Οκτώ βαρίδια, μια οκτάβα. Τέσσερα κάτω, τέσσερα πάνω.' }, { x: 110.4, y: 19, text: 'Χαμένα για πάντα, αν δεν βρεθούν γρήγορα μαζί.' }, { x: 125, y: 19, text: 'Ο κύβος ανοίγει σε άλλη κατάσταση.' }, { x: 133, y: 19, text: 'Δύο παράλληλοι διάδρομοι.' },
    { x: 153, y: 19, text: 'Πέφτει όπως πέφτεις, λίγο μετά. Φέρ᾽ τον απέναντι από έναν κρύσταλλο και γύρνα.' },
  ],
  // Verbatim from "Τα καλύτερα άλμπουμ του 2026".
  posters: [
    { x: 11.5, y: 19, art: 'ka-manifeste', artist: 'Tigran Hamasyan', album: 'Manifeste', quote: 'μας τραβάει μέσα σε έναν παραμυθένιο, αλλόκοτο κόσμο.' }, { x: 17.5, y: 19, art: 'ka-sanctuary', artist: 'Evanescence', album: 'Sanctuary', quote: 'ό,τι πιο μεστό και σίγουρο έχουν βγάλει οι Evanescence εδώ και είκοσι χρόνια' },
    { x: 45, y: 19, art: 'ka-tripping', artist: 'Don Broco', album: 'Nightmare Tripping', quote: 'κάνουν ό,τι τους κατέβει και τους βγαίνει.' }, { x: 54.5, y: 19, art: 'ka-noir', artist: 'Hypno5e', album: 'Trame Noir', quote: 'Τριάντα εννιά λεπτά νυχτερινού σκοταδιού, πιο μαζεμένοι και πιο ανθρώπινοι από ποτέ.' },
    { x: 88, y: 19, art: 'ka-diamond', artist: 'Karmanjakah', album: 'Diamond Morning', quote: 'Thall που ανοίγει παράθυρα αντί να χτίζει τοίχους.' }, { x: 93, y: 19, art: 'ka-stranger', artist: 'Loathe', album: 'A Stranger To You', quote: 'Πειραματικό, ασυμβίβαστο και βαρύ σαν ομίχλη που δεν λέει να σηκωθεί.' },
    { x: 114.5, y: 19, art: 'ka-genotype', artist: 'Textures', album: 'Genotype', quote: 'Δέκα χρόνια στον πάγο και γυρίζουν πατώντας reset.' }, { x: 121.5, y: 19, art: 'ka-tee', artist: 'Mother Of Millions', album: 'T', quote: 'γράφουν για τον πόλεμο με τον πιο όμορφο τρόπο' },
    { x: 137, y: 19, art: 'ka-ceiba', artist: 'Temic', album: 'Ceiba', quote: 'Ο φιλικός Frankenstein του prog metal μεγάλωσε.' }, { x: 145, y: 19, art: 'ka-weekend', artist: 'Phoebe Bridgers', album: 'Lost Weekend', quote: 'κερδίζει και πάλι με τα τραγούδια και το συναισθηματισμό της.' },
  ],
  props: [{ x: 2.6, y: 19, kind: 'ka-drum' }, { x: 14.6, y: 19, kind: 'ka-sevens' }, { x: 69.6, y: 19, kind: 'ka-snowman' }, { x: 74, y: 19, kind: 'ka-snowman' }, { x: 99, y: 19, kind: 'ka-sevens' }, { x: 147.6, y: 19, kind: 'ka-drum' }],
  skies: [], chaos: ['5/4', '7/8', '11/16'], carvings: [], cave: [0, 0], bass: [14, 17.8],
  boss: { x0: 154, x1: 186, floor: 19, name: 'ΤΟ ΤΕΣΣΕΡΑΚΤΙΟ', kind: 'own', acts: ['ΕΝΝΕΑ ΟΓΔΟΑ', 'ΕΝΤΕΚΑ ΟΓΔΟΑ'] },
  // From the profile's own bio.
  ending: ['«Λάτρης των ανορθόδοξων και προκλητικών ακουσμάτων.»', '«Θεωρεί τη μουσική αναπόσπαστο κομμάτι της ανθρώπινης φύσης.»', '«δεν κρύβει την αγάπη του για ατμοσφαιρικές κι ακραίες μορφές μουσικής έκφρασης.»'],
}
