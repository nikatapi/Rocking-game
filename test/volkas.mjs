// Plays Volkas's stage with a player's keys only: moths frozen into steps, and all five records.
import { bot } from './bot.mjs'
await bot('volkas', k => {
  const { s, T, f, walk, hop, leap, fly, tap, set, stop, X, foot, ground, until, pass, got } = k, r = s.rules
  /** Faces moth i and takes the picture once it is where `ok` wants it. */
  const snap = (i, ok) => { const m = r.moths[i]; until(() => !m.on && s.bassCd <= 0, 260); s.face = m.s.x > s.p.x ? 1 : -1; until(() => ok(m.s.x / T, m.s.y / T), 330); s.face = m.s.x > s.p.x ? 1 : -1; tap(); f(2); return m.shot }
  walk(15); if (!s.hasBass) throw new Error('no camera')
  pass('first moth', () => { walk(26.5); const p = snap(0, x => x > 32.2 && x < 33.4); leap(26.8, p.x / T, 4); hop(39.4) }, () => X() > 37.8 && foot() < 17.3)
  pass('chamber', () => { walk(47.6); let p = snap(1, (x, y) => y < 14.2 && y > 13.2); hop(p.x / T); s.face = 1; p = snap(2, (x, y) => y < 10.9 && y > 9.8); hop(p.x / T); hop(58) }, got(0))
  pass('down', () => { walk(62); until(ground) }, () => foot() > 16.8)
  pass('eyes', () => { for (const [i, x] of [[0, 62.6], [1, 67.4], [2, 72.6]]) { walk(x); s.face = 1; until(() => s.bassCd <= 0); tap(); f(4) } walk(80) }, got(1))
  pass('goodbye', () => { walk(89); s.face = 1; until(() => s.bassCd <= 0); f(20); tap(); f(2); const o = s.pickups.find(q => q.kind === 'record' && q.i === 3); if (o) walk(o.s.x / T, 150) }, got(3))
  pass('tracks', () => { walk(101.5); const p = snap(3, x => x > 106.4 && x < 108); leap(101.8, p.x / T, 4); hop(112) }, () => X() > 110.8 && foot() < 15.3)
  pass('station', () => { until(ground); if (X() < 110) { walk(101.5); const p = snap(3, x => x > 106.4 && x < 108); leap(101.8, p.x / T, 4); hop(112) } walk(112); const p = snap(4, (x, y) => y < 12.4 && y > 11.2); hop(p.x / T); until(ground); set('jump', false); k.jump(); f(40) }, got(2))
  pass('far bank', () => { until(ground); if (X() < 110) { walk(101.5); const p = snap(3, x => x > 106.4 && x < 108); leap(101.8, p.x / T, 4); hop(112) } if (foot() > 14.8) { walk(112); const p = snap(4, (x, y) => y < 14.6 && y > 13); hop(p.x / T) } s.face = 1; const q = snap(5, x => x > 121.6 && x < 124); set('right', true); f(3); k.jump(); fly(q.x / T); hop(130.5) }, () => X() > 128.8 && foot() < 17.3)
  pass('school', () => { walk(138); s.face = 1; until(() => s.bassCd <= 0); tap(); hop(141); k.jump(); f(40) }, got(4))
  walk(148)
  k.fight(b => {
    // Keep a lunge away, jump what rolls in, and flash while he looks.
    const x = X(), bx = b.s.x / T, side = Math.sign(bx - x) || 1, far = Math.abs(bx - x), st = r.f.state, w = s.hazards.find(h => h.kind === 'wave' && Math.abs(h.s.x - s.p.x) < 44), q = s.hazards.find(h => h.kind === 'quant' && Math.abs(h.s.x - s.p.x) < 26)
    k.fire = false; k.aim = false; if (w && ground()) { set('jump', false); set('jump', true) }
    if (q) return k.steer(x + (q.s.x > s.p.x ? -3 : 3))
    if (r.f.open > 0) { if (far > 6) k.steer(bx - side * 5); else { set('left', false); set('right', false); s.face = side; k.fire = true } return }
    if (st === 'reach') { const ahead = (x - bx) * r.f.vx; if (ahead > 0 && ahead < 12) k.steer(x + r.f.vx * 4); else k.steer(x); return }
    if (st === 'look') { set('left', false); set('right', false); if (far > 9) return k.steer(bx - side * 7); s.face = side; if (s.bassCd <= 0 && ground()) k.tap(); return }
    // Waiting for the grab: on whichever side of him has more room, about seven tiles off.
    k.steer(bx > 169 ? bx - 7 : bx + 7, 10)
  })
})
