import type { StageData } from './types'
import type { Mod, Rules } from '../engine/mod'
import type { StageScene } from '../engine/StageScene'
import type { Pen } from '../engine/art'
import * as audio from '../engine/audio'
import { poster, sheet, skyOf } from '../engine/art'
import { Fight, INK, T, editor, ground, hash, hills, mix, pool, puffs, skyline, song, throwAt } from '../engine/kit'

const _ = null
const covers: Record<string, (p: Pen) => void> = {
  'za-mono': p => { p.r(1, 1, 16, 16, '#4a4a50').r(6, 2, 6, 14, '#0c0c10').r(6, 2, 1, 14, '#7a7a84') },
  'za-six': p => { p.r(1, 1, 16, 16, '#d8c8a0'); for (const x of [3, 7, 11]) p.r(x, 5, 1, 8, '#7a1c1c').r(x + 1, 5, 2, 1, '#7a1c1c').r(x + 1, 9, 2, 1, '#7a1c1c').r(x + 1, 12, 2, 1, '#7a1c1c').r(x + 2, 9, 1, 4, '#7a1c1c') },
  'za-wagons': p => { p.r(1, 1, 16, 16, '#c8a05a').disc(9, 9, 6, '#5a3a20').disc(9, 9, 4, '#c8a05a').disc(9, 9, 1, '#ff8a3a').r(8, 1, 3, 3, '#f0e8d0').r(8, 14, 3, 3, '#f0e8d0') },
  'za-36': p => { p.r(1, 1, 16, 16, '#1a1408'); for (let i = 0; i < 36; i++) p.r(3 + (i % 6) * 2, 3 + Math.floor(i / 6) * 2, 1, 1, i === 22 ? '#ff4a2a' : '#ffd040') },
  'za-estr': p => { p.r(1, 1, 16, 16, '#5a7a8a').r(3, 7, 3, 9, '#1a2a34').disc(4, 6, 1, '#1a2a34').r(13, 7, 3, 9, '#1a2a34').disc(14, 6, 1, '#1a2a34').r(9, 2, 1, 14, '#c8dce4') },
}
const flame = (p: Pen, x: number, y: number, k: number) => { for (const [r, c] of [[6, '#d83a1a'], [4, '#ff8a2a'], [2, '#ffe28a']] as const) { p.disc(x, y - r + 3, r, c); p.r(x - 1 + (k ? 1 : -1), y - r * 2 - 1, 3, r + 2, c) } }

const mod: Mod = {
  badge(s) {
    for (const k in covers) sheet(s, 'cover-' + k, 18, 18, [covers[k]])
    editor(s, 'za-ed', '#1c1c22', '#0c0c10', '#2a2a30', (p, b) => { p.r(11, 20 + b, 18, 1, '#8a8a94').line(31, 4 + b, 31, 39, '#6a4a2a', 2).r(32, 4 + b, 7, 10, '#0c0c10').r(33, 13 + b, 5, 2, '#0c0c10').r(32, 4 + b, 7, 1, '#5a5a64').disc(15, 26 + b, 3, '#c23a2a').r(28, 20 + b, 4, 4, '#1c1c22') })
    skyOf(s, 'za-sky', [[8, 10, 20], [18, 28, 40], [46, 52, 58], [122, 62, 40]], p => { for (let i = 0; i < 90; i++) p.r(hash(i, 901) * 480, hash(i, 902) * 130, 1, 1, i % 5 ? '#7a8a9a' : '#f0f4ff'); p.disc(390, 50, 13, '#d8d8c8').disc(386, 47, 3, '#b8b8a8').disc(394, 55, 2, '#b8b8a8') })
    skyline(s, 'za-far', '#1a2228', '#34424a', x => hills(96, 26, 2)(x) + Math.abs(Math.sin(x / 512 * Math.PI * 12)) * 16, (p, y) => { for (const x of [120, 330]) { const b = y(x); p.r(x - 8, b - 46, 16, 56, '#10161a').r(x - 12, b - 58, 4, 60, '#10161a').r(x + 8, b - 58, 4, 60, '#10161a').r(x - 14, b - 12, 28, 6, '#10161a').r(x - 1, b - 34, 3, 5, '#d85a2a') } })
  },
  art(s) {
    skyline(s, 'za-mid', '#0e1614', '#24342c', hills(50, 14, 4), (p, y) => { for (let i = 0; i < 26; i++) { const x = 8 + i * 19.4, b = y(x) + 4, h = 22 + hash(i, 911) * 24; for (let k = 0; k < h; k++) p.r(x - k * .22, b - h + k, 1 + k * .44, 1, '#0e1614') } })
    pool(s, 'za-sea', [40, 14, 12], [120, 34, 16], '#ff7a2a', 921); puffs(s, 'za-clouds', '#1a2028', '#28303a', 931)
    sheet(s, 'za-flag', 28, 34, [0, 1].map(k => (p: Pen) => { p.r(3, 2, 2, 31, '#8a6a4a'); for (let i = 0; i < 20; i++) p.r(5 + i, 3 + Math.round(Math.sin(i / 3 + k * 2) * 1.4), 1, 13, i % 7 === 6 ? '#3a3a44' : '#15151a') }))
    sheet(s, 'za-fire', 24, 30, [0, 1].map(k => (p: Pen) => flame(p, 12, 25, k)), false)
    sheet(s, 'za-cage', 32, 26, [p => p.r(3, 12, 26, 5, '#5a5a64').r(6, 17, 20, 7, '#3a3a44').r(3, 8, 2, 6, '#8a8a94').r(27, 8, 2, 6, '#8a8a94').r(12, 8, 2, 5, '#8a8a94').r(18, 8, 2, 5, '#8a8a94')])
    sheet(s, 'za-gate', 16, 16, [p => p.r(0, 0, 16, 16, '#1a1a20').r(2, 0, 4, 16, '#5a5a68').r(10, 0, 4, 16, '#5a5a68').r(2, 0, 1, 16, '#8a8a9a').r(10, 0, 1, 16, '#8a8a9a').r(0, 6, 16, 4, '#3a3a46')], false)
    sheet(s, 'za-dial', 22, 28, [0, 1].map(k => (p: Pen) => { const c = k ? '#ff5a2a' : '#8a8a94', q = (x: number, y: number, w: number, h: number) => k ? p.r(x, y, w, h, c) : p.r(22 - x - w, 28 - y - h, w, h, c); p.r(1, 1, 20, 26, '#1a1a20'); q(5, 5, 12, 3); q(5, 5, 3, 18); q(5, 12, 12, 3); q(14, 12, 3, 11); q(5, 20, 12, 3) }))
    // Order in uniform: a helmet on boots, a drone that watches, a ton of fence.
    sheet(s, 'za-guard', 26, 28, [0, 1].map(k => (p: Pen) => p.disc(13, 10, 8, '#4a5a78').r(5, 11, 17, 4, '#1a2234').r(7, 12, 13, 2, '#8ab0d8').r(6, 15, 15, 7, '#2a3448').r(2, 13, 5, 10, '#6a7a94').r(6 - k * 2, 22, 6, 5, INK).r(15 + k * 2, 22, 6, 5, INK)))
    sheet(s, 'za-drone', 30, 22, [0, 1].map(k => (p: Pen) => p.r(8, 8, 14, 7, '#4a5a78').disc(15, 15, 3, '#1a2234').disc(15, 15, 1, '#ff3a2a').line(8, 9, 4, 6, '#6a7a94', 2).line(21, 9, 25, 6, '#6a7a94', 2).r(k ? 0 : 3, 4, k ? 9 : 4, 1, '#c8d8e8').r(k ? 21 : 23, 4, k ? 9 : 4, 1, '#c8d8e8')))
    sheet(s, 'za-block', 32, 32, [0, 1].map(k => (p: Pen) => { p.r(1, 3, 30, 27, '#6a6a74').r(1, 3, 30, 4, '#9a9aa4'); for (let i = 0; i < 4; i++) p.r(4 + i * 7, 10, 3, 14, k ? '#c23a2a' : '#4a4a54'); p.line(2, 2, 30, 1, '#c8c8d0') }))
    sheet(s, 'za-ball', 22, 20, [0, 1].map(k => (p: Pen) => p.disc(12, 11, 7, '#2a2a34').disc(10, 9, 2, '#6a6a78').r(k ? 0 : 1, k ? 8 : 12, 5, 3, '#8a8a94')))
    sheet(s, 'za-chain', 16, 32, [0, 1].map(() => (p: Pen) => { for (let i = 0; i < 4; i++) p.r(i % 2 ? 6 : 4, i * 8, i % 2 ? 4 : 8, 9, '#8a8a94').r(i % 2 ? 7 : 6, i * 8 + 2, i % 2 ? 2 : 4, 5, '#2a2a34') }))
    // The Jailer: a padlock as big as a house, keys on its belt.
    sheet(s, 'za-lock', 84, 92, [0, 1, 2].map(k => (p: Pen) => {
      const up = k === 1 ? 10 : 0; for (let a = 0; a <= 40; a++) { const r = Math.PI + a / 40 * Math.PI; p.r(42 + Math.cos(r) * 20 - 4, 34 - up + Math.sin(r) * 22, 9, 9, '#8a94a8') } p.r(18, 34 - up, 9, 14, '#8a94a8').r(58, 34 - up, 9, k === 1 ? 6 : 14, '#8a94a8')
      p.r(8, 42, 68, 42, '#c89a3a').r(8, 42, 68, 4, '#ffe28a').r(8, 42, 5, 42, '#8a6420').r(8, 78, 68, 6, '#8a6420').disc(42, 60, 7, INK).r(39, 62, 7, 14, INK).r(20, 52, 10, 5, k === 2 ? '#ff3a2a' : '#fff').r(55, 52, 10, 5, k === 2 ? '#ff3a2a' : '#fff').r(24, 53, 4, 4, INK).r(57, 53, 4, 4, INK).line(18, 48, 32, 51, INK, 2).line(66, 48, 53, 51, INK, 2)
      p.r(18, 84, 14, 7, INK).r(52, 84, 14, 7, INK); for (let i = 0; i < 3; i++) p.r(64 + i * 5, 70, 2, 12 + i * 2, '#c8d0d8').r(64 + i * 5, 80 + i * 2, 4, 2, '#c8d0d8')
    }))
    const props: Record<string, [number, number, (p: Pen) => void]> = {
      throne: [46, 62, p => p.r(8, 8, 30, 54, '#1c1c24').r(6, 2, 5, 60, '#2a2a34').r(35, 2, 5, 60, '#2a2a34').r(4, 36, 38, 6, '#34343e').r(12, 14, 22, 22, '#5a1c1c').disc(23, 12, 4, '#8a8a94').r(12, 42, 22, 20, '#121218')],
      wagon: [54, 44, p => { p.disc(27, 14, 13, '#e8dcc0').r(12, 14, 31, 12, '#e8dcc0'); for (const x of [18, 27, 36]) p.r(x, 3, 1, 23, '#b8a888'); p.r(8, 26, 38, 8, '#7a4a28').r(8, 26, 38, 2, '#a86a3a'); for (const x of [16, 39]) p.disc(x, 36, 7, '#4a2c18').disc(x, 36, 5, '#8a5a30').r(x - 1, 30, 2, 13, '#4a2c18').r(x - 6, 35, 13, 2, '#4a2c18') }],
      monolith: [8, 8, p => p.r(0, 0, 8, 8, '#0c0c10')],
      phone: [26, 48, p => p.r(2, 2, 22, 46, '#7a1c1c').r(5, 8, 16, 34, '#c8dce4').r(5, 24, 16, 2, '#7a1c1c').r(5, 3, 16, 4, '#ffe28a').r(10, 14, 6, 8, '#1a1a20').line(9, 15, 7, 20, '#1a1a20')],
      stranger: [22, 38, p => p.disc(11, 7, 5, '#2a3a44').r(5, 12, 13, 20, '#3a4a58').r(5, 12, 4, 20, '#28343e').r(6, 32, 4, 6, INK).r(13, 32, 4, 6, INK)],
      flagpole: [32, 70, p => { p.r(4, 2, 2, 68, '#6a4a2a'); for (let i = 0; i < 24; i++) p.r(6 + i, 4 + Math.round(Math.sin(i / 3.4) * 2), 1, 17, '#101014') }],
    }
    for (const k in props) sheet(s, 'prop-za-' + k, props[k][0], props[k][1], [props[k][2]])
    const ps: Record<string, (p: Pen) => void> = {
      baby: p => { p.r(0, 0, 20, 20, '#6ab0d8').disc(10, 9, 6, '#7a4a30').r(6, 8, 2, 7, '#c8ecff').r(13, 8, 2, 7, '#c8ecff').r(8, 13, 5, 1, INK) },
      masque: p => { p.r(0, 0, 20, 20, '#7a1c3a').r(3, 7, 14, 6, '#f0e0c0').disc(7, 10, 2, INK).disc(13, 10, 2, INK).r(16, 9, 2, 10, '#ffd040') },
      non: p => { p.r(0, 0, 20, 20, '#0c0c14').disc(10, 9, 6, '#e8e8f0').disc(12, 8, 5, '#0c0c14').r(3, 17, 14, 1, '#c23a2a') },
      rosa: p => { p.r(0, 0, 20, 20, '#e86aa0').line(3, 3, 16, 16, INK, 2).line(16, 3, 3, 16, INK, 2).disc(10, 10, 3, '#fff') },
      nujazz: p => { p.r(0, 0, 20, 20, '#3a1c6a').disc(6, 6, 3, '#ffd040').line(6, 6, 16, 14, '#6affea', 2).disc(15, 15, 3, '#ff5a2a').r(12, 3, 5, 2, '#fff') },
      karakoz: p => { p.r(0, 0, 20, 20, '#d8a85a').r(3, 12, 14, 8, '#5a2a14').disc(7, 9, 3, '#5a2a14').disc(14, 9, 3, '#5a2a14').line(7, 11, 14, 11, '#5a2a14') },
      shift: p => { p.r(0, 0, 20, 20, '#10203a').disc(7, 13, 5, '#8a5ac8').line(1, 15, 14, 10, '#c8b0f0').r(14, 3, 1, 1, '#fff').r(17, 8, 1, 1, '#fff').r(10, 4, 1, 1, '#fff') },
      hell: p => { p.r(0, 0, 20, 20, '#1a1a1a').disc(10, 11, 6, '#3a7a5a').r(6, 9, 5, 4, '#6aa85a').r(3, 3, 14, 3, '#ff5a2a') },
      shovel: p => { p.r(0, 0, 20, 20, '#c8b88a').r(9, 2, 2, 11, '#6a4a2a').r(6, 12, 8, 6, '#5a6a74').r(7, 2, 6, 2, '#6a4a2a') },
      prehistoric: p => { p.r(0, 0, 20, 20, '#d8d8d0').r(3, 11, 11, 5, INK).r(12, 6, 5, 6, INK).r(4, 15, 2, 4, INK).r(11, 15, 2, 4, INK).line(16, 11, 18, 14, INK) },
    }
    for (const k in ps) poster(s, 'za-' + k, ps[k])
  },
  terrain(p, d, ox, CW, H) {
    // The temple of thirty-six chambers.
    const x0 = 112 * T - ox; if (x0 < CW && x0 + 24 * T > 0) { p.r(x0, 5 * T, 24 * T, 12 * T, '#2a1810'); for (let i = 0; i < 36; i++) { const x = x0 + 12 + (i % 12) * 31, y = 5 * T + 12 + Math.floor(i / 12) * 62; p.r(x, y, 19, 40, '#14090a').r(x, y, 19, 2, '#8a5a20').r(x, y, 2, 40, '#5a3414').r(x + 8, y + 20, 2, 3, i === 5 ? "#ffe28a" : "#c89a3a") } p.r(x0 - 10, 5 * T - 8, 24 * T + 20, 8, '#7a2a18').r(x0 - 18, 5 * T - 2, 24 * T + 36, 4, '#c23a2a') }
    void H
    const mono = d.solids.filter(v => v[0] === 47)
    ground(p, d, ox, CW, {
      block(p, x, y, bx, dy, k) { const n = hash(bx / 8, dy / 8 + 5); if (mono.includes(d.solids[k])) { p.r(x, y, 8, 8, '#0c0c12').r(x, y, 1, 8, bx === 47 * T ? '#5a5a68' : '#0c0c12'); return } p.r(x, y, 8, 8, mix([66 + n * 12, 52 + n * 10, 40 + n * 8], [14, 12, 14], Math.min(1, dy / 110))); if (n > .7) p.r(x + 2, y + 3, 4, 2, mix([92, 80, 68], [20, 18, 20], Math.min(1, dy / 110))) },
      cap(p, x, y, bx) { if (bx >= 47 * T && bx < 50 * T && y < 15 * T) return; p.r(x, y, 8, 4, '#3a5a34').r(x, y, 8, 1, '#7a9a54'); for (let i = 0; i < 3; i++) p.r(x + i * 3, y - 1 - hash(bx, i) * 4, 1, 4, i % 2 ? '#7a9a54' : '#5a7a44') },
      slab(p, x, y, w) { p.r(x, y, w, 5, '#6a4a2a').r(x, y, w, 1, '#a87a4a').r(x, y + 5, w, 2, '#2a1a10') },
    })
  },
  songs: {
    // A slow six-eight for walking at night.
    field: song({ bar: 6, lv: [.14, .02], kick: 'x.....', low: [[33, _, _, 40, _, _], [33, _, _, 38, _, _], [31, _, _, 38, _, _], [28, _, _, 35, _, _]], lead: [[69, _, 72, 71, _, 69], [67, _, 69, 64, _, _], [62, _, 64, 67, _, 66], [64, _, _, _, _, _]], pad: [[57, 64], [57, 62], [55, 62], [52, 59]], long: 2, late: true }),
    lit: song({ bar: 6, lv: [.1, .03], kick: 'x..x..', hat: 'xxxxxx', low: [[33, 33, 33, 40, 40, 40], [31, 31, 31, 28, 28, 28]], loud: true, lead: [[81, 84, 81, 83, 81, 79], [79, 83, 79, 76, 79, 76]], long: .9, vol: .06 }),
    lock1: song({ bar: 8, kick: 'x.x.x.x.', snare: '..X...X.', hat: 'x.x.x.x.', loud: true, low: [[33, _, 33, _, 34, _, 33, _], [33, _, 33, _, 31, _, 28, _]] }),
    lock2: song({ bar: 6, kick: 'XxxXxx', snare: '...X..', hat: 'XxxXxx', loud: true, vol: .08, long: .9, low: [[33, 33, 33, 34, 34, 34], [36, 36, 36, 35, 35, 35], [33, 33, 33, 39, 39, 39], [38, 38, 38, 34, 34, 34]], lead: [[81, 81, 81, 82, 82, 82], [84, 84, 84, 83, 83, 83]] }),
    lock3: song({ bar: 8, kick: 'XXXXXXXX', snare: '.X.X.X.X', hat: 'XxXxXxXx', loud: true, vol: .08, long: .9, low: [[33, 33, 33, 33, 34, 34, 34, 34], [39, 39, 39, 39, 38, 38, 34, 34]], lead: [[81, 82, 81, 82, 85, 84, 82, 81], [87, 86, 85, 84, 82, 81, 79, 78]] }),
  },
  rules: s => new Flame(s),
  help(s, seen) { audio.sfx.zap(); s.burst(s.p.x, s.p.y, 0xff8a2a, 40); for (const e of seen) { s.burst(e.s.x, e.s.y, 0xff8a2a, 16); s.remove(e) } },
}

const BURN = 4
class Flame implements Rules {
  flag?: { x: number; y: number; o: Phaser.GameObjects.Sprite }; torn = 0; fire = 0; hat: Phaser.GameObjects.Sprite; f?: Fight; just = 0
  wells: Phaser.GameObjects.Sprite[]; bowls: { x: number; y: number; gate: number; on?: Phaser.GameObjects.Sprite }[]; dials: Phaser.GameObjects.Sprite[]
  constructor(public s: StageScene) {
    this.hat = s.add.sprite(0, 0, 'za-fire').setDepth(6).setVisible(false).setScale(.7)
    this.wells = [[30.6, 26], [89, 23], [124, 17]].map(([x, y]) => s.add.sprite(x * T, y * T, 'za-fire').setOrigin(.5, 1).setDepth(3))
    this.bowls = ([[15, 17, 37], [59, 17, 94], [133.5, 9.6, 139]] as const).map(([x, y, gate]) => { s.add.sprite(x * T, y * T, 'za-cage').setOrigin(.5, 1).setDepth(2); return { x: x * T, y: y * T, gate } })
    this.dials = [[54, 13.4], [57.5, 12.8], [61, 13.4]].map(([x, y]) => s.add.sprite(x * T, y * T, 'za-dial', 0).setDepth(2))
  }
  sound() { audio.sfx.bass() }
  use() {
    const { s } = this, p = s.p
    if (!this.flag) {
      if (!s.p.body.blocked.down && !s.p.body.touching.down) return
      s.bassCd = .3; this.flag = { x: p.x, y: p.body.bottom, o: s.add.sprite(p.x, p.body.bottom, 'za-flag', 0).setOrigin(.15, 1).setDepth(3) }; this.torn = 0; audio.sfx.slam(); s.burst(p.x, p.body.bottom, 0x7a9a54, 6); return
    }
    s.bassCd = .5; const { x, y } = this.flag, lit = this.fire > 0; s.burst(p.x, p.y, 0xff8a2a, 14); audio.sfx.zap(); s.cameras.main.flash(120, 255, 150, 60)
    const vy = p.body.velocity.y; p.body.reset(x, y - 16); p.setVelocityY(Math.min(0, vy)); s.inv = Math.max(s.inv, .7); this.just = .5; this.drop(); s.burst(x, y - 10, 0xff8a2a, 30)
    for (const e of s.foes.slice()) if (Math.hypot(e.s.x - x, e.s.y - y) < 64) { if (e.type === 'quant') { s.burst(e.s.x, e.s.y, 0x9a9aa4, 18); s.remove(e) } else { s.hitFoe(e); if (e.s.active) s.hitFoe(e) } }
    const b = s.boss?.s; if (b?.active && s.bossState === 'fight' && Math.abs(b.x - x) < 84) {
      if (lit) { this.f!.hit(12); this.f!.open = 3.6; b.setFrame(1); this.fire = 0; s.pop(b.x, b.y - 54, 'ΕΚΑΨΕ!', '#ff8a2a'); audio.sfx.crack(); s.cameras.main.shake(200, .01) } else { this.f!.hit(3); s.pop(b.x, b.y - 54, 'ΘΕΛΕΙ ΦΛΟΓΑ', '#c8c8d0') }
      s.stun = .3; p.setVelocity(p.x < b.x ? -210 : 210, -200)
    }
  }
  drop() { this.flag?.o.destroy(); this.flag = undefined }
  placed() { this.fire = 0; if (this.s.bossState === 'fight') this.drop() }
  locked(i: number) { return i === 1 && this.dials.some(d => !Number(d.frame.name)) }
  update(dt: number) {
    const { s } = this, p = s.p, fr = Math.floor(s.clock * 8) % 2; this.just -= dt
    if (this.flag) { this.flag.o.setFrame(Math.floor(s.clock * 5) % 2); if (Math.abs(this.flag.x - p.x) > 42 * T) this.drop() } // Left far behind, it is back in hand.
    for (const w of this.wells) { w.setFrame(fr); if (!s.busy && Math.abs(w.x - p.x) < 18 && Math.abs(w.y - 14 - p.y) < 24) { if (this.fire <= 0) { audio.sfx.light(false); s.pop(p.x, p.y - 26, 'ΦΛΟΓΑ', '#ff8a2a') } this.fire = BURN } }
    if (this.fire > 0) { this.fire -= dt; if (this.fire <= 0) { audio.sfx.splash(); s.pop(p.x, p.y - 26, 'ΕΣΒΗΣΕ', '#8a8a94') } }
    this.hat.setVisible(this.fire > 0).setPosition(p.x, p.y - 20).setFrame(fr).setScale(.35 + .45 * this.fire / BURN).setAlpha(this.fire < 1 && fr ? .5 : 1)
    for (const b of this.bowls) { b.on?.setFrame(fr); if (!b.on && this.fire > 0 && Math.abs(b.x - p.x) < 26 && Math.abs(b.y - 14 - p.y) < 30) this.light(b) }
    for (const d of this.dials) for (const o of s.shots.getChildren().slice() as Phaser.GameObjects.Sprite[]) if (o.active && Math.abs(o.x - d.x) < 13 && Math.abs(o.y - d.y) < 16 && !Number(d.frame.name)) { s.killShot(o as never); d.setFrame(1); audio.sfx.ok(); if (!this.locked(1)) audio.sfx.record() }
    // The last record leaves whenever someone comes near, and comes back once they have gone.
    const r = s.pickups.find(k => k.kind === 'record' && k.i === 4); if (r) { const near = Math.abs(r.s.x - p.x) < 88 && this.just <= 0; r.y += ((near ? 7 : 15.6) * T - r.y) * Math.min(1, dt * (near ? 5 : 1.6)) }
  }
  light(b: Flame['bowls'][0]) {
    const { s } = this; this.fire = 0; b.on = s.add.sprite(b.x, b.y - 8, 'za-fire').setOrigin(.5, 1).setDepth(3).setScale(1.2); s.burst(b.x, b.y - 16, 0xff8a2a, 26); audio.sfx.record(); s.pop(b.x, b.y - 44, 'Η ΠΥΛΗ ΑΝΟΙΞΕ', '#ffe28a'); s.cameras.main.shake(260, .004)
    for (const k of (s.breaks.getChildren().slice() as Phaser.GameObjects.Sprite[]).filter(k => Math.abs(k.x - (b.gate + .5) * T) < 12)) { s.burst(k.x, k.y, 0x5a5a68, 4); k.destroy() }
  }
  song() { return this.s.bossState === 'fight' ? 'lock' + ((this.s.boss?.phase ?? 0) + 1) : this.fire > 0 ? 'lit' : 'field' }
  startBoss() { this.drop(); this.f = new Fight(this.s, 'za-lock', 100, 62, 84); const { x0, x1, floor } = this.s.d.boss; for (const x of [x0 + 3, x1 - 2]) this.wells.push(this.s.add.sprite(x * T, floor * T, 'za-fire').setOrigin(.5, 1).setDepth(2)) }
  resetBoss() { this.f!.again() }
  bossStep(step: number, bar: number) {
    const f = this.f!, { s } = this, b = f.b, { floor, x0, x1 } = s.d.boss; if (s.busy || f.wait > 0 || f.open > 0) return
    if (step === 0 && bar % 3 === 0) { b.s.setFrame(2); audio.sfx.slam(); const d = Math.sign(s.p.x - b.s.x) || 1; for (const k of b.phase > 0 ? [1, -1] : [1]) throwAt(s, 'za-ball', 'wave', b.s.x + d * k * 34, f.floor - 9, d * k * (112 + b.phase * 22), 0, 12, 11, 4) }
    if (step === 2 && b.s.frame.name as unknown !== 1) b.s.setFrame(0)
    if (b.phase >= 1 && step === 3 && bar % 2) for (const k of b.phase > 1 ? [0, 3] : [0]) { throwAt(s, 'za-chain', 'drop', Math.max((x0 + 2) * T, Math.min((x1 - 1) * T, s.p.x + k * T * s.face)), (floor - 11) * T, 0, 0, 10, 28); audio.sfx.clink() }
  }
  updateBoss(dt: number) {
    const f = this.f!, { s } = this, k = f.spr
    // It cannot stand a flag: it goes for one before it goes for anybody.
    const goal = this.flag?.x ?? s.p.x, d = goal - k.x, on = !!this.flag && Math.abs(d) < 14
    k.setVelocityX(f.open > 0 || f.wait > 0 || Math.abs(d) < (this.flag ? 8 : 150) ? 0 : Math.sign(d) * (this.flag ? 78 : 34 + f.b.phase * 10)); k.setX(Math.max(f.left, Math.min(f.right, k.x)))
    if (on && f.open <= 0) { this.torn += dt; this.flag!.o.setAngle(Math.sin(s.clock * 40) * 8); if (this.torn > 5 - f.b.phase * .8) { s.pop(k.x, k.y - 54, 'ΤΗΝ ΞΕΡΙΖΩΣΕ', '#c8c8d0'); audio.sfx.rub(); this.drop() } }
    if (f.open <= 0 && Number(k.frame.name) === 1) k.setFrame(0)
    f.tick(dt, f.open > 0, f.open > 0)
  }
}

export const zamparas: StageData = {
  id: 'zamparas', editor: 'Αποστόλης Ζαμπάρας', title: 'ΣΤΗΝ ΑΙΩΝΙΑ ΦΛΟΓΑ', mod,
  width: 206, height: 30, sea: 28, start: [4, 15],
  skin: { walker: 'za-guard', gull: 'za-drone', quant: 'za-block', heavy: 'za-block', npc: 'za-ed', power: 'za-flag', terrain: 'own', sky: 'za-sky', far: 'za-far', mid: 'za-mid', sea: 'za-sea', clouds: 'za-clouds', block: 'za-gate', cloudTint: 0xffffff, rain: false },
  power: { kind: 'own', button: 'ΣΗΜΑΙΑ', found: 'ΜΙΑ ΜΑΥΡΗ ΣΗΜΑΙΑ!' }, assist: 'Η ΑΙΩΝΙΑ ΦΛΟΓΑ',
  solids: [[0, 17, 28, 13], [28, 26, 5, 4], [33, 17, 39, 13], [47, 10, 3, 4], [47, 14, 1, 3], [72, 23, 34, 7], [79, 20, 2, 3], [86, 20, 2, 3], [106, 17, 100, 13]],
  slabs: [[28, 22.8, 2], [31, 19.6, 2], [43, 13.4, 3], [72, 19.8, 2.5], [103, 19.9, 3], [114, 13.4, 4], [120, 9.8, 5], [130, 9.6, 5], [180, 13.3, 5], [192, 13.3, 5]],
  breaks: [[37, 6, 1, 11], [94, 10, 1, 13], [139, 5, 1, 12]], rivers: [], dice: [],
  enemies: [{ type: 'walker', x: 22, y: 17 }, { type: 'gull', x: 41, y: 9 }, { type: 'walker', x: 54, y: 17 }, { type: 'walker', x: 66, y: 17 }, { type: 'walker', x: 76, y: 23 }, { type: 'walker', x: 83, y: 23 }, { type: 'gull', x: 91, y: 16 }, { type: 'walker', x: 99, y: 23 }, { type: 'walker', x: 116, y: 17 }, { type: 'gull', x: 128, y: 8 }, { type: 'quant', x: 136.5, y: 11 }, { type: 'walker', x: 146, y: 17 }, { type: 'walker', x: 163, y: 17 }],
  records: [
    { x: 48.8, y: 15.6, cover: 'za-mono', real: 'Celtic Frost · Monotheist' }, { x: 57.5, y: 15.6, cover: 'za-six', real: 'Dødheimsgard · 666 International' }, { x: 83.5, y: 21.6, cover: 'za-wagons', real: 'Darkthrone · Circle The Wagons' },
    { x: 122.5, y: 8.2, cover: 'za-36', real: 'Wu-Tang Clan · Enter The Wu-Tang (36 Chambers)' }, { x: 154, y: 15.6, cover: 'za-estr', real: 'The Estranged · The Estranged' },
  ],
  hearts: [[25.5, 16], [44.5, 12.4], [69, 16], [97, 22], [109, 16], [142, 16], [168, 16]],
  checkpoints: [[40, 17], [96, 23], [107, 17], [141, 17], [165, 17]],
  signs: [
    { x: 7, y: 17, text: 'Ενδέκατη στη λίστα. Εδώ μπήκε οικειοθελώς στην αιώνια φλόγα.' },
    { x: 17.8, y: 17, text: 'Κάρφωσε τη σημαία δίπλα στο κλουβί. Βούτα στο πηγάδι, πάρε φλόγα και ξαναπάτα το κουμπί.' },
    { x: 26, y: 17, text: 'Η φλόγα σβήνει σε τέσσερα δευτερόλεπτα. Με τα πόδια δεν προλαβαίνεις.' },
    { x: 55.3, y: 17, text: 'Τρία εξάρια. Γύρισέ τα με δίσκους.' }, { x: 62, y: 17, text: 'Η φλόγα είναι κάτω, πίσω από τις άμαξες. Το κλουβί είναι εδώ.' },
    { x: 111, y: 17, text: 'Τριάντα έξι δωμάτια. Το ένα έχει φως.' }, { x: 144, y: 17, text: 'Όσο πλησιάζεις, ο ξένος φεύγει. Άσε μια σημαία στη θέση του και απομακρύνσου.' },
    { x: 169, y: 17, text: 'Ο Δεσμοφύλακας δεν αντέχει τις σημαίες. Στήσε μία, πήγαινε για φλόγα και γύρνα πάνω του.' },
  ],
  // Verbatim from "Τα καλύτερα άλμπουμ του 2026".
  posters: [
    { x: 10.8, y: 17, art: 'za-baby', artist: 'Vince Staples', album: 'Cry Baby', quote: 'Θα μπορούσε να είναι ο punk δίσκος της χρονιάς' },
    { x: 42, y: 17, art: 'za-masque', artist: 'Cardinals', album: 'Masquerade', quote: 'Οι Ιρλανδοί συστήνονται εκρηκτικά και εμείς παραδιδόμαστε στην ποίησή τους.' },
    { x: 45.5, y: 17, art: 'za-non', artist: 'Non Serviam', album: 'La Lune Dont Mon Âme Est Pleine', quote: 'άλλο ένα συντριπτικό έργο αχαλίνωτης οργής και έμπνευσης. Συγκίνηση.' },
    { x: 69.5, y: 17, art: 'za-rosa', artist: 'Rosa Faenskap', album: 'Ingenting Forblir', quote: 'εμείς απολαμβάνουμε την έκρηξη ενός σπουδαίου σχήματος' },
    { x: 91.5, y: 23, art: 'za-nujazz', artist: 'Nu Jazz', album: 'Un Jazz', quote: 'πολιτικοποιημένο, ρηξικέλευθο, ακραίο, φουτουριστικό, σαρωτικό, μη-τζαζ' },
    { x: 101, y: 23, art: 'za-hell', artist: 'Hope?', album: 'Hell On Planet Earth', quote: 'ηχεί εκκωφαντικό και φέρει τη στόφα του κλασικού' },
    { x: 128, y: 17, art: 'za-karakoz', artist: 'Mai Mai Mai', album: 'Karakoz', quote: 'πραγματώνει το σκοπό της με τρόπο συγκλονιστικό όσο και οργανικό' },
    { x: 148.5, y: 17, art: 'za-shift', artist: 'Cryptic Shift', album: 'Overspace & Supertime', quote: 'να ταξιδεύουμε στα διαστρικά του ηχοτοπία' },
    { x: 160.5, y: 17, art: 'za-shovel', artist: 'Shovel Dance Collective', album: 'Everything In Readiness', quote: 'αδιαφορεί για το χωροχρόνο, καθώς τον αναδιαμορφώνει' },
    { x: 171.5, y: 17, art: 'za-prehistoric', artist: 'Darkthrone', album: 'Pre-Historic Metal', quote: 'Darkthrone και ξερό ψωμί για τα επόμενα 10 χιλιάδες χρόνια.' },
  ],
  props: [{ x: 3, y: 17, kind: 'za-flagpole' }, { x: 20.5, y: 17, kind: 'za-throne' }, { x: 64.5, y: 17, kind: 'za-phone' }, { x: 80, y: 20, kind: 'za-wagon' }, { x: 87, y: 20, kind: 'za-wagon' }, { x: 83.5, y: 23, kind: 'za-wagon' }, { x: 151.5, y: 17, kind: 'za-stranger' }, { x: 157, y: 17, kind: 'za-flagpole' }, { x: 175, y: 17, kind: 'za-throne' }],
  skies: [], chaos: ['ΣΤΑΧΤΗ', 'ΕΛΕΥΘΕΡΟΣ', 'ΣΚΟΡΠΙΣΕ'], carvings: [], cave: [0, 0], bass: [12, 15.6],
  boss: { x0: 172, x1: 205, floor: 17, name: 'Ο ΔΕΣΜΟΦΥΛΑΚΑΣ', kind: 'own', acts: ['ΔΙΠΛΗ ΚΛΕΙΔΑΡΙΑ', 'ΙΣΟΒΙΑ'] },
  // From the profile's own bio.
  ending: ['«Έχει εισέλθει, οικειοθελώς, στην αιώνια φλόγα»', '«Θεωρεί την κοινωνική ελευθερία προαπαιτούμενο της καλλιτεχνικής»', '«όταν δεν παραδίδεται στην αλήθεια της υπαίθρου, βυθίζεται σε ένα μάγμα από μαύρες σημαίες και σκοτεινούς θρόνους.»'],
}
