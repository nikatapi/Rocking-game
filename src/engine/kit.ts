import type Phaser from 'phaser'
import type { StageData } from '../stages/types'
import { INK, Pen, T, canvas, hash, mix, sheet } from './art'
import type { Spr, StageScene } from './StageScene'
import * as audio from './audio'

// Shared pieces for stages that bring their own art and rules.

/** Paints the ground: `block` draws an 8px cell, `cap` the surface of a column, `slab` a one-way ledge. */
export function ground(p: Pen, d: StageData, ox: number, CW: number, o: { block(p: Pen, x: number, y: number, bx: number, dy: number, k: number): void; cap?(p: Pen, x: number, y: number, bx: number): void; slab(p: Pen, x: number, y: number, w: number): void }) {
  d.solids.forEach(([sx, sy, sw, sh], k) => {
    for (let bx = sx * T; bx < (sx + sw) * T; bx += 8) {
      if (bx + 8 < ox || bx > ox + CW) continue
      for (let y = 0; y < sh * T; y += 8) o.block(p, bx - ox, sy * T + y, bx, y, k)
      if (sy) o.cap?.(p, bx - ox, sy * T, bx)
    }
  })
  for (const [x, y, w] of d.slabs) if ((x + w) * T > ox && x * T < ox + CW) o.slab(p, x * T - ox, y * T, w * T)
}
/** A repeating skyline 512 wide: `top` gives the height above the base at each column. */
export const skyline = (s: Phaser.Scene, key: string, base: string, edge: string, top: (x: number) => number, more?: (p: Pen, y: (x: number) => number) => void) =>
  canvas(s, key, 512, 256, p => { const y = (x: number) => Math.round(256 - top(x)); for (let x = 0; x < 512; x++) p.r(x, y(x), 1, 256 - y(x), base).r(x, y(x), 1, 2, edge); more?.(p, y) })
/** Rolling hills that join up at the edges. */
export const hills = (base: number, amp: number, n = 3, ph = 0) => (x: number) => base + amp * (Math.sin(x / 512 * Math.PI * 2 * n + ph) * .6 + Math.sin(x / 512 * Math.PI * 2 * (n + 2) + ph * 2) * .4)
export const pool = (s: Phaser.Scene, key: string, a: number[], b: number[], glint: string, seed: number) =>
  canvas(s, key, 512, 64, p => { for (let y = 0; y < 64; y++) p.r(0, y, 512, 1, mix(a, b, y / 64)); for (let i = 0; i < 110; i++) { const w = 4 + Math.floor(hash(i, seed) * 16); p.r(hash(i, seed + 1) * (512 - w), 2 + hash(i, seed + 2) * 58, w, 1, glint) } p.r(0, 0, 512, 1, glint) })
export const puffs = (s: Phaser.Scene, key: string, c: string, hi: string, seed: number) =>
  canvas(s, key, 480, 128, p => { for (let i = 0; i < 5; i++) { const x = 50 + i * 92, y = 34 + hash(i, seed) * 50; for (const [dx, dy, r] of [[-20, 6, 10], [0, 0, 15], [20, 5, 11]]) p.disc(x + dx, y + dy + 2, r, c).disc(x + dx, y + dy, r - 2, hi) } })
/** A rescued editor: hooded and faceless, dressed by the stage. Two frames, 40 by 42. */
export const editor = (s: Phaser.Scene, key: string, coat: string, shade: string, legs: string, more: (p: Pen, b: number) => void) => sheet(s, key, 40, 42, [0, 1].map(b => (p: Pen) => {
  p.r(14, 32, 5, 8, legs).r(21, 32, 5, 8, legs).r(12, 38, 8, 3, INK).r(20, 38, 8, 3, INK).r(11, 15 + b, 18, 18 - b, coat).r(11, 15 + b, 4, 18 - b, shade)
    .r(12, 3 + b, 16, 13, coat).r(12, 3 + b, 4, 13, shade).r(16, 7 + b, 11, 8, '#0e0a12').r(19, 10 + b, 1, 1, '#ffe2a0').r(24, 10 + b, 1, 1, '#ffe2a0'); more(p, b)
}))

/** The parts every boss shares: being hit, being touched, its bar and its end. */
export class Fight {
  /** Seconds until it next acts, and seconds it stays open to harm. */
  wait = 1.2; open = 0; state = 'idle'; t = 0; vx = 0
  constructor(public s: StageScene, key: string, public hp: number, public w: number, public h: number, x?: number) {
    const { x1, floor } = s.d.boss, b = s.physics.add.sprite(x ?? (x1 - 6) * T, floor * T - h / 2, key, 0).setDepth(3) as Spr
    b.body.setAllowGravity(false).setSize(w, h); b.setAlpha(0); s.tweens.add({ targets: b, alpha: 1, duration: 500 })
    s.boss = { s: b, arm: s.add.image(0, 0, 'dot').setVisible(false), hp, max: hp, phase: 0, stun: 0, guard: 1.2, air: false, hurt: 0, side: -1 }
  }
  get b() { return this.s.boss! }
  get spr() { return this.b.s }
  get left() { return (this.s.d.boss.x0 + 2) * T + this.w / 2 }
  get right() { return (this.s.d.boss.x1 - 1) * T - this.w / 2 }
  get floor() { return this.s.d.boss.floor * T }
  hit(n: number) { const b = this.b; b.hp -= n; b.hurt = .09; audio.sfx.hit(); this.s.burst(b.s.x, b.s.y, 0xffe2a0, 5 + n); this.s.nextAct() }
  /** Call every frame. `soft` is when discs hurt it, `safe` when touching it does no harm. False once it is beaten. */
  tick(dt: number, soft: boolean, safe = false, hurt = 1) {
    const { b, s } = this; this.wait -= dt; this.open -= dt; this.t += dt
    b.hurt > 0 ? b.s.setTintFill(0xffffff) : b.s.clearTint()
    s.physics.overlap(b.s, s.shots, (_a, o) => { const d = o as Spr; if (!d.active) return; s.killShot(d); soft ? this.hit(hurt) : audio.sfx.clink() })
    if (b.hp <= 0) { b.s.setVelocity(0, 0); s.win(); return false }
    if (!safe && !s.busy && s.physics.overlap(s.p, b.s)) s.hurtPlayer(b.s.x)
    s.drawBar(soft); return true
  }
  again() { this.wait = 1.4; this.open = 0; this.state = 'idle'; this.vx = 0; this.spr.setVelocity(0, 0).setAngle(0); this.spr.body.reset(this.right - 40, this.floor - this.h / 2) }
}
/** Something that falls or flies until it lands: `wave` runs along the floor, `tone` flies, `drop` hangs for a moment and falls. */
export function throwAt(s: StageScene, key: string, kind: 'wave' | 'tone' | 'drop', x: number, y: number, vx: number, vy: number, w: number, h: number, t = 4) {
  const o = s.physics.add.sprite(x, y, key, 0).setDepth(4).setFlipX(vx < 0) as Spr; o.body.setAllowGravity(false).setSize(w, h); o.setVelocity(vx, vy)
  s.hazards.push({ s: o, kind: kind === 'drop' ? 'quant' : kind, t: kind === 'drop' ? .55 : t }); return o
}
export { INK, T, hash, mix }

/** A tune from patterns. Each row of `low`, `lead` and `pad` is one bar, repeated in turn; drums are one mark per eighth. */
export function song(o: { bar: number; lv?: [number, number]; kick?: string; snare?: string; hat?: string; low?: (number | null)[][]; lead?: (number | null)[][]; pad?: number[][]; loud?: boolean; voice?: OscillatorType; pads?: OscillatorType; vol?: number; long?: number; late?: boolean }): audio.Song {
  return { bar: o.bar, lv: o.lv ?? [.02, 0], play(s, bar, t) {
    const L = audio.EIGHTH, n = o.low?.[bar % o.low.length][s], m = o.lead?.[bar % o.lead.length][s], c = s === 0 && o.pad?.[bar % o.pad.length], on = (x?: string) => x && x[s] !== '.' ? x[s] === 'X' ? 1 : .6 : 0
    if (on(o.kick)) audio.kick(t); if (on(o.snare)) audio.snare(t); if (on(o.hat)) audio.hat(t, .04 + .05 * on(o.hat))
    if (n) { audio.bassNote(n, t, .3, L * 1.4); if (o.loud) for (const i of [0, 7, 12]) audio.tone(audio.drive, 'sawtooth', audio.f(n + i), t, L * 1.1, .24) }
    // Late: the melody only joins every other time round.
    if (m && !(o.late && Math.floor(bar / o.lead!.length) % 2 === 0)) audio.tone(audio.musicBus, o.voice ?? 'triangle', audio.f(m), t, L * (o.long ?? 1.6), o.vol ?? .13, { vib: true, cut: 2600 })
    if (c) for (const k of c) audio.tone(audio.musicBus, o.pads ?? 'triangle', audio.f(k), t, L * o.bar * .98, .05, { atk: .12, cut: 1500 })
  } }
}
