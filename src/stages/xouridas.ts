import type { StageData } from './types'
import type { Mod, Rules } from '../engine/mod'
import type { Spr, StageScene } from '../engine/StageScene'
import type { Pen } from '../engine/art'
import * as audio from '../engine/audio'
import { canvas, poster, sheet, skyOf } from '../engine/art'
import { Fight, INK, T, editor, ground, hash, pool, puffs, skyline, song, throwAt } from '../engine/kit'

const _ = null
const covers: Record<string, (p: Pen) => void> = {
  'xu-sirens': p => { p.r(1, 1, 16, 16, '#1c4a5a').disc(9, 6, 3, '#f0d0b0').line(9, 8, 9, 13, '#5ac8a8', 4).line(9, 13, 5, 16, '#5ac8a8', 2).line(9, 13, 13, 16, '#5ac8a8', 2) },
  'xu-king': p => { p.r(1, 1, 16, 16, '#3a2a4a').line(2, 16, 9, 5, '#8a7a9a', 4).line(16, 16, 9, 5, '#8a7a9a', 4).r(6, 3, 7, 3, '#ffd040').r(6, 1, 1, 2, '#ffd040').r(9, 1, 1, 2, '#ffd040').r(12, 1, 1, 2, '#ffd040') },
  'xu-ballet': p => { p.r(1, 1, 16, 16, '#2a2a3a').disc(9, 4, 2, '#f0d0b0').r(8, 6, 3, 4, '#ff9ac0').line(4, 11, 14, 11, '#ff9ac0', 2).line(9, 11, 9, 16, '#f0d0b0') },
  'xu-dungeon': p => { p.r(1, 1, 16, 16, '#4a4a50').r(4, 4, 10, 12, INK); for (let i = 0; i < 4; i++) p.r(5 + i * 2.6, 4, 1, 12, '#a8a8b0') },
  'xu-wake': p => { p.r(1, 1, 16, 16, '#3a5a8a').r(3, 11, 12, 3, '#7a4a2a').r(8, 3, 1, 8, '#7a4a2a').r(9, 4, 5, 6, '#f4ecd8').r(1, 14, 16, 3, '#1c3a5a') },
}

const mod: Mod = {
  badge(s) {
    for (const k in covers) sheet(s, 'cover-' + k, 18, 18, [covers[k]])
    editor(s, 'xu-ed', '#1c1c24', '#101016', '#4a3a2c', (p, b) => { p.line(10, 14 + b, 5, 38, '#a81c34', 6).line(30, 14 + b, 35, 38, '#a81c34', 6).r(11, 12 + b, 18, 4, '#c8283f').disc(20, 15 + b, 2, '#ffd040') })
    skyOf(s, 'xu-sky', [[26, 12, 34], [64, 20, 50], [136, 40, 56], [214, 104, 70]], p => { p.disc(250, 96, 30, '#f8d8a0').disc(238, 90, 26, '#40142f'); for (let i = 0; i < 40; i++) p.r(hash(i, 2001) * 480, hash(i, 2002) * 130, 1, 1, '#ffe0c0') })
    // A castle on the mountain, all towers.
    skyline(s, 'xu-far', '#4a1c3c', '#7a3450', x => 46 + Math.sin(x / 512 * Math.PI * 2 - 1.2) * 34, (p, y) => { for (let i = 0; i < 9; i++) { const x = 130 + i * 20, h = 34 + hash(i, 2003) * 52; p.r(x, y(x) - h, 14, h + 8, '#3a142f').r(x + 5, y(x) - h + 12, 3, 6, '#ffc86a'); for (let j = 0; j < 14; j++) p.r(x - 1 + j / 2, y(x) - h - j, 16 - j, 1, '#5a2444') } })
  },
  art(s) {
    skyline(s, 'xu-mid', '#2a0f24', '#4a1c34', x => 14 + Math.abs(Math.sin(x / 512 * Math.PI * 5)) * 12, (p, y) => { for (let i = 0; i < 10; i++) { const x = 22 + i * 50; p.r(x, y(x) - 22, 3, 26, '#1c0a18').r(x - 6, y(x) - 22, 15, 2, '#1c0a18'); for (const d of [-6, 1, 8]) p.r(x + d, y(x) - 27, 2, 5, '#f4e8d0').r(x + d, y(x) - 29, 2, 2, '#ffb03a') } })
    pool(s, 'xu-sea', [44, 34, 84], [20, 14, 48], '#ffb080', 2011); puffs(s, 'xu-clouds', '#5a2040', '#8a3a54', 2015)
    sheet(s, 'xu-pick', 24, 24, [p => { for (let i = 0; i < 18; i++) p.r(12 - 3 - i * .45, 4 + i, 6 + i * .9, 1, i % 5 === 4 ? '#8a1428' : '#c8283f'); p.r(8, 2, 8, 3, '#ffd040') }])
    canvas(s, 'xu-cape', 60, 30, p => { for (let i = 0; i < 56; i++) p.r(2 + i, 4 + Math.abs(i - 28) * .32, 1, 11 + Math.sin(i * .7) * 2.4, i % 8 < 2 ? '#8a1428' : '#c8283f'); p.r(24, 3, 9, 3, '#ffd040') })
    // A metronome? No: a walking amplifier, a mask with wings, a falling chandelier.
    sheet(s, 'xu-amp', 28, 28, [0, 1].map(k => (p: Pen) => p.r(2, 1, 24, 21, '#2a2024').r(4, 3, 20, 4, '#c8a04a').disc(14, 14, 6, '#5a4a44').disc(14, 14, 2.5 + k, '#1c1418').r(6, 4, 2, 2, '#e83a3a').r(8, 22, 4, 5, '#6a4a34').r(16, 22, 4, 5, '#6a4a34')))
    sheet(s, 'xu-mask', 34, 24, [0, 1].map(k => (p: Pen) => p.disc(17, 11, 8, '#f4ecd8').r(12, 8, 4, 4, INK).r(19, 8, 4, 4, INK).line(13, 16, 21, 16, k ? '#c8283f' : INK, 2).line(9, 11, 1, k ? 3 : 18, '#c8a04a', 4).line(25, 11, 33, k ? 3 : 18, '#c8a04a', 4)))
    sheet(s, 'xu-lamp', 36, 32, [0, 1].map(k => (p: Pen) => { p.r(17, 0, 2, 10, '#c8a04a').disc(18, 14, 5, '#c8a04a').line(4, 20, 32, 20, '#c8a04a', 3); for (let i = 0; i < 5; i++) p.r(4 + i * 7, 12 - (k ? i % 2 : 0), 2, 7, '#f4ecd8').disc(5 + i * 7, 10, 1.6, '#ffb03a'); for (let i = 0; i < 6; i++) p.r(6 + i * 5, 23, 2, 6 - Math.abs(i - 2.5), '#c8e8f8') }))
    sheet(s, 'xu-siren', 60, 66, [0, 1].map(k => (p: Pen) => { p.disc(30, 58, 22, '#4a4058').disc(14, 60, 13, '#4a4058').line(30, 26, 26, 46, '#5ac8a8', 12).line(26, 46, 46, 50, '#5ac8a8', 8).line(46, 50, 56, 40, '#5ac8a8', 4).disc(30, 13, 7, '#f0d0b0').line(24, 8, 18, 30, '#e8a03a', 5).line(36, 8, 40, 24, '#e8a03a', 4).r(27, 12, 2, 2, INK).r(32, 12, 2, 2, INK).r(28, 16, 5, k ? 4 : 1, '#a81c34').line(34, 24, 46, k ? 14 : 20, '#f0d0b0', 3) }))
    sheet(s, 'xu-note', 12, 14, [p => p.disc(4, 11, 3, '#ffe0a0').r(6, 2, 2, 9, '#ffe0a0').line(7, 2, 11, 5, '#ffe0a0', 2)])
    const face = (p: Pen, x: number, y: number, r: number, open: number, soft: boolean) => { const c = soft ? '#a88ab0' : '#6a5878', d = '#8a7898'; p.disc(x, y, r, c).disc(x - r * .3, y - r * .3, r * .55, d).r(x - r * .75, y - r * .25, r * .5, r * .28, '#ffd040').r(x + r * .2, y - r * .25, r * .5, r * .28, '#ffd040').r(x - r * .56, y - r * .2, r * .16, r * .2, INK).r(x + r * .4, y - r * .2, r * .16, r * .2, INK).r(x - r * .5, y + r * .3, r, 3 + open, INK).r(x - r * .8, y - r * 1.15, r * 1.6, r * .3, '#ffd040'); for (const i of [-.8, -.12, .56]) p.r(x + r * i, y - r * 1.5, r * .24, r * .5, '#ffd040') }
    sheet(s, 'xu-chaser', 110, 150, [0, 1].map(k => (p: Pen) => { p.g.globalAlpha = .9; for (let i = 0; i < 60; i++) p.disc(18 + hash(i, 2021) * 50, 10 + hash(i, 2022) * 132, 12, '#1c0a24'); p.g.globalAlpha = 1; face(p, 60, 66, 34, k * 10, false); p.line(66, 112, 100, 104 + k * 8, '#6a5878', 12).disc(100, 104 + k * 8, 9, '#8a7898') }))
    sheet(s, 'xu-dancer', 40, 58, [0, 1].map(k => (p: Pen) => p.r(2, 2, 36, 3, '#ffd0e0').line(20, 5, k ? 14 : 26, 12, '#f0d0b0', 2).disc(20, 16, 4, '#f0d0b0').disc(20, 11, 2.5, '#4a2a24').r(17, 20, 6, 9, '#ff9ac0').line(k ? 6 : 3, 31, k ? 34 : 37, k ? 31 : 29, '#ffc8dc', 5).line(20, 33, 20, 56, '#f0d0b0', 2).line(20, 36, k ? 32 : 9, 44, '#f0d0b0', 2)))
    sheet(s, 'xu-vent', 36, 10, [p => { p.r(0, 0, 36, 10, '#4a4048'); for (let i = 0; i < 6; i++) p.r(3 + i * 5.4, 2, 3, 6, INK); p.r(0, 0, 36, 1, '#8a7a88') }])
    sheet(s, 'xu-ship', 120, 96, [0, 1].map(k => (p: Pen) => { p.r(4, 62, 112, 7, '#a86a3a').r(4, 62, 112, 2, '#d89a5a'); for (let i = 0; i < 22; i++) p.r(8 + i * .9, 69 + i, 104 - i * 1.8, 1, i % 7 === 6 ? '#5a3420' : '#7a4a2a'); p.r(58, 2, 4, 60, '#5a3420').line(116, 62, 119, 50, '#7a4a2a', 4); if (k) for (let i = 0; i < 40; i++) p.r(63, 8 + i, 10 + Math.sin(i / 40 * 3.14) * 32, 1, i % 10 < 5 ? '#f4ecd8' : '#c8283f'); else p.r(40, 8, 40, 6, '#f4ecd8') }))
    sheet(s, 'xu-rock', 22, 20, [0, 1].map(k => (p: Pen) => p.disc(11, 11, 8, '#6a5878').disc(8 + k * 2, 8, 4, '#9a88a8')))
    // The king himself: body in stone, face that can be hurt.
    sheet(s, 'xu-kingbody', 120, 148, [0, 1].map(k => (p: Pen) => { p.r(24, 70, 72, 60, '#4a3c58').disc(28, 78, 18, '#5a4a6a').disc(92, 78, 18, '#5a4a6a').r(30, 124, 22, 24, '#3a2e46').r(68, 124, 22, 24, '#3a2e46').line(24, 84, 10, k ? 60 : 116, '#5a4a6a', 13).disc(10, k ? 56 : 120, 10, '#6a5878').line(98, 84, 110, 116, '#5a4a6a', 13).disc(110, 120, 10, '#6a5878'); for (let i = 0; i < 9; i++) p.r(34 + hash(i, 2031) * 48, 80 + hash(i, 2032) * 40, 8, 3, '#3a2e46'); face(p, 60, 44, 28, k * 8, true) }))
    const props: Record<string, [number, number, (p: Pen) => void]> = {
      piano: [72, 60, p => { p.line(12, 22, 58, 2, '#1c1418', 5).r(6, 22, 60, 14, '#1c1418').r(6, 22, 60, 2, '#6a4a44').r(2, 34, 26, 5, '#f4ecd8'); for (let i = 0; i < 7; i++) p.r(4 + i * 3.4, 34, 2, 3, INK); p.r(9, 39, 4, 21, '#1c1418').r(58, 36, 4, 24, '#1c1418') }],
      curtain: [80, 116, p => { p.r(0, 2, 80, 9, '#c8a04a'); for (let i = 0; i < 9; i++) { const h = 100 - Math.abs(i - 4) * -2; p.r(i < 4 ? i * 6 : 44 + (i - 4) * 7, 11, 6, h, i % 2 ? '#8a1428' : '#c8283f') } }],
      guitar: [30, 70, p => p.line(15, 6, 15, 44, '#7a4a2a', 3).disc(15, 50, 9, '#c8283f').disc(15, 60, 11, '#c8283f').disc(15, 56, 3, INK).r(10, 0, 10, 8, '#1c1418').r(13, 62, 5, 3, '#c8c8d0')],
      cell: [60, 60, p => { p.r(0, 0, 60, 60, '#3a3440').r(8, 8, 44, 52, INK); for (let i = 0; i < 6; i++) p.r(11 + i * 7.4, 8, 3, 52, '#8a8490'); p.r(8, 30, 44, 3, '#8a8490') }],
    }
    for (const k in props) sheet(s, 'prop-xu-' + k, props[k][0], props[k][1], [props[k][2]])
    const ps: Record<string, (p: Pen) => void> = {
      power: p => { p.r(0, 0, 20, 20, '#14142a').line(13, 1, 6, 10, '#ffe84a', 3).line(6, 10, 13, 10, '#ffe84a', 3).line(13, 10, 7, 19, '#ffe84a', 3) },
      fight: p => { p.r(0, 0, 20, 20, '#5a7a9a').disc(10, 13, 6, '#8a8a8a').r(8, 3, 4, 8, '#e8b88a').r(6, 3, 8, 4, '#e8b88a') },
      streets: p => { p.r(0, 0, 20, 20, '#1c1c34').r(2, 6, 5, 14, '#3a3a5a').r(13, 4, 5, 16, '#3a3a5a').r(9, 8, 2, 12, '#8a8a9a').disc(10, 7, 3, '#ffe08a') },
      thorns: p => { p.r(0, 0, 20, 20, '#3a1c2a').line(2, 17, 18, 3, '#5a8a4a', 2).line(7, 13, 5, 9, '#5a8a4a').line(12, 8, 14, 12, '#5a8a4a').disc(15, 5, 3, '#e83a5a') },
      rain: p => { p.r(0, 0, 20, 20, '#4a5a7a'); for (let i = 0; i < 9; i++) p.line(2 + i * 2, 1 + (i % 3) * 3, 1 + i * 2, 5 + (i % 3) * 3, '#c8e0ff'); p.line(4, 16, 16, 16, '#e8b88a', 4) },
      winter: p => { p.r(0, 0, 20, 20, '#c8d4e4').line(10, 19, 10, 6, '#3a3444', 2).line(10, 12, 4, 7, '#3a3444').line(10, 10, 16, 5, '#3a3444').r(0, 17, 20, 3, '#fff') },
      poets: p => { p.r(0, 0, 20, 20, '#8a7a5a').r(4, 5, 12, 10, '#f4ecd0').line(15, 3, 8, 13, '#3a3a5a', 2).r(6, 13, 5, 1, INK) },
      madness: p => { p.r(0, 0, 20, 20, '#c8283f').disc(10, 10, 7, '#1c1418').disc(10, 10, 2, '#ffd040').line(2, 3, 6, 7, '#ffd040', 2).line(18, 3, 14, 7, '#ffd040', 2) },
      origami: p => { p.r(0, 0, 20, 20, '#e8a04a').line(3, 14, 10, 6, '#fff', 4).line(10, 6, 17, 14, '#f4dcc0', 4).line(10, 6, 14, 2, '#fff', 2) },
      messiahs: p => { p.r(0, 0, 20, 20, '#2a1c1c').disc(10, 7, 6, '#ffb03a').disc(10, 7, 4, '#2a1c1c').r(8, 7, 4, 13, '#8a6a5a') },
    }
    for (const k in ps) poster(s, 'xu-' + k, ps[k])
  },
  terrain(p, d, ox, CW) {
    ground(p, d, ox, CW, {
      block(p, x, y, bx, dy, k) { const v = hash(Math.floor((bx + Math.floor(dy / 16) * 12) / 24), Math.floor(dy / 16) + k * 7) * 22, f = Math.max(.35, 1 - dy / 170); p.r(x, y, 8, 8, `rgb(${Math.round((92 + v) * f)},${Math.round((58 + v) * f)},${Math.round((82 + v) * f)})`); if (dy % 16 === 8) p.r(x, y + 6, 8, 2, `rgb(${48 * f},${28 * f},${44 * f})`); if ((bx + Math.floor(dy / 16) * 8) % 24 === 0) p.r(x, y, 2, 8, `rgb(${48 * f},${28 * f},${44 * f})`) },
      cap(p, x, y, bx) { p.r(x, y, 8, 6, '#a81c34').r(x, y, 8, 2, '#e8506a').r(x, y + 6, 8, 1, '#ffd040'); if (bx % 16 === 0) p.r(x + 3, y + 7, 2, 3, '#ffd040') },
      slab(p, x, y, w) { p.r(x, y, w, 7, '#7a4a2a').r(x, y, w, 2, '#d89a5a') },
    })
  },
  songs: {
    opera: song({ bar: 8, lv: [.02, 0], kick: 'X.x.X.x.', snare: '..X...X.', hat: 'x.x.x.x.', loud: true, low: [[36, 36, 43, 36, 48, 36, 47, 43], [32, 32, 39, 32, 44, 32, 43, 39], [34, 34, 41, 34, 46, 34, 44, 41], [31, 31, 38, 31, 43, 35, 38, 41]], lead: [[72, 75, 79, 75, 84, 79, 75, 79], [72, 75, 80, 75, 84, 80, 75, 72], [74, 77, 82, 77, 86, 82, 77, 74], [71, 74, 79, 77, 83, 79, 74, 71]], vol: .11, long: 1.2 }),
    giant1: song({ bar: 8, kick: 'X...X...', snare: '..X...X.', hat: 'x.x.x.x.', loud: true, low: [[36, _, 36, 38, 39, _, 38, _], [36, _, 36, 42, 41, _, 39, 38]], lead: [[72, _, 75, _, 78, _, 77, 74]], vol: .1 }),
    giant2: song({ bar: 8, kick: 'XxXxXxXx', snare: '..X...X.', hat: 'xxxxxxxx', loud: true, low: [[36, 36, 36, 38, 39, 39, 38, 35], [36, 36, 36, 42, 41, 41, 39, 35]], lead: [[84, 79, 75, 79, 86, 80, 77, 80], [87, 84, 79, 75, 83, 80, 77, 74]], vol: .1 }),
    giant3: song({ bar: 8, kick: 'XXXXXXXX', snare: '.X.X.X.X', hat: 'XxXxXxXx', loud: true, low: [[36, 36, 36, 36, 44, 44, 43, 43], [41, 41, 41, 41, 42, 42, 43, 35]], lead: [[87, 84, 79, 84, 91, 87, 84, 79], [92, 89, 84, 80, 95, 92, 89, 83]], vol: .1 }),
  },
  rules: s => new Cape(s),
  help(s) { audio.sfx.jump(); s.inv = 6; s.p.setVelocityY(-420); s.pop(s.p.x, s.p.y - 30, 'ΑΥΛΑΙΑ!', '#ffd87a') },
}

const SIREN = 34, KING = [57, 84] as const, DANCE = [95.5, 101, 106.5] as const, PIT = [114, 122] as const, SEA = [127, 149] as const, BLOW = [161, 168] as const
class Cape implements Rules {
  on = false; img: Phaser.GameObjects.Image; siren: Phaser.GameObjects.Sprite; king: Phaser.GameObjects.Sprite; chase = 0; run = false; won = false; dance: Spr[]; ship: Spr; sail = false; air: Phaser.GameObjects.Graphics; f?: Fight; blow = [false, false]; armed = false
  constructor(public s: StageScene) {
    const solid = (k: Spr) => { s.platform(k); s.physics.add.collider(s.p, k); return k }
    this.img = s.add.image(0, 0, 'xu-cape').setDepth(4.6).setVisible(false); this.siren = s.add.sprite(SIREN * T, 23 * T, 'xu-siren').setDepth(1.4); this.king = s.add.sprite(-300, 17 * T - 74, 'xu-chaser').setDepth(4.2).setVisible(false)
    this.dance = DANCE.map(x => { const k = solid(s.physics.add.sprite(x * T, 16 * T, 'xu-dancer').setDepth(2) as Spr); k.body.setSize(36, 8).setOffset(2, 1); return k })
    this.ship = solid(s.physics.add.sprite((SEA[0] + 4) * T, 18 * T, 'xu-ship').setDepth(2) as Spr); this.ship.body.setSize(112, 12).setOffset(4, 62)
    s.add.image(118 * T, 23 * T - 4, 'xu-vent').setDepth(1.5); for (const x of BLOW) s.add.image(x * T, 17 * T - 4, 'xu-vent').setDepth(1.5); this.air = s.add.graphics().setDepth(1.3)
  }
  sound() { audio.sfx.throw() }
  stands() { const b = this.s.p.body; return b.touching.down || b.blocked.down }
  aboard() { const p = this.s.p; return this.stands() && Math.abs(p.body.bottom - this.ship.body.top) < 6 && Math.abs(p.x - this.ship.x) < 62 }
  use() {
    const { s } = this, p = s.p; s.bassCd = .18; this.sound(); if (this.aboard()) { this.sail = !this.sail; s.pop(p.x, p.y - 24, this.sail ? 'ΠΑΝΙΑ ΑΝΟΙΧΤΑ' : 'ΜΑΖΕΨΕ ΤΑ', '#ffe0a0'); return }
    if (this.stands()) { p.setVelocityY(-170); this.on = true } else this.on = !this.on
  }
  placed() { this.on = false; this.sail = false; this.stop(); this.ship.body.reset((SEA[0] + 4) * T, 18 * T) }
  stop() { this.run = false; this.king.setVisible(false).setX(-300) }
  locked(i: number) { return i === 1 ? !this.won : false }
  /** Columns of rising air: x, half width, top and bottom in pixels. */
  winds() { const w: [number, number, number, number][] = [[SIREN * T, 44, 7 * T, 23 * T], [118 * T, 20, 11 * T, 23 * T]]; if (this.s.clock % 3.2 < 2) w.push([DANCE[1] * T, 20, 8.6 * T, 24 * T]); BLOW.forEach((x, i) => { if (Math.floor(this.s.clock / 3.6) % 2 === i) w.push([x * T, 20, 17 * T - 112, 17 * T]) }); return w }
  update(dt: number) {
    const { s } = this, p = s.p, v = p.body.velocity; if (this.stands() && v.y >= 0 || s.busy) this.on = false
    this.air.clear(); for (const [x, w, top, bot] of this.winds()) if (Math.abs(x - p.x) < 330) for (let i = 0; i < 9; i++) { const u = (s.clock * .8 + i / 9) % 1, y = bot - (bot - top) * u; this.air.fillStyle(0xffe8c8, .5 * (1 - u)).fillRect(x + Math.sin(i * 4 + u * 5) * w * .7, y, 2, 9) }
    this.img.setVisible(this.on).setPosition(p.x, p.y - 15 + Math.sin(s.clock * 9)).setScale(1, .9 + Math.sin(s.clock * 11) * .12)
    if (this.on) { const w = this.winds().some(([x, h, top, bot]) => Math.abs(p.x - x) < h && p.y > top && p.y < bot + 8); p.setVelocityY(w ? Math.max(-165, v.y - 1900 * dt) : Math.min(v.y, 42)) }
    this.siren.setFrame(Math.floor(s.clock * 1.5) % 2)
    // The king runs after whoever enters his hall, a little faster every second.
    if (!this.won && !this.run && !s.busy && s.hasBass && p.x > (KING[0] + 1) * T && p.x < (KING[0] + 5) * T && this.armed) { this.run = true; this.armed = false; this.chase = 0; this.king.setVisible(true).setX((KING[0] - 9) * T); audio.sfx.scream(); s.cameras.main.shake(300, .005) }
    if (this.run) { this.chase += dt; const k = this.king; k.x += Math.min(122, 74 + this.chase * 12) * dt; k.setFrame(Math.floor(s.clock * (3 + this.chase)) % 2); if (p.x > (KING[1] + 1) * T) { this.stop(); this.won = true; audio.sfx.record(); s.pop(p.x, p.y - 30, 'ΤΟΥ ΞΕΦΥΓΕΣ', '#ffd87a') } else if (Math.abs(p.x - k.x) < 44 && !s.busy) { s.hurtPlayer(k.x); this.stop(); s.pop(p.x, p.y - 30, 'ΞΑΝΑ ΑΠΟ ΤΗΝ ΑΡΧΗ', '#ffb0b0') } } if (p.x < KING[0] * T) this.armed = true
    for (const [i, k] of this.dance.entries()) { const x = DANCE[i] * T + Math.sin(s.clock * 1.1 + i * 2) * 22, y = 15.6 * T + Math.cos(s.clock * 1.7 + i) * 8, dx = x - k.x, dy = y - k.y, up = this.stands() && Math.abs(p.body.bottom - k.body.top) < 6 && Math.abs(p.x - k.x) < 26; k.body.reset(x, y); k.setFrame(Math.floor(s.clock * 3 + i) % 2); if (up) { p.x += dx; p.y += dy } }
    const S = this.ship, a = this.aboard(), end = (SEA[1] - 4) * T, nx = Math.min(end, Math.max((SEA[0] + 4) * T, S.x + (this.sail && a ? 74 : a || p.x > SEA[1] * T || S.x < (SEA[0] + 4.2) * T || p.y < 16 * T && p.x > SEA[0] * T ? 0 : -110) * dt)), ny = 18 * T + Math.sin(s.clock * 1.5) * 5, dx = nx - S.x, dy = ny - S.y; S.body.reset(nx, ny); S.setFrame(this.sail ? 1 : 0).setAngle(Math.sin(s.clock * 1.2) * 1.5); if (a) { p.x += dx; p.y += dy } else if (p.x < SEA[0] * T) this.sail = false
  }
  song() { return this.s.bossState === 'fight' ? 'giant' + ((this.s.boss?.phase ?? 0) + 1) : 'opera' }
  startBoss() { this.f = new Fight(this.s, 'xu-kingbody', 60, 74, 146); this.f.spr.setX(183 * T) }
  resetBoss() { const f = this.f!; f.again(); f.spr.body.reset(183 * T, f.floor - 73) }
  bossStep(step: number, bar: number) {
    const f = this.f!, { s } = this, b = f.b; if (s.busy || f.wait > 0) return
    if (step === 0 && bar % 2 === 0) { f.t = 0; f.state = 'slam'; for (let i = 0; i < 1 + b.phase; i++) throwAt(s, 'xu-rock', 'wave', b.s.x - 46 - i * 26, f.floor - 9, -(104 + b.phase * 12), 0, 14, 13, 4); audio.sfx.slam(); s.cameras.main.shake(130, .005) }
    if (step === 4 && b.phase > 0 && bar % 2) throwAt(s, 'xu-rock', 'drop', s.p.x, f.floor - 176, 0, 0, 14, 13)
  }
  updateBoss(dt: number) {
    const f = this.f!, { s } = this, b = f.b, k = b.s, X = 183 * T + Math.sin(s.clock * .5) * 26, top = f.floor - 146; k.setVelocity(0, 0).setPosition(X, f.floor - 73).setFrame(f.state === 'slam' && f.t < .35 ? 1 : 0)
    // Only the face can be hurt, and it is higher than any jump: take the wind.
    for (const o of s.shots.getChildren().slice() as Spr[]) if (o.active && Math.abs(o.x - X) < 54 && o.y > top - 8 && o.y < top + 78) { s.killShot(o); f.hit(2) }
    f.tick(dt, false)
  }
}

export const xouridas: StageData = {
  id: 'xouridas', editor: 'Θοδωρής Ξουρίδας', title: 'ΔΕΝ ΕΤΥΧΕ, ΠΕΤΥΧΕ', mod, five: 'Πέντε από το «10+1» του για τους Savatage',
  width: 192, height: 28, sea: 26, start: [5, 15],
  skin: { walker: 'xu-amp', gull: 'xu-mask', quant: 'xu-lamp', heavy: 'xu-lamp', npc: 'xu-ed', power: 'xu-pick', terrain: 'own', sky: 'xu-sky', far: 'xu-far', mid: 'xu-mid', sea: 'xu-sea', clouds: 'xu-clouds', cloudTint: 0xffffff, rain: false },
  power: { kind: 'own', button: 'ΜΠΕΡΤΑ', found: 'Η ΜΠΕΡΤΑ!' }, assist: 'ΑΥΛΑΙΑ',
  solids: [[0, 17, 24, 11], [44, 17, 48, 11], [65, 15.5, 2, 2], [72, 15, 2, 2], [79, 15.5, 2, 2], [110, 17, 4, 11], [114, 23, 8, 5], [122, 17, 5, 11], [149, 17, 43, 11]],
  slabs: [], breaks: [], rivers: [], dice: [],
  enemies: [{ type: 'walker', x: 18, y: 17 }, { type: 'gull', x: 28, y: 6 }, { type: 'walker', x: 49, y: 17 }, { type: 'quant', x: 54, y: 8 }, { type: 'gull', x: 98, y: 6 }, { type: 'walker', x: 90, y: 17 }, { type: 'gull', x: 139, y: 7 }, { type: 'walker', x: 153, y: 17 }],
  records: [
    { x: 34, y: 8.4, cover: 'xu-sirens', real: 'Savatage · Sirens' }, { x: 87.5, y: 15.4, cover: 'xu-king', real: 'Savatage · Hall Of The Mountain King' }, { x: 101, y: 9.4, cover: 'xu-ballet', real: 'Savatage · Gutter Ballet' },
    { x: 116, y: 21.6, cover: 'xu-dungeon', real: 'Savatage · The Dungeons Are Calling' }, { x: 139, y: 14, cover: 'xu-wake', real: 'Savatage · The Wake Of Magellan' },
  ],
  hearts: [[22, 16], [46, 16], [56, 16], [89, 16], [112.4, 16], [124.4, 16], [151, 16], [157, 16]],
  checkpoints: [[45.2, 17], [55.4, 17], [90.6, 17], [111, 17], [123.2, 17], [150.2, 17]],
  signs: [
    { x: 7.5, y: 17, text: 'Εικοστή δεύτερη στη λίστα. Σηκώνεται η αυλαία.' }, { x: 20.4, y: 17, text: 'Στον αέρα, άνοιξε τη ΜΠΕΡΤΑ. Ο άνεμος σε ανεβάζει.' }, { x: 57.4 - .6, y: 17, text: 'Στην αίθουσα του βασιλιά, τρέξε.' }, { x: 88.8 - 3, y: 17, text: 'Ένας από εσάς ξέφυγε.' },
    { x: 91.4 - .2, y: 17, text: 'Μπαλέτο πάνω από την υδρορροή.' }, { x: 113 - 2.8, y: 17, text: 'Τα μπουντρούμια φωνάζουν. Έχουν και εξαερισμό.' }, { x: 125.6, y: 17, text: 'Στο κατάστρωμα, η ΜΠΕΡΤΑ γίνεται πανί.' }, { x: 155, y: 17, text: 'Το πρόσωπό του είναι ψηλά. Ο άνεμος αλλάζει θέση.' },
  ],
  // Verbatim from the profile's articles: the «10+1» on Savatage's title tracks, reviews and live reports.
  posters: [
    { x: 11, y: 17, art: 'xu-power', artist: 'Savatage', album: 'Power Of The Night', quote: 'τραγουδάρες υπάρχουν.' }, { x: 15.6, y: 17, art: 'xu-fight', artist: 'Savatage', album: 'Fight For The Rock', quote: 'Εμπορικό, εύπεπτο, άνευρο και όλα αυτά τα ωραία κλισέ' },
    { x: 47.4, y: 17, art: 'xu-streets', artist: 'Savatage', album: 'Streets: A Rock Opera', quote: 'πραγματοποιεί κατάθεση ψυχής, σε ένα άτυπο last dance' }, { x: 51.8, y: 17, art: 'xu-thorns', artist: 'Savatage', album: 'Edge Of Thorns', quote: 'την απίστευτη ριφάρα στο μέσο πριν τις σολάρες.' },
    { x: 53.6 + .2, y: 17, art: 'xu-rain', artist: 'Savatage', album: 'Handful Of Rain', quote: 'στιγμές που άντεξαν τη δοκιμασία του χρόνου' }, { x: 84, y: 17, art: 'xu-winter', artist: 'Savatage', album: 'Dead Winter Dead', quote: 'με το διπλό dead είναι τόσο ξεκάθαρος και δηλωτικός' },
    { x: 111.8, y: 17, art: 'xu-poets', artist: 'Savatage', album: 'Poets And Madmen', quote: 'έκλεισε ήδη ένα τέταρτο του αιώνα από την κυκλοφορία του.' }, { x: 124.4 - .6, y: 17, art: 'xu-madness', artist: 'Savatage', album: 'Madness Reigns From The Gutter (1990)', quote: 'η φάση είναι ξανά τούμπανο.' },
    { x: 152, y: 17, art: 'xu-origami', artist: 'Uriah Heep', album: 'Sonic Origami', quote: 'με το "Sonic Origami" να έχει μπαγιατέψει κάπως' }, { x: 153.6, y: 17, art: 'xu-messiahs', artist: 'Ashes Of Ares', album: 'New Messiahs', quote: 'Η πεντάδα φαινόταν αρκετά δεμένη' },
  ],
  props: [{ x: 3, y: 17, kind: 'xu-curtain' }, { x: 13.4 + 4.6, y: 17, kind: 'xu-guitar' }, { x: 49.6, y: 17, kind: 'xu-piano' }, { x: 119.6, y: 23, kind: 'xu-cell' }, { x: 189, y: 17, kind: 'xu-curtain' }],
  skies: [], chaos: ['ENCORE!', 'ΣΟΛΑΡΑ', 'ΤΟΥΜΠΑΝΟ'], carvings: [], cave: [0, 0], bass: [13, 15.8],
  boss: { x0: 156, x1: 191, floor: 17, name: 'Ο ΒΑΣΙΛΙΑΣ ΤΟΥ ΒΟΥΝΟΥ', kind: 'own', acts: ['ΔΕΥΤΕΡΗ ΠΡΑΞΗ', 'ΤΡΙΤΗ ΠΡΑΞΗ'] },
  // No bio on the profile: lines from the articles.
  ending: ['«Για να είμαστε πιο ακριβείς βέβαια, μάλλον δεν έτυχε, αλλά πέτυχε.»', '«Τζαστ ε μενανζερί.»', '«κόσμημα για την μουσική που αγαπάμε.»'],
}
