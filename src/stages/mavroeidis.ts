import type { StageData } from './types'
import type { Mod, Rules } from '../engine/mod'
import type { Spr, StageScene } from '../engine/StageScene'
import type { Pen } from '../engine/art'
import * as audio from '../engine/audio'
import { canvas, poster, sheet, skyOf } from '../engine/art'
import { Fight, INK, T, editor, ground, hash, pool, puffs, skyline, song, throwAt } from '../engine/kit'

const _ = null
const covers: Record<string, (p: Pen) => void> = {
  'mv-tongues': p => { p.r(1, 1, 16, 16, '#e8d8b0').r(3, 4, 5, 3, '#c23a3a').r(10, 4, 5, 3, '#3a6ab0').r(3, 9, 5, 3, '#3a8a5a').r(10, 9, 5, 3, '#e8a03a').r(4, 14, 10, 1, INK) },
  'mv-splat': p => { p.r(1, 1, 16, 16, '#f0f0e8').disc(9, 9, 5, '#7a3ab0').disc(3, 5, 1, '#7a3ab0').disc(14, 3, 2, '#7a3ab0').disc(14, 14, 1, '#7a3ab0').disc(4, 14, 2, '#7a3ab0') },
  'mv-madness': p => { p.r(1, 1, 16, 16, '#1a2a5a').line(9, 15, 9, 6, '#ffe28a', 2).disc(9, 5, 2, '#fff').r(7, 14, 6, 3, '#ff7a2a').r(3, 4, 1, 1, '#fff').r(14, 8, 1, 1, '#fff') },
  'mv-mega': p => { p.r(1, 1, 16, 16, '#2a3a2a').disc(9, 8, 5, '#c8d0b8').r(6, 7, 2, 2, INK).r(10, 7, 2, 2, INK).r(7, 11, 5, 3, '#8a9478').r(3, 3, 12, 1, '#e8a03a') },
  'mv-rivers': p => { p.r(1, 1, 16, 16, '#3a2418'); for (let i = 0; i < 16; i++) p.r(7 + Math.sin(i / 2) * 3, 1 + i, 5, 1, '#ff7a2a').r(8 + Math.sin(i / 2) * 3, 1 + i, 2, 1, '#ffe28a') },
}
const SPINES = ['#c23a3a', '#3a6ab0', '#e8a03a', '#3a8a5a', '#7a3ab0', '#e8dcc0', '#1a1a24', '#d86a8a', '#4ab0a8', '#8a5a30']
const spines = (p: Pen, x: number, y: number, w: number, h: number, seed: number) => { p.r(x, y, w, h, '#1a100c'); for (let i = 0; i < w; i += 3) { const c = SPINES[Math.floor(hash(i, seed) * 10)], t = hash(i, seed + 1) * 4; p.r(x + i, y + t, 2, h - t, c); if (hash(i, seed + 2) > .5) p.r(x + i, y + t + 4, 2, 2, '#fff4d8') } }

const mod: Mod = {
  badge(s) {
    for (const k in covers) sheet(s, 'cover-' + k, 18, 18, [covers[k]])
    editor(s, 'mv-ed', '#3a5a9a', '#263c6a', '#3a3a48', (p, b) => { p.r(12, 5 + b, 16, 2, '#c23a3a').r(18, 17 + b, 4, 14 - b, '#c23a3a'); spines(p, 28, 19 + b, 11, 13, 5); p.r(27, 24 + b, 4, 4, '#3a5a9a') })
    skyOf(s, 'mv-sky', [[70, 40, 28], [112, 66, 38], [168, 108, 56], [222, 168, 96]], p => { p.r(330, 24, 76, 92, '#4a2a1a').r(335, 29, 66, 82, '#a8d0e0').r(366, 29, 4, 82, '#4a2a1a').r(335, 67, 66, 4, '#4a2a1a').disc(384, 48, 8, '#fff4d0'); for (let i = 0; i < 70; i++) { p.g.globalAlpha = .012; p.r(330 - i * 3, 40 + i * 3, 90 + i, 6, '#fff4d0') } p.g.globalAlpha = 1 })
    canvas(s, 'mv-far', 512, 256, p => { for (let r = 0; r < 5; r++) { const y = 70 + r * 40; p.g.globalAlpha = .55; spines(p, 0, y, 512, 34, 40 + r); p.g.globalAlpha = 1; p.r(0, y + 34, 512, 6, '#6a4028').r(0, y + 34, 512, 1, '#9a6a40') } for (const x of [0, 128, 256, 384]) p.r(x, 62, 7, 194, '#6a4028').r(x, 62, 1, 194, '#9a6a40') })
  },
  art(s) {
    skyline(s, 'mv-mid', '#4a2a1c', '#7a4a30', x => 46 + (Math.floor(x / 64) % 2 ? 0 : 22), (p, y) => { for (let i = 0; i < 8; i++) { const x = i * 64 + 6, b = y(x + 10); spines(p, x, b + 6, 52, 26, 60 + i); if (i % 2) p.r(x + 16, b - 12, 20, 12, '#2a1a14').disc(x + 26, b - 6, 5, '#8a94a0') } })
    pool(s, 'mv-sea', [40, 24, 20], [14, 8, 10], '#6a4a3a', 941); puffs(s, 'mv-clouds', '#8a5a34', '#a87040', 951)
    sheet(s, 'mv-tabs', 26, 22, [p => p.r(3, 3, 20, 16, '#e8dcc0').r(5, 1, 6, 4, '#c23a3a').r(12, 1, 6, 4, '#3a6ab0').r(6, 8, 14, 2, '#8a7a60').r(6, 12, 10, 2, '#8a7a60')])
    sheet(s, 'mv-shelf', 48, 240, [p => { p.r(0, 0, 48, 240, '#7a4a2c').r(0, 0, 48, 3, '#d89a5a').r(0, 0, 3, 240, '#a86a3c').r(45, 0, 3, 240, '#5a3420'); for (let r = 0; r < 8; r++) spines(p, 5, 7 + r * 29, 38, 25, 80 + r) }])
    // Things that go wrong in a collection: a loose stylus, a flying price tag, a box nobody has opened since 1994.
    sheet(s, 'mv-dust', 26, 28, [0, 1].map(k => (p: Pen) => p.disc(13, 14, 10, '#8a8078').disc(9, 10, 5, '#a8a098').disc(18, 17, 4, '#6a625c').r(8, 12, 3, 3, INK).r(15, 12, 3, 3, INK).r(10, 18, 7, 1, INK).r(5 - k, 23, 5, 4, '#6a625c').r(16 + k, 23, 5, 4, '#6a625c')))
    sheet(s, 'mv-tag', 30, 22, [0, 1].map(k => (p: Pen) => p.r(8, 5, 18, 13, '#ffd040').r(5, 8, 4, 7, '#ffd040').disc(9, 11, 1, INK).r(14, 8, 2, 7, INK).r(18, 8, 5, 2, INK).r(18, 11, 5, 2, INK).r(18, 14, 5, 1, INK).line(9, 11, 1, k ? 3 : 18, '#c23a3a')))
    sheet(s, 'mv-box', 32, 32, [0, 1].map(k => (p: Pen) => p.r(1, 6, 30, 24, '#b8854a').r(1, 6, 30, 3, '#d8a868').r(13, 6, 6, 24, '#d8c8a0').r(1, k ? 1 : 3, 14, 5, '#a87440').r(17, k ? 0 : 3, 14, 5, '#a87440').r(5, 16, 5, 7, k ? '#c23a3a' : '#5a3a1c')))
    sheet(s, 'mv-ring', 22, 20, [0, 1].map(k => (p: Pen) => p.disc(11, 10, 8, '#ffe28a').disc(11, 10, 5 + k, '#c89a3a').disc(11, 10, 3 + k, '#ffe28a')))
    sheet(s, 'mv-bell', 72, 74, [0, 1].map(k => (p: Pen) => { p.r(32, 0, 8, 12, '#5a3a20'); for (let y = 0; y < 48; y++) { const w = 26 + y * .5 + (y > 38 ? (y - 38) * 2 : 0); p.r(36 - w / 2, 10 + y, w, 1, y > 40 ? '#a87a2a' : '#d8a53a').r(36 - w / 2, 10 + y, 5, 1, '#ffe28a').r(36 + w / 2 - 6, 10 + y, 6, 1, '#8a6420') } p.r(22, 28, 9, 6, '#fff').r(41, 28, 9, 6, '#fff').r(k ? 24 : 26, 30, 4, 4, INK).r(k ? 45 : 43, 30, 4, 4, INK).line(20, 23, 32, 27, INK, 2).line(52, 23, 40, 27, INK, 2).r(28, 42, 16, k ? 8 : 3, INK).disc(36, 64, 7, '#5a5a68').disc(34, 62, 2, '#a8a8b8') }))
    const props: Record<string, [number, number, (p: Pen) => void]> = {
      board: [70, 50, p => { p.r(2, 2, 66, 38, '#7a4a2c').r(5, 5, 60, 32, '#1c4a3a').r(9, 10, 30, 1, '#e8f0e0').r(9, 15, 40, 1, '#e8f0e0').r(9, 20, 24, 1, '#e8f0e0').disc(54, 25, 6, '#e8f0e0').disc(54, 25, 4, '#1c4a3a').r(12, 40, 3, 10, '#5a3420').r(55, 40, 3, 10, '#5a3420') }],
      desk: [34, 24, p => p.r(2, 4, 30, 4, '#c89a60').r(4, 8, 3, 16, '#5a5a68').r(27, 8, 3, 16, '#5a5a68').r(9, 1, 10, 3, '#c23a3a')],
      amp: [34, 40, p => p.r(1, 1, 32, 39, '#1a1a20').r(1, 1, 32, 8, '#c89a3a').r(4, 3, 3, 3, INK).r(10, 3, 3, 3, INK).r(4, 12, 26, 25, '#3a3a44').disc(17, 24, 10, '#1a1a20').disc(17, 24, 4, '#5a5a68')],
      pad: [42, 12, p => p.r(1, 4, 40, 8, '#5a5a68').r(1, 4, 40, 2, '#c8d0d8').r(6, 1, 30, 3, '#ff7a2a')],
      books: [40, 34, p => { p.r(2, 14, 36, 8, '#c23a3a').r(4, 6, 32, 8, '#3a6ab0').r(1, 22, 38, 11, '#3a8a5a').r(8, 9, 16, 2, '#fff4d8').r(8, 17, 18, 2, '#fff4d8').r(8, 26, 20, 3, '#fff4d8') }],
    }
    for (const k in props) sheet(s, 'prop-mv-' + k, props[k][0], props[k][1], [props[k][2]])
    const ps: Record<string, (p: Pen) => void> = {
      tyketto: p => { p.r(0, 0, 20, 20, '#ff9a4a').disc(10, 9, 6, '#fff0a0').r(0, 14, 20, 6, '#3a1c4a').r(8, 11, 4, 3, INK) },
      oblivion: p => { p.r(0, 0, 20, 20, '#140a10').disc(10, 10, 8, '#5a1420').disc(10, 10, 5, '#a82a2a').disc(10, 10, 2, '#140a10') },
      feathers: p => { p.r(0, 0, 20, 20, '#d8c8a0').line(5, 17, 13, 3, INK, 2).line(9, 10, 5, 8, INK).line(10, 8, 15, 9, INK).r(3, 16, 14, 2, '#8a5a30') },
      storm: p => { p.r(0, 0, 20, 20, '#4a6a7a').disc(7, 6, 4, '#c8d0d8').disc(13, 6, 5, '#c8d0d8').line(11, 10, 8, 15, '#ffe28a', 2).line(8, 15, 12, 18, '#ffe28a', 2) },
      reckless: p => { p.r(0, 0, 20, 20, '#c23a7a').r(4, 8, 12, 5, '#1a1a24').disc(6, 14, 2, '#fff').disc(14, 14, 2, '#fff').line(0, 5, 19, 5, '#ffd040') },
      velvet: p => { p.r(0, 0, 20, 20, '#4a1c5a').r(5, 11, 10, 4, '#ffd040').line(5, 11, 4, 5, '#ffd040', 2).line(10, 11, 10, 4, '#ffd040', 2).line(14, 11, 16, 5, '#ffd040', 2) },
      chaos: p => { p.r(0, 0, 20, 20, '#f0f0e8').line(2, 3, 17, 16, '#d83a8a', 3).line(3, 16, 16, 4, '#3ab0d8', 3).disc(10, 10, 3, '#ffd040') },
      voices: p => { p.r(0, 0, 20, 20, '#3a4a3a').disc(10, 8, 5, '#e8c8a0').r(8, 10, 4, 3, INK).line(3, 17, 17, 17, '#e8a03a', 2) },
      rebirth: p => { p.r(0, 0, 20, 20, '#2a5a9a').disc(10, 12, 5, '#fff4d0').line(10, 12, 2, 5, '#ffd040', 2).line(10, 12, 18, 5, '#ffd040', 2) },
      rattle: p => { p.r(0, 0, 20, 20, '#7a5a3a').line(4, 15, 15, 5, '#f0e8d0', 3).disc(4, 14, 2, '#f0e8d0').disc(5, 17, 2, '#f0e8d0').disc(15, 4, 2, '#f0e8d0').disc(17, 6, 2, '#f0e8d0') },
    }
    for (const k in ps) poster(s, 'mv-' + k, ps[k])
  },
  terrain(p, d, ox, CW) {
    ground(p, d, ox, CW, {
      block(p, x, y, bx, dy, k) { if (dy >= 8 && dy % 32 === 8 && bx % 8 === 0) { p.r(x, y, 8, 24, '#1a100c'); for (let i = 0; i < 8; i += 3) { const c = SPINES[Math.floor(hash(bx + i, dy + k) * 10)], t = hash(bx + i, dy) * 5; p.g.globalAlpha = Math.max(.25, 1 - dy / 170); p.r(x + i, y + t, 2, 24 - t, c); p.g.globalAlpha = 1 } } else if (dy % 32 === 0) p.r(x, y, 8, 8, '#6a4028').r(x, y, 8, 1, '#8a5a38') },
      cap(p, x, y) { p.r(x, y, 8, 6, '#c88a4c').r(x, y, 8, 1, '#ffd0a0').r(x, y + 5, 8, 1, '#7a4a2c') },
      slab(p, x, y, w) { p.r(x, y, w, 7, '#a86a3c').r(x, y, w, 1, '#ffd0a0').r(x, y + 6, w, 1, '#5a3420') },
    })
  },
  songs: {
    shelf: song({ bar: 8, lv: [.02, 0], kick: 'X..xX...', snare: '..X...X.', hat: 'xxxxxxxx', loud: true, vol: .1, late: true, low: [[33, _, 33, 45, _, 43, 40, _], [33, _, 33, 45, _, 38, 40, _], [38, _, 38, 50, _, 48, 45, _], [40, _, 40, 38, _, 36, 35, _]], lead: [[69, _, 72, _, 74, 76, _, 74], [72, _, 69, _, 67, _, 69, _], [74, _, 77, _, 78, 77, _, 74], [76, _, 74, _, 71, _, 68, _]] }),
    bell1: song({ bar: 8, kick: 'X...X...', snare: '..X...X.', hat: 'x.x.x.x.', loud: true, low: [[33, 33, _, 33, 36, _, 38, _], [33, 33, _, 33, 39, _, 38, 36]], lead: [[93, _, _, _, 88, _, _, _]], voice: 'sine', long: 5, vol: .09 }),
    bell2: song({ bar: 8, kick: 'X.xXX.x.', snare: '..X...X.', hat: 'xxxxxxxx', loud: true, low: [[33, 33, 45, 33, 36, 36, 38, 39], [40, 40, 52, 40, 38, 38, 36, 35]], lead: [[81, _, 84, _, 86, 87, 86, 84], [88, _, 86, _, 84, _, 83, _]] }),
    bell3: song({ bar: 8, kick: 'XxXxXxXx', snare: '..X...XX', hat: 'XxXxXxXx', loud: true, low: [[33, 33, 33, 45, 33, 33, 43, 33], [36, 36, 36, 48, 38, 38, 39, 40]], lead: [[93, 91, 88, 86, 88, 86, 84, 81], [84, 86, 87, 88, 91, 88, 87, 86]], long: .9, vol: .09 }),
  },
  rules: s => new Shelves(s),
  help(s, seen) { audio.sfx.key(4); for (const e of seen) s.blind(e, 6); s.hp = Math.min(5, s.hp + 2) },
}

/** Shelves side by side, 3 tiles wide each: tops as they were left, before anybody sorts them. */
const GROUPS: { x: number; tops: number[] }[] = [
  { x: 26, tops: [16, 9.4, 14, 11.6] }, { x: 58, tops: [12.6, 19, 9.4, 15.8] }, { x: 88, tops: [18.6, 7.4, 15, 11.2] }, { x: 119, tops: [9.6, 19.4, 12.8, 16.2] },
]
class Shelves implements Rules {
  g: { x: number; up: boolean; sorted: number[]; s: Spr[]; to: number[] }[]; f?: Fight; posts: Spr[] = []; postT = 0; rope: Phaser.GameObjects.Graphics; a = 1; count = 0; splat = false; num: Phaser.GameObjects.Text
  constructor(public s: StageScene) {
    this.g = GROUPS.map(({ x, tops }) => ({ x, up: false, sorted: [...tops].sort((a, b) => b - a), to: [...tops], s: tops.map((y, i) => this.shelf(x + i * 3, y)) }))
    this.rope = s.add.graphics().setDepth(2); this.num = s.add.text(0, 0, '', { fontFamily: "'Press Start 2P', monospace", fontSize: '16px', color: '#ffe28a' }).setOrigin(.5).setDepth(21)
  }
  shelf(x: number, y: number) { const { s } = this, k = s.physics.add.sprite((x + 1.5) * T, y * T + 120, 'mv-shelf').setDepth(1) as Spr; k.body.setAllowGravity(false).setImmovable(true).setSize(48, 240); s.physics.add.collider(s.p, k); s.physics.add.collider(s.shots, k, (a, b) => s.killShot((a === k ? b : a) as Spr)); return k }
  sound() { audio.sfx.paste() }
  use() {
    const { s } = this, x = s.p.x / T; s.bassCd = .7; this.sound()
    for (const e of s.foes) if (Math.hypot(e.s.x - s.p.x, e.s.y - s.p.y) < 70 && e.type !== 'quant') s.blind(e, 1.4)
    if (s.bossState === 'fight') { this.postT = 1.25; s.bassCd = 2.2; audio.sfx.slam(); return }
    const g = this.g.find(g => x > g.x - 7 && x < g.x + 19); if (!g) { s.pop(s.p.x, s.p.y - 24, 'ΟΛΑ ΣΤΗ ΘΕΣΗ ΤΟΥΣ', '#ffe2a0'); return }
    // First from low to high; after that, every press turns the order round.
    g.up = !g.up; g.to = g.up ? [...g.sorted] : [...g.sorted].reverse(); s.pop(s.p.x, s.p.y - 24, g.up ? 'Α ΠΡΟΣ Ω' : 'Ω ΠΡΟΣ Α', '#ffe2a0'); audio.sfx.slam()
  }
  move(k: Spr, y: number, v: number) { const d = y * T + 120 - k.y; k.setVelocityY(Math.abs(d) < 3 ? 0 : Math.sign(d) * v); if (Math.abs(d) < 3 && d) k.body.reset(k.x, y * T + 120) }
  locked(i: number) { return i === 1 ? !this.splat : false }
  update(dt: number) {
    const { s } = this, p = s.p; for (const g of this.g) g.s.forEach((k, i) => this.move(k, g.to[i], 95))
    if (!this.splat && s.foes.some(e => e.type === 'quant' && Math.abs(e.x0 - 80 * T) < 9 && e.st === 'land')) { this.splat = true; s.burst(80 * T, 9 * T - 6, 0x7a3ab0, 50); audio.sfx.record(); s.pop(80 * T, 6.5 * T, 'ΠΛΑΤΣ!', '#c88aff') }
    // The launch pad counts down for whoever stays on it.
    const on = !s.busy && Math.abs(p.x - 110 * T) < 18 && Math.abs(p.body.bottom - 9 * T) < 5; const was = Math.ceil(5 - this.count); this.count = on ? this.count + dt : 0; const n = Math.ceil(5 - this.count)
    this.num.setText(on ? String(Math.max(1, n)) : '').setPosition(110 * T, 5.4 * T); if (on && n < was) audio.sfx.key(5 - n)
    if (this.count > 5) { this.count = 0; p.setVelocityY(-545); s.rising = false; audio.sfx.boom(); s.burst(p.x, p.body.bottom, 0xff7a2a, 40); s.cameras.main.shake(200, .008) }
    this.postT -= dt; this.posts.forEach(k => this.move(k, this.postT > 0 ? 11.6 : 17.2, this.postT > 0 ? 330 : 190))
  }
  song() { return this.s.bossState === 'fight' ? 'bell' + ((this.s.boss?.phase ?? 0) + 1) : 'shelf' }
  startBoss() { const { x0, x1 } = this.s.d.boss, c = (x0 + x1) / 2; this.f = new Fight(this.s, 'mv-bell', 70, 54, 56); this.posts = [c - 7.5, c + 4.5].map(x => { const k = this.shelf(x, 17.2); k.setDepth(.5); return k }); this.a = 1; this.place() }
  resetBoss() { this.f!.again(); this.a = 1; this.postT = 0; this.place() }
  /** The bell hangs from the ceiling: `a` runs from one end of its swing to the other. */
  place() { const { x0, x1, floor } = this.s.d.boss, c = (x0 + x1) / 2 * T, th = this.a * .98, L = 13.4 * T, y = (floor - 15.6) * T; this.f!.spr.body.reset(c + Math.sin(th) * L, y + Math.cos(th) * L); this.f!.spr.setAngle(-th * 40) }
  bossStep(step: number, bar: number) {
    const f = this.f!, { s } = this, { floor, x0, x1 } = s.d.boss; if (s.busy || f.open > 0) return
    if (f.b.phase >= 1 && step === 4 && bar % 2) throwAt(s, 'mv-box', 'drop', Math.max((x0 + 2) * T, Math.min((x1 - 1) * T, s.p.x)), (floor - 11) * T, 0, 0, 26, 24)
    if (step === 0 && f.state === 'idle' && f.wait <= 0) { f.state = 'swing'; f.t = 0; f.vx = -Math.sign(this.a); audio.sfx.bass(); f.spr.setFrame(1) }
  }
  updateBoss(dt: number) {
    const f = this.f!, { s } = this, b = f.b, { x0, x1, floor } = s.d.boss
    if (f.state === 'swing') {
      const speed = (1.25 + b.phase * .22) * (.45 + .8 * Math.cos(this.a * 1.2)); this.a += f.vx * speed * dt; this.place()
      if (this.posts.some(k => k.y - 120 < 14.6 * T && Math.abs(k.x - f.spr.x) < 48) && Math.abs(this.a) < .8) { f.state = 'stuck'; f.open = 2.9; f.hit(8); audio.sfx.key(0); audio.sfx.boom(); s.cameras.main.shake(260, .012); s.pop(f.spr.x, f.spr.y - 44, 'ΝΤΑΝ!', '#ffe28a'); f.spr.setFrame(0) }
      else if (Math.abs(this.a) >= 1 && Math.sign(this.a) === f.vx) { this.a = f.vx; f.state = 'idle'; f.wait = .8 - b.phase * .2; f.spr.setFrame(0); if (b.phase > 1) for (const d of [-1, 1]) throwAt(s, 'mv-ring', 'wave', (x0 + x1) / 2 * T + d * 20, floor * T - 9, d * 130, 0, 12, 11, 3) }
    } else if (f.state === 'stuck') { f.spr.setAngle(Math.sin(s.clock * 34) * 9); if (f.open <= 0) { f.state = 'idle'; f.wait = .3; this.a = f.spr.x < (x0 + x1) / 2 * T ? -.75 : .75 } } else if (Math.abs(this.a) < 1) { this.a += Math.sign(this.a) * dt * .8; this.place() }
    this.rope.clear().lineStyle(2, 0x5a3a20).lineBetween((x0 + x1) / 2 * T, 0, f.spr.x, f.spr.y - 32); if (!f.tick(dt, f.open > 0, f.open > 0)) this.rope.clear()
  }
}

export const mavroeidis: StageData = {
  id: 'mavroeidis', editor: 'Δημήτρης Μαυροειδής', title: 'ΑΠΟ ΤΟ Α ΩΣ ΤΟ Ω', mod, five: 'Οι 5 πρώτοι της λίστας του για το 2026',
  width: 186, height: 26, sea: 23, start: [4, 15],
  skin: { walker: 'mv-dust', gull: 'mv-tag', quant: 'mv-box', heavy: 'mv-box', npc: 'mv-ed', power: 'mv-tabs', terrain: 'own', sky: 'mv-sky', far: 'mv-far', mid: 'mv-mid', sea: 'mv-sea', clouds: 'mv-clouds', cloudTint: 0xffffff, rain: false },
  power: { kind: 'own', button: 'ΤΑΞΗ', found: 'ΔΙΑΧΩΡΙΣΤΙΚΑ!' }, assist: 'ΜΙΑ ΤΑΞΙΝΟΜΗΣΗ',
  solids: [[0, 17, 26, 9], [38, 9, 20, 17], [70, 9, 18, 17], [100, 9, 19, 17], [131, 17, 55, 9]],
  slabs: [[107, 2.4, 2], [111, 2.4, 2]], breaks: [], rivers: [], dice: [],
  enemies: [{ type: 'walker', x: 19, y: 17 }, { type: 'walker', x: 45, y: 9 }, { type: 'gull', x: 53, y: 4 }, { type: 'gull', x: 65, y: 5 }, { type: 'walker', x: 74, y: 9 }, { type: 'quant', x: 80, y: 1 }, { type: 'gull', x: 94, y: 3 }, { type: 'walker', x: 104, y: 9 }, { type: 'walker', x: 115, y: 9 }, { type: 'gull', x: 126, y: 5 }, { type: 'walker', x: 137, y: 17 }],
  records: [
    { x: 27.5, y: 6.4, cover: 'mv-tongues', real: 'Rolling Stones · Foreign Tongues, Loose Lips' }, { x: 82.5, y: 7.6, cover: 'mv-splat', real: 'Deep Purple · Splat!' }, { x: 110, y: 1.2, cover: 'mv-madness', real: 'Europe · Come This Madness' },
    { x: 129.5, y: 6.6, cover: 'mv-mega', real: 'Megadeth · Megadeth' }, { x: 89.5, y: 17, cover: 'mv-rivers', real: 'These Wicked Rivers · Fire And Folklore' },
  ],
  hearts: [[23, 16], [48, 8], [72, 8], [86, 8], [102, 8], [133, 16], [144, 16]],
  checkpoints: [[39.5, 9], [71, 9], [101, 9], [132, 17], [146, 17]],
  signs: [
    { x: 7, y: 17, text: 'Δωδέκατη στη λίστα. Η δισκοθήκη δεν είναι ποτέ ταξινομημένη οριστικά.' }, { x: 21.5, y: 17, text: 'Πάτα ΤΑΞΗ και τα ράφια μπαίνουν στη σειρά. Ξαναπάτα και η σειρά αντιστρέφεται.' },
    { x: 41.5, y: 9, text: 'Στάσου στο χαμηλό ράφι και άλλαξε γνώμη. Θα σε ανεβάσει.' }, { x: 77, y: 9, text: 'Κάτι πρέπει να πέσει εδώ. Όχι πάνω σου.' }, { x: 85, y: 9, text: 'Κάτω, στα χαμηλά, κυλάει φωτιά.' },
    { x: 106.5, y: 9, text: 'Μείνε πάνω στην πλατφόρμα μέχρι το μηδέν.' }, { x: 148, y: 17, text: 'Τα ράφια σηκώνονται για λίγο. Βάλ᾽ τα μπροστά στο κουδούνι την ώρα που περνάει.' },
  ],
  // Verbatim from "Τα καλύτερα άλμπουμ του 2026".
  posters: [
    { x: 11, y: 17, art: 'mv-tyketto', artist: 'Tyketto', album: 'Closer To The Sun', quote: 'το είδος και η μπάντα περνάει δεύτερη νεότητα' }, { x: 16, y: 17, art: 'mv-oblivion', artist: 'Venom', album: 'Into Oblivion', quote: 'Ο Cronos εδώ ακούγεται σαν σκοτεινός μυστικιστής' },
    { x: 43.5, y: 9, art: 'mv-feathers', artist: 'The Black Crowes', album: 'A Pound Of Feathers', quote: 'παραμένει ακόμα ζωντανός παρά τα χρόνια που πέρασαν' }, { x: 50.5, y: 9, art: 'mv-storm', artist: 'The Sheepdogs', album: 'Keep Out Of The Storm', quote: 'τότε είναι λαμπρό' },
    { x: 55, y: 9, art: 'mv-reckless', artist: 'Chez Kane', album: 'Reckless', quote: 'διαθέτει καταπληκτικό rock attitude' }, { x: 73, y: 9, art: 'mv-velvet', artist: 'Velveteen Queen', album: 'The Greater Good', quote: 'Άξιοι συνεχιστές του ήχου της Sunset Strip, καλύτερα και από Αμερικάνους' },
    { x: 103.5, y: 9, art: 'mv-chaos', artist: 'Crashdiet', album: 'Art Of Chaos', quote: 'με όλα τα κλισέ που λατρεύουμε' }, { x: 113.5, y: 9, art: 'mv-voices', artist: 'Jayler', album: 'Voices Unheard', quote: 'Αναβιωτές χωρίς να είναι κλώνοι. Υπάρχει μέλλον εδώ.' },
    { x: 135, y: 17, art: 'mv-rebirth', artist: 'Frontline', album: 'Rebirth', quote: 'είναι το καλύτερο A.O.R. Άλμπουμ σχολής Journey, εδώ και πολλά χρόνια' }, { x: 142, y: 17, art: 'mv-rattle', artist: 'Rattle Bones', album: 'A Few Disconnected Thoughts', quote: 'Δική μας ανακάλυψη' },
  ],
  props: [{ x: 3, y: 17, kind: 'mv-amp' }, { x: 24, y: 17, kind: 'mv-books' }, { x: 110, y: 9, kind: 'mv-pad' }, { x: 138.5, y: 17, kind: 'mv-board', text: 'Μάθημα πρώτο: ροκ.' }, { x: 134, y: 17, kind: 'mv-desk' }, { x: 143.5, y: 17, kind: 'mv-desk' }, { x: 57, y: 9, kind: 'mv-amp' }],
  skies: [], chaos: ['ΣΤΑ ΑΖΗΤΗΤΑ', 'ΑΛΛΑΞΕ ΡΑΦΙ', 'ΞΕΣΚΑΡΤΑΡΙΣΜΑ'], carvings: [], cave: [0, 0], bass: [13.5, 15.8],
  boss: { x0: 150, x1: 184, floor: 17, name: 'ΤΟ ΚΟΥΔΟΥΝΙ', kind: 'own', acts: ['ΔΕΥΤΕΡΗ ΩΡΑ', 'ΔΙΠΛΗ ΒΑΡΔΙΑ'] },
  // From the profile's own bio.
  ending: ['«Του αρέσει διαρκώς να αναθεωρεί τις απόψεις του για συγκροτήματα του παρελθόντος»', '«και να ταξινομεί ανάλογα τη δισκοθήκη του.»', '«Το "School of Rock" είναι η αγαπημένη του ταινία.»'],
}
