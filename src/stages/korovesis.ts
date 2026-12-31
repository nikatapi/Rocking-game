import type { StageData } from './types'
import type { Mod, Rules } from '../engine/mod'
import type { Spr, StageScene } from '../engine/StageScene'
import type { Pen } from '../engine/art'
import * as audio from '../engine/audio'
import { canvas, poster, sheet, skyOf } from '../engine/art'
import { Fight, INK, T, editor, ground, hash, pool, puffs, skyline, song, throwAt } from '../engine/kit'

const _ = null
const covers: Record<string, (p: Pen) => void> = {
  'kr-t': p => { p.r(1, 1, 16, 16, '#d8d4c8').r(4, 4, 11, 3, '#c8283a').r(8, 4, 3, 11, '#c8283a') },
  'kr-heart': p => { p.r(1, 1, 16, 16, '#1c2a34').disc(6, 7, 3, '#8ab8c8').disc(12, 7, 3, '#8ab8c8').line(4, 9, 9, 14, '#8ab8c8', 3).line(14, 9, 9, 14, '#8ab8c8', 3).r(6, 7, 2, 3, INK).r(11, 7, 2, 3, INK) },
  'kr-ghost': p => { p.r(1, 1, 16, 16, '#2a1420').disc(9, 7, 4, '#d8c8d8').r(5, 7, 9, 8, '#d8c8d8').r(6, 6, 2, 3, INK).r(10, 6, 2, 3, INK) },
  'kr-verses': p => { p.r(1, 1, 16, 16, '#2a5a6a'); for (let i = 0; i < 5; i++) p.r(4, 4 + i * 2.6, 11 - (i % 2) * 4, 1, '#d8f0e8') },
  'kr-riders': p => { p.r(1, 1, 16, 16, '#c8542a').disc(9, 10, 5, '#ffd040').r(1, 12, 16, 5, '#3a1c1c').line(7, 12, 11, 8, '#3a1c1c', 2) },
}

const mod: Mod = {
  badge(s) {
    for (const k in covers) sheet(s, 'cover-' + k, 18, 18, [covers[k]])
    editor(s, 'kr-ed', '#1c7a4a', '#125a34', '#1c1c24', (p, b) => { p.r(12, 14 + b, 16, 3, '#f4f4f0').r(12, 20 + b, 16, 3, '#f4f4f0').disc(33, 32, 5, '#f4f4f0').r(32, 31, 3, 3, INK).r(29, 33, 2, 2, INK) })
    skyOf(s, 'kr-sky', [[14, 18, 42], [44, 38, 82], [150, 72, 92], [240, 150, 90]], p => { for (let i = 0; i < 60; i++) p.r(hash(i, 1801) * 480, hash(i, 1802) * 110, 1, 1, '#d8d8ff'); for (const x of [70, 410]) { p.g.globalAlpha = .1; for (let i = 0; i < 5; i++) p.line(x, 40, x + (x < 240 ? 60 + i * 44 : -60 - i * 44), 230, '#fff8d0', 16); p.g.globalAlpha = 1 } })
    // The far stand, full of people, with floodlights above it.
    canvas(s, 'kr-far', 512, 256, p => { p.r(0, 150, 512, 106, '#2a2a4a').r(0, 146, 512, 5, '#4a4a74'); for (let i = 0; i < 700; i++) { const x = hash(i, 1803) * 510, y = 156 + Math.floor(hash(i, 1804) * 12) * 7; p.r(x, y, 3, 4, ['#5a5a86', '#7a5a7a', '#4a6a7a', '#c8b89a'][i % 4]) } for (const x of [60, 230, 400]) { p.r(x, 70, 4, 80, '#4a4a74').r(x - 16, 56, 36, 18, '#4a4a74'); for (let i = 0; i < 8; i++) p.disc(x - 11 + (i % 4) * 9, 61 + Math.floor(i / 4) * 8, 3, '#fff8d0') } })
  },
  art(s) {
    skyline(s, 'kr-mid', '#1c3a34', '#2a5a48', () => 14, (p, y) => { for (let i = 0; i < 8; i++) { const x = i * 64; p.r(x + 2, y(x) - 12, 58, 14, ['#c8283a', '#e8dcc0', '#2a4a8a', '#ffb03a'][i % 4]); for (let j = 0; j < 5; j++) p.r(x + 8 + j * 10, y(x) - 7, 6, 4, i % 2 ? '#2a2a34' : '#fff') } })
    pool(s, 'kr-sea', [28, 60, 58], [12, 30, 36], '#c8e0b0', 1811); puffs(s, 'kr-clouds', '#5a4a7a', '#8a6a8a', 1815)
    const ball = (p: Pen, x: number, y: number, k: number) => p.disc(x, y, 6, '#f4f4f0').r(x - 1 + k * 2, y - 1, 3, 3, INK).r(x - 5 + k, y - 3, 2, 3, INK).r(x + 2 - k, y + 3, 3, 2, INK).r(x + 1, y - 5 + k, 3, 1, INK)
    sheet(s, 'kr-pick', 18, 18, [p => ball(p, 9, 9, 0)]); sheet(s, 'kr-ball', 14, 14, [0, 1].map(k => (p: Pen) => ball(p, 7, 7, k)))
    // A whistle on legs, a corner flag with wings, a monitor that wants to check again.
    sheet(s, 'kr-whistle', 28, 24, [0, 1].map(k => (p: Pen) => p.disc(11, 10, 8, '#ffd040').r(11, 2, 15, 8, '#ffd040').r(17, 3, 5, 3, INK).disc(10, 10, 4, '#c8942a').r(7, 6, 3, 3, INK).r(13, 6, 3, 3, INK).r(7 - k, 18, 3, 6, INK).r(14 + k, 18, 3, 6, INK)))
    sheet(s, 'kr-flag', 30, 26, [0, 1].map(k => (p: Pen) => p.r(14, 2, 2, 23, '#e8e8e0').r(16, 3, 12, 9, '#e83a3a').line(13, 14, 1, k ? 6 : 21, '#ffb03a', 4).line(17, 16, 28, k ? 9 : 23, '#ffb03a', 4).r(19, 6, 2, 3, INK).r(24, 6, 2, 3, INK)))
    sheet(s, 'kr-var', 32, 28, [0, 1].map(k => (p: Pen) => p.r(1, 1, 30, 21, '#3a3a4a').r(4, 4, 24, 15, k ? '#e83a3a' : '#5ac88a').r(8, 8, 5, 5, INK).r(19, 8, 5, 5, INK).r(11, 15, 10, 1, INK).r(12, 22, 8, 5, '#3a3a4a')))
    sheet(s, 'kr-net', 40, 40, ['#f4f4f0', '#8aff9a'].map(c => (p: Pen) => { for (let i = 0; i < 6; i++) p.line(5 + i * 6, 5, 5 + i * 6, 36, '#8a9a9a').line(5, 5 + i * 6, 36, 5 + i * 6, '#8a9a9a'); p.r(2, 2, 36, 4, c).r(2, 2, 4, 36, c).r(34, 2, 4, 36, c) }))
    sheet(s, 'kr-tank', 100, 84, [p => p.r(26, 50, 70, 20, '#5a6a4a').r(36, 24, 46, 28, '#6a7a54').r(2, 32, 36, 9, '#4a5a3a').r(1, 30, 6, 13, '#3a4a2c').r(22, 66, 76, 16, '#3a3a34').r(36, 24, 46, 3, '#8a9a6a'), p => { p.r(26, 50, 70, 20, '#5a6a4a').r(36, 24, 46, 28, '#6a7a54').r(2, 32, 36, 9, '#4a5a3a').r(22, 66, 76, 16, '#3a3a34'); for (let i = 0; i < 26; i++) p.disc(4 + hash(i, 1821) * 88, 22 + hash(i, 1822) * 44, 3.4, ['#e83a5a', '#ffd040', '#fff', '#c87ae8'][i % 4]) }])
    for (let i = 0; i < 1; i++) sheet(s, 'kr-shell', 16, 10, [p => p.r(1, 2, 9, 6, '#c89a3a').disc(11, 5, 3, '#c89a3a'), p => p.r(1, 2, 9, 6, '#ffd87a').disc(11, 5, 3, '#ffd87a')])
    sheet(s, 'kr-beat', 72, 66, [0, 1].map(k => (p: Pen) => { const r = 16 + k * 2; p.disc(22, 22, r, '#5a98a8').disc(50, 22, r, '#5a98a8'); for (let i = 0; i < 32; i++) p.r(8 + i * .85 - k, 28 + i, 56 - i * 1.7 + k * 2, 1, '#5a98a8'); p.disc(18, 17, 6, '#b8e0e8').r(22, 24, 8, 10, INK).r(42, 24, 8, 10, INK).disc(36, 42, 5, INK) }))
    sheet(s, 'kr-step', 48, 14, [p => { p.r(0, 0, 48, 8, '#d8c8e8').r(0, 0, 48, 2, '#fff'); for (let i = 0; i < 8; i++) p.r(1 + i * 6, 8, 4, 2 + i % 3 * 2, '#d8c8e8') }])
    sheet(s, 'kr-plank', 192, 10, [p => { p.r(0, 0, 192, 10, '#2a8a4a').r(0, 0, 192, 3, '#8ae08a'); for (let i = 0; i < 12; i++) p.r(i * 16, 3, 8, 7, '#38a058') }])
    sheet(s, 'kr-sun', 72, 72, [p => p.disc(36, 36, 35, '#ff9a3a').disc(36, 36, 27, '#ffc84a').disc(36, 34, 17, '#ffe88a').r(14, 1, 44, 3, '#fff0b0')])
    sheet(s, 'kr-goal', 70, 100, [p => { for (let i = 0; i < 10; i++) p.line(8 + i * 6, 6, 8 + i * 6, 100, '#8a9a9a').line(6, 8 + i * 10, 68, 8 + i * 10, '#8a9a9a'); p.r(2, 2, 66, 5, '#f4f4f0').r(2, 2, 5, 98, '#f4f4f0').r(64, 2, 4, 98, '#c8c8c4') }])
    // Goalkeeper: on guard, stretched, crouching, beaten.
    const keep = (p: Pen, y: number, hx: number, hy: number, down: boolean) => { p.r(22, y + 46, 11, 88 - y - 46 > 0 ? 88 - y - 46 : 4, '#1c1c24').r(40, y + 46, 11, 88 - y - 46 > 0 ? 88 - y - 46 : 4, '#1c1c24').r(17, y + 18, 38, 32, '#e8c82a').r(17, y + 18, 38, 4, '#fff0a0').disc(36, y + 10, 10, '#d8a07a').r(27, y, 19, 6, '#3a2a24').r(29, y + 9, 4, 4, INK).r(38, y + 9, 4, 4, INK).r(31, y + 16, 9, down ? 3 : 1, INK).line(20, y + 24, hx, hy, '#e8c82a', 8).line(52, y + 24, 72 - hx, hy, '#e8c82a', 8).disc(hx, hy, 7, '#e83a3a').disc(72 - hx, hy, 7, '#e83a3a') }
    sheet(s, 'kr-keeper', 72, 92, [p => keep(p, 4, 8, 40, false), p => keep(p, 14, 10, 8, false), p => keep(p, 30, 8, 78, false), p => { keep(p, 22, 22, 44, true); p.r(24, 40, 24, 3, '#8ac8ff') }])
    const props: Record<string, [number, number, (p: Pen) => void]> = {
      bench: [70, 44, p => p.r(2, 4, 66, 4, '#8ac8d8').r(2, 4, 4, 40, '#4a5a6a').r(64, 4, 4, 40, '#4a5a6a').r(8, 28, 54, 5, '#c8283a').r(8, 18, 54, 5, '#c8283a').r(12, 33, 3, 11, '#4a5a6a').r(55, 33, 3, 11, '#4a5a6a')],
      board: [84, 66, p => { p.r(4, 2, 76, 34, '#1c1c24').r(8, 6, 68, 26, '#2a2a34'); for (const [x, c] of [[14, '#ffb03a'], [50, '#ffb03a']] as const) p.r(x, 10, 18, 3, c).r(x, 10, 3, 18, c).r(x + 15, 10, 3, 18, c).r(x, 25, 18, 3, c); p.r(39, 14, 4, 4, '#ffb03a').r(39, 21, 4, 4, '#ffb03a').r(14, 36, 4, 30, '#4a4a5a').r(66, 36, 4, 30, '#4a4a5a') }],
      cup: [34, 54, p => p.r(6, 4, 22, 18, '#ffd040').disc(17, 22, 11, '#ffd040').line(6, 8, 2, 14, '#c8942a', 2).line(28, 8, 32, 14, '#c8942a', 2).r(15, 32, 4, 8, '#c8942a').r(6, 40, 22, 14, '#5a3a24').r(9, 7, 3, 12, '#fff0a0')],
    }
    for (const k in props) sheet(s, 'prop-kr-' + k, props[k][0], props[k][1], [props[k][2]])
    const ps: Record<string, (p: Pen) => void> = {
      shadow: p => { p.r(0, 0, 20, 20, '#c8c0b8').r(4, 4, 5, 13, '#8a8280').r(8, 6, 5, 11, '#4a4448').r(12, 8, 4, 9, INK) },
      ceiba: p => { p.r(0, 0, 20, 20, '#1c3a4a').r(9, 9, 3, 10, '#c8a06a').disc(10, 7, 6, '#5ac88a').disc(6, 8, 3, '#8ae0a0') },
      peace: p => { p.r(0, 0, 20, 20, '#ffb03a').line(4, 15, 16, 4, '#e83a5a', 4).disc(6, 6, 3, '#3a7ae8').disc(14, 14, 3, '#5ac88a') },
      marrow: p => { p.r(0, 0, 20, 20, '#2a1c3a').line(5, 15, 15, 5, '#f0e8d0', 4).disc(4, 14, 2, '#f0e8d0').disc(16, 6, 2, '#f0e8d0') },
      noir: p => { p.r(0, 0, 20, 20, '#0c0c14').disc(10, 10, 6, '#2a2a3a').disc(12, 9, 5, '#0c0c14').r(3, 16, 14, 1, '#5a5a7a') },
      alter: p => { p.r(0, 0, 20, 20, '#6a7a8a').line(1, 15, 10, 7, '#e8e4d8', 2).line(10, 7, 19, 15, '#e8e4d8', 2).r(0, 14, 20, 2, '#2a2a34').r(5, 11, 1, 4, '#2a2a34').r(14, 11, 1, 4, '#2a2a34') },
      unverkalt: p => { p.r(0, 0, 20, 20, '#c8d0d8'); for (let i = 0; i < 6; i++) p.line(3 + i * 3, 20, 4 + i * 3 - (i % 2) * 2, 5 + (i % 3) * 3, '#2a343e') },
      ember: p => { p.r(0, 0, 20, 20, '#1c1414').disc(10, 13, 4, '#e8541c').disc(10, 13, 2, '#ffd040').r(6, 5, 1, 1, '#ff9a3a').r(12, 3, 1, 1, '#ff9a3a').r(15, 7, 1, 1, '#ff9a3a') },
      liminal: p => { p.r(0, 0, 20, 10, '#3a4a7a').r(0, 10, 20, 10, '#1a1c34').r(0, 9, 20, 2, '#f0b88a') },
      spire: p => { p.r(0, 0, 20, 20, '#2a2a4a').line(10, 2, 7, 19, '#ffd040', 2).line(10, 2, 13, 19, '#ffd040', 2).r(7, 14, 7, 5, '#c8942a') },
    }
    for (const k in ps) poster(s, 'kr-' + k, ps[k])
  },
  terrain(p, d, ox, CW) {
    ground(p, d, ox, CW, {
      block(p, x, y, bx, dy, k) { const v = hash(bx / 8 + k, dy / 8) * 14, f = Math.max(.35, 1 - dy / 170); p.r(x, y, 8, 8, `rgb(${Math.round((92 + v) * f)},${Math.round((66 + v) * f)},${Math.round((58 + v) * f)})`); if (hash(bx + 3, dy) > .82) p.r(x + 2, y + 3, 3, 2, `rgb(${130 * f},${104 * f},${92 * f})`) },
      cap(p, x, y, bx) { const c = Math.floor(bx / 32) % 2; p.r(x, y, 8, 7, c ? '#2a8a4a' : '#38a058').r(x, y, 8, 2, c ? '#5ac06a' : '#74d880'); if (bx % 160 === 0) p.r(x + 2, y, 3, 5, '#f4f4f0') },
      slab(p, x, y, w) { p.r(x, y, w, 7, '#4a5a6a').r(x, y, w, 2, '#c8d8e0') },
    })
  },
  songs: {
    match: song({ bar: 8, lv: [.02, 0], kick: 'X.xX.xX.', snare: '..X...X.', hat: 'x.x.x.x.', loud: true, low: [[38, 38, 45, 38, 46, 38, 45, 41], [38, 38, 45, 38, 48, 46, 45, 41], [34, 34, 41, 34, 43, 34, 41, 38], [36, 36, 43, 36, 45, 43, 40, 37]], lead: [[74, _, 77, _, 81, _, 82, 81], [77, _, 74, _, 72, 74, 77, _], [74, _, 77, _, 82, _, 84, 82], [81, _, 79, 76, _, 73, 76, 79]], vol: .1 }),
    half1: song({ bar: 8, kick: 'XxXxXxXx', snare: '..X...X.', hat: 'x.x.x.x.', loud: true, low: [[38, 38, 38, 38, 41, 41, 39, 39], [38, 38, 38, 38, 46, 45, 44, 41]], lead: [[74, 77, 81, 77, 82, 81, 77, 74]], vol: .1 }),
    half2: song({ bar: 7, kick: 'XxXXxXx', snare: '..X..X.', hat: 'xxxxxxx', loud: true, low: [[38, 38, 41, 38, 38, 44, 43], [38, 38, 46, 45, 41, 40, 39]], lead: [[86, 81, 77, 84, 82, 77, 74], [86, 89, 81, 88, 84, 80, 77]], vol: .1 }),
    half3: song({ bar: 8, kick: 'XXXXXXXX', snare: '.X.X.X.X', hat: 'XxXxXxXx', loud: true, low: [[38, 38, 38, 38, 46, 46, 45, 45], [43, 43, 43, 43, 41, 41, 37, 37]], lead: [[89, 86, 81, 86, 91, 89, 86, 82], [93, 89, 86, 89, 88, 85, 81, 85]], vol: .1 }),
  },
  rules: s => new Ball(s),
  help(s, seen) { audio.sfx.slam(); s.cameras.main.shake(200, .006); for (const e of seen.slice(0, 4)) { s.burst(e.s.x, e.s.y, 0xf4f4f0, 16); s.remove(e) } s.pop(s.p.x, s.p.y - 30, 'ΓΚΟΟΟΛ!', '#ffe28a') },
}

const TANK = 52, HEART = 66, STEPS = [[77, 15.4], [81, 13.6], [85, 14.4], [89, 13], [92.6, 15]] as const, SEAT = 106
interface Net { s: Phaser.GameObjects.Sprite; x: number; y: number; r: number; done: boolean; go: () => void }
class Ball implements Rules {
  b: Spr; out = 0; nets: Net[] = []; plank: Spr; tank: Spr; safe = false; shell = 1.4; heart: Phaser.GameObjects.Sprite; beaten = false; steps: { s: Spr; k: number }[]; wait = 0; years = 13; clock: Phaser.GameObjects.Text; sun: Spr; rise = -1; f?: Fight; goals = 0; goal: Phaser.GameObjects.Image; mark: Phaser.GameObjects.Text
  constructor(public s: StageScene) {
    const solid = (k: Spr) => { s.platform(k); s.physics.add.collider(s.p, k); return k }
    this.b = s.physics.add.sprite(-99, -99, 'kr-ball').setDepth(4).setVisible(false).setBounce(.72, .62) as Spr; this.b.body.setCircle(6, 1, 1).enable = false; s.physics.add.collider(this.b, s.solids)
    this.plank = solid(s.physics.add.sprite(32 * T, 17 * T + 5, 'kr-plank').setDepth(2).setAlpha(.15) as Spr); this.plank.body.enable = false
    this.tank = s.physics.add.sprite(TANK * T, 17 * T - 42, 'kr-tank').setDepth(1.6) as Spr; this.tank.body.setAllowGravity(false).setImmovable(true).setSize(62, 84).setOffset(30, 0); s.physics.add.collider(s.p, this.tank, undefined, () => !this.safe)
    this.heart = s.add.sprite(HEART * T, 11 * T, 'kr-beat').setDepth(1.4)
    this.steps = STEPS.map(([x, y], i) => { const k = solid(s.physics.add.sprite(x * T, y * T + 7, 'kr-step').setDepth(2) as Spr); k.body.setSize(48, 9); return { s: k, k: i } })
    this.sun = solid(s.physics.add.sprite(-300, -300, 'kr-sun').setDepth(1.2) as Spr); this.sun.body.setSize(46, 14).setOffset(13, 2).enable = false
    this.clock = s.add.text(SEAT * T, 11.6 * T, '13', { fontFamily: "'Press Start 2P', monospace", fontSize: '16px', color: '#ffb03a' }).setOrigin(.5).setDepth(3); this.goal = s.add.image(180 * T, 17 * T - 50, 'kr-goal').setDepth(1); this.mark = s.add.text(165 * T, 8.4 * T, '', { fontFamily: "'Press Start 2P', monospace", fontSize: '12px', color: '#ffb03a' }).setOrigin(.5).setDepth(3)
    const net = (x: number, y: number, r: number, go: () => void, seen = true) => this.nets.push({ s: s.add.sprite(x * T, y * T, 'kr-net').setDepth(1.5).setVisible(seen), x: x * T, y: y * T, r, done: false, go })
    net(32, 13.4, 22, () => { this.plank.setAlpha(1).body.enable = true; s.pop(32 * T, 11 * T, 'ΓΚΟΛ!', '#ffe28a') })
    net(TANK - 2.9, 14.1, 17, () => { this.safe = true; this.tank.setFrame(1); s.burst(this.tank.x, this.tank.y, 0xe83a5a, 40); audio.sfx.record(); s.pop(TANK * T, 10.6 * T, 'ΤΕΛΟΣ ΤΟΥ ΠΟΛΕΜΟΥ', '#ffd0e0') }, false)
    net(HEART, 12.4, 22, () => { this.beaten = true; this.heart.setAlpha(.35); const k = s.pickups.find(k => k.kind === 'record' && k.i === 1); if (k) k.y = 15.4 * T; audio.sfx.heart(); s.pop(HEART * T, 9 * T, 'ΣΤΗΝ ΚΑΡΔΙΑ', '#b8e0e8') }, false)
    net(126, 14.2, 24, () => { this.rise = 0; audio.sfx.light(true); s.pop(126 * T, 11.6 * T, 'Ο ΗΛΙΟΣ ΚΑΤΕΒΑΙΝΕΙ', '#ffd040') })
  }
  sound() { audio.sfx.drum(0) }
  use() {
    const { s } = this, p = s.p; if (this.out > 0 && this.out < 1.8) { this.home(); s.bassCd = .15; return }
    s.bassCd = .3; this.out = 2.4; this.b.setVisible(true); this.b.body.enable = true; this.b.body.reset(p.x + s.face * 8, p.y + 2); this.b.setVelocity(s.face * 260 + p.body.velocity.x * .15, -300); this.sound()
  }
  home() { this.out = 0; this.b.setVisible(false).body.enable = false; this.b.setPosition(-99, -99) }
  placed() { this.home() }
  locked(i: number) { return i === 0 ? !this.safe : i === 1 ? !this.beaten : i === 3 ? this.years > 0 : false }
  update(dt: number) {
    const { s } = this, p = s.p, b = this.b
    if (this.out > 0) { this.out -= dt; b.setFrame(Math.floor(s.clock * 12) % 2); b.setAngle(b.angle + b.body.velocity.x * dt * 4); for (const n of this.nets) if (!n.done && Math.abs(b.x - n.x) < n.r && Math.abs(b.y - n.y) < n.r) { n.done = true; n.s.setFrame(1); audio.sfx.ok(); this.home(); n.go(); break }
      for (const e of s.foes.slice()) if (this.out > 0 && Math.hypot(e.s.x - b.x, e.s.y - b.y) < 20) { s.burst(e.s.x, e.s.y, 0xf4f4f0, 14); s.remove(e); audio.sfx.hit(); b.setVelocityX(-b.body.velocity.x * .6) } if (this.out <= 0) this.home() }
    if (!this.safe && Math.abs(p.x - this.tank.x) < 230) { this.shell -= dt; if (this.shell < .35) this.tank.setX(TANK * T + Math.sin(s.clock * 70)); if (this.shell <= 0) { this.shell = 2.5; this.tank.setX(TANK * T); throwAt(s, 'kr-shell', 'tone', (TANK - 3) * T, 14.3 * T, -135, 26, 12, 8, 2.4); audio.sfx.boom() } }
    this.heart.setFrame(!this.beaten && s.clock % 1 < .25 ? 1 : 0)
    for (const { s: k, k: i } of this.steps) { const t = (s.clock + i * 1.5) % 3, on = t < 2.1; k.setAlpha(on ? t > 1.6 ? .45 + .4 * Math.sign(Math.sin(s.clock * 30)) : 1 : .16); k.body.enable = on }
    if (this.years > 0) { if (Math.abs(p.x - SEAT * T) < 40 && !s.busy) { this.wait += dt; if (this.wait > .42) { this.wait = 0; this.years--; this.clock.setText(String(this.years)); audio.sfx.check(); if (this.years === 0) { this.clock.setText('✓').setColor('#8aff9a'); audio.sfx.record(); s.pop(SEAT * T, 10 * T, 'ΑΞΙΖΕ Η ΑΝΑΜΟΝΗ', '#ffd87a') } } } }
    // The sun is a platform while it sets.
    if (this.rise >= 0) { this.rise += dt; const u = this.rise, k = this.sun, x = (121.6 + Math.min(14.5, Math.max(0, u - 1.2) * 2.7)) * T, y = (u < 1.2 ? 26 - u / 1.2 * 9.6 : 16.4 + Math.max(0, u - 1.2) * .16 + Math.max(0, u - 8) * 5) * T + 34, dx = x - k.x, dy = y - k.y, on = (p.body.touching.down || p.body.blocked.down) && Math.abs(p.body.bottom - k.body.top) < 6 && Math.abs(p.x - k.x) < 34; k.body.enable = true; k.body.reset(x, y); if (on && Math.abs(dx) < 20) { p.x += dx; p.y += dy } if (u > 10) { this.rise = -1; k.body.enable = false; k.setPosition(-300, -300); const n = this.nets[3]; n.done = false; n.s.setFrame(0) } }
  }
  song() { return this.s.bossState === 'fight' ? 'half' + ((this.s.boss?.phase ?? 0) + 1) : 'match' }
  startBoss() { this.f = new Fight(this.s, 'kr-keeper', 60, 44, 84, 174 * T); this.f.spr.body.setOffset(14, 6); this.mark.setText('0 - 0') }
  resetBoss() { const f = this.f!; f.again(); f.spr.body.reset(174 * T, f.floor - 42); f.t = 0; this.goals = 0; this.mark.setText('0 - 0') }
  bossStep(step: number, bar: number) {
    const f = this.f!, { s } = this, b = f.b; if (s.busy || f.wait > 0 || f.state === 'beat') return
    if (step === 0 && bar % (b.phase > 1 ? 1 : 2) === 0) { throwAt(s, 'kr-ball', 'wave', b.s.x - 30, f.floor - 7, -(120 + b.phase * 16), 0, 10, 10, 3.4); audio.sfx.throw() }
  }
  updateBoss(dt: number) {
    const f = this.f!, { s } = this, b = f.b, k = b.s, F = f.floor, ball = this.b; let y = F - 42
    // On guard, then up for the high ones or down for the low ones: shoot where he is not.
    if (f.state === 'idle' && f.wait <= 0 && f.t > 1.3 - b.phase * .2) { f.state = this.goals % 2 === 0 ? (Math.random() < .7 ? 'up' : 'low') : Math.random() < .5 ? 'up' : 'low'; f.t = 0; audio.sfx.jump() }
    if (f.state === 'up') { y = F - 42 - Math.sin(Math.min(1, f.t / 1.25) * Math.PI) ** .5 * 86; if (f.t > 1.25) { f.state = 'idle'; f.t = 0 } }
    if (f.state === 'low' && f.t > 1.15) { f.state = 'idle'; f.t = 0 } if (f.state === 'beat' && f.t > 1.1) { f.state = 'idle'; f.t = 0; f.wait = .4 }
    k.setFrame({ idle: 0, up: 1, low: 2, beat: 3 }[f.state] ?? 0).setY(y).setVelocityX(0); k.setX(174 * T + (f.state === 'idle' ? Math.sin(s.clock * 5) * 5 : 0)); const top = f.state === 'low' || f.state === 'beat' ? y - 14 : y - 42
    if (this.out > 0 && f.state !== 'beat') {
      if (Math.abs(ball.x - k.x) < 24 && ball.y > top - 4 && ball.y < y + 46) { this.home(); audio.sfx.clink(); s.pop(k.x, top - 12, 'ΑΠΟΚΡΟΥΣΗ', '#ffe28a'); throwAt(s, 'kr-ball', 'tone', k.x - 26, y - 6, -150, 30, 10, 10, 2.6) }
      else if (ball.x > 176.6 * T && ball.y > F - 98) { this.goals++; this.home(); f.state = 'beat'; f.t = 0; f.hit(10); audio.sfx.ok(); s.cameras.main.shake(160, .005); s.burst(179 * T, F - 40, 0xffe28a, 30); s.pop(172 * T, F - 120, 'ΓΚΟΟΟΛ!', '#ffe28a'); this.mark.setText(`${this.goals} - 0`) }
    }
    f.tick(dt, false, f.state === 'up', 0)
  }
}

export const korovesis: StageData = {
  id: 'korovesis', editor: 'Άλκης Κοροβέσης', title: 'ΓΚΟΛ ΑΠΟ ΤΑ ΑΠΟΔΥΤΗΡΙΑ', mod, five: 'Οι 5 πρώτοι της λίστας του για το 2026',
  width: 184, height: 28, sea: 25, start: [5, 15],
  skin: { walker: 'kr-whistle', gull: 'kr-flag', quant: 'kr-var', heavy: 'kr-var', npc: 'kr-ed', power: 'kr-pick', terrain: 'own', sky: 'kr-sky', far: 'kr-far', mid: 'kr-mid', sea: 'kr-sea', clouds: 'kr-clouds', cloudTint: 0xffffff, rain: false },
  power: { kind: 'own', button: 'ΣΟΥΤ', found: 'Η ΜΠΑΛΑ!' }, assist: 'ΓΚΟΛ',
  solids: [[0, 17, 26, 11], [38, 17, 36, 11], [95, 17, 24, 11], [138, 17, 46, 11]],
  slabs: [], breaks: [], rivers: [], dice: [],
  enemies: [{ type: 'walker', x: 19, y: 17 }, { type: 'walker', x: 42, y: 17 }, { type: 'quant', x: 60, y: 8 }, { type: 'walker', x: 71, y: 17 }, { type: 'gull', x: 83, y: 6 }, { type: 'walker', x: 99, y: 17 }, { type: 'quant', x: 113, y: 8 }, { type: 'gull', x: 130, y: 6 }, { type: 'walker', x: 143, y: 17 }],
  records: [
    { x: 52, y: 15.4, cover: 'kr-t', real: 'Mother Of Millions · T' }, { x: 66, y: 9, cover: 'kr-heart', real: 'Panopticon · Det Hjemsøkte Hjertet' }, { x: 85, y: 11, cover: 'kr-ghost', real: 'At The Gates · The Ghost Of A Future Dead' },
    { x: 106, y: 15.4, cover: 'kr-verses', real: 'Karnivool · In Verses' }, { x: 129.4, y: 13, cover: 'kr-riders', real: 'Wayfarer · Riders Of The Setting Sun' },
  ],
  hearts: [[23, 16], [40, 16], [57.5, 16], [72.6, 16], [97, 16], [116, 16], [140, 16], [146, 16]],
  checkpoints: [[39.4, 17], [58.6, 17], [73, 17], [96.4, 17], [117.4, 17], [139.2, 17], [147, 17]],
  signs: [
    { x: 7.5, y: 17, text: 'Εικοστή στη λίστα. Σήμερα παίζουμε εντός.' }, { x: 21.6, y: 17, text: 'ΣΟΥΤ στο δίχτυ. Ξαναπάτα το για να γυρίσει η μπάλα.' }, { x: 44, y: 17, text: 'Η κάννη χωράει μία μπάλα.' }, { x: 61.6, y: 17, text: 'Σημάδεψε την καρδιά.' },
    { x: 74 - 2.6, y: 17, text: 'Σκαλοπάτια φαντάσματα: πάτα όσο φαίνονται.' }, { x: 101.6, y: 17, text: 'Δεκατρία χρόνια αναμονή. Κάτσε στον πάγκο.' }, { x: 115, y: 17, text: 'Σκόραρε και ο ήλιος θα δύσει για σένα.' }, { x: 148.4, y: 17, text: 'Πάνω πέφτει; Σούταρε χαμηλά. Κάτω; Πήδα και σούταρε.' },
  ],
  // Verbatim from "Τα καλύτερα άλμπουμ του 2026".
  posters: [
    { x: 11, y: 17, art: 'kr-shadow', artist: 'Cult Of Luna', album: 'In The Shadow Of Your Shadow', quote: 'ατμοσφαιρική, σκοτεινή και ασφυκτική - για κάποιους, ιδανική.' }, { x: 16.6, y: 17, art: 'kr-ceiba', artist: 'Temic', album: 'Ceiba', quote: 'πιο φρέσκο και από ντεμπούτο νεοσύστατου σχήματος.' },
    { x: 46.4 - .2, y: 17, art: 'kr-peace', artist: 'Father Of Peace', album: 'The Year Of Madness & The Mystery Century', quote: 'ίσως τον πιο διασκεδαστικό δίσκο για το 2026.' }, { x: 63.6 + .2, y: 17, art: 'kr-marrow', artist: 'Mastodon', album: 'Marrow Deep', quote: 'Βαρύ φορτίο κουβαλούν οι Mastodon' },
    { x: 69.2, y: 17, art: 'kr-noir', artist: 'Port Noir', album: 'The Dark We Keep', quote: 'λίγες ακροάσεις μετά, οι αμφιβολίες για έναν ακόμα εξαιρετικό δίσκο διαλύθηκαν.' }, { x: 98.8, y: 17, art: 'kr-alter', artist: 'Alter Bridge', album: 'Alter Bridge', quote: 'το ομώνυμο μπήκε άκοπα στη δικιά μου.' },
    { x: 110, y: 17, art: 'kr-unverkalt', artist: 'Unverkalt', album: 'Héréditaire', quote: 'Ατμοσφαιρικό post-black metal με ζοφερές διαθέσεις' }, { x: 112.8, y: 17, art: 'kr-ember', artist: 'Gorod', album: 'The Ember Gone', quote: 'φαίνεται να ζουν μια δεύτερη νιότη' },
    { x: 142, y: 17, art: 'kr-liminal', artist: 'Liminal Sky', album: "All Tomorrow's Darkness", quote: 'Οι συμμετοχές των McNerney και Rygg είναι γκολ από τα αποδυτήρια' }, { x: 145, y: 17, art: 'kr-spire', artist: 'Gold Spire', album: 'Steps Into Shadow', quote: 'μαγεύουν με το avant-garde death/doom τους' },
  ],
  props: [{ x: 3, y: 17, kind: 'kr-board' }, { x: 14.6, y: 17, kind: 'kr-cup' }, { x: 106, y: 17, kind: 'kr-bench' }, { x: 151, y: 17, kind: 'kr-board' }],
  skies: [], chaos: ['ΟΦΣΑΪΝΤ', 'ΠΕΝΑΛΤΙ', 'ΚΑΘΥΣΤΕΡΗΣΕΙΣ'], carvings: [], cave: [0, 0], bass: [13, 15.8],
  boss: { x0: 151, x1: 183, floor: 17, name: 'Ο ΤΕΡΜΑΤΟΦΥΛΑΚΑΣ', kind: 'own', acts: ['ΔΕΥΤΕΡΟ ΗΜΙΧΡΟΝΟ', 'ΚΑΘΥΣΤΕΡΗΣΕΙΣ'] },
  // No bio on the profile: lines from the year's list.
  ending: ['«Το hype από τα 13 χρόνια απουσίας καλύφθηκε και με το παραπάνω»', '«είναι γκολ από τα αποδυτήρια»', '«καθαρίζουν το ματς από το ημίχρονο.»'],
}
