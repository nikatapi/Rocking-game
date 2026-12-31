// Plays the Kouroudis stage with a player's keys only: cloths, looms, pins, still water, the bug, and all five records.
import { bot } from './bot.mjs'
await bot('kouroudis', k => {
  const { s, T, f, walk, hop, jump, fly, tap, set, X, foot, ground, until, pass, got } = k, r = s.rules
  const face = d => { if (s.face === d) return; set(d > 0 ? 'right' : 'left', true); f(2); k.stop(); f(4) }
  const cast = (d = 1) => { face(d); until(() => s.bassCd <= 0, 40); tap(); f(16) }
  /** Up off the cloth, then steer. */
  const spring = x => { cast(X() > 52 && X() < 58 ? 1 : s.face); jump(); fly(x) }
  walk(13.2); if (!s.hasBass) throw new Error('no shuttle')
  pass('gap', () => { walk(23.2); cast(); walk(28.6); hop(34.6) }, () => X() > 33 && foot() < 17.4)
  pass('prey', () => { walk(38.6); cast(); walk(39.4); jump(); fly(40) }, got(0))
  pass('vault', () => { walk(50.6); cast(); walk(50.4); jump(); until(() => foot() < 10.4, 60); fly(55); until(ground, 90); walk(55) }, got(1))
  pass('vault out', () => { cast(); jump(); until(() => foot() < 10.4, 60); fly(60) }, () => X() > 58.4)
  pass('loom', () => { walk(67); cast(); f(50) }, () => r.gates[0].on === 1)
  pass('loom 2', () => { walk(80.6); if (!(r.gates[1].on & 1)) { cast(); f(20) } until(() => s.bassCd <= 0, 40); r.t && until(() => r.t <= 0, 300); face(1); jump(); until(() => 17 - foot() > 2.7, 60); tap(); f(60) }, () => r.gates[1].on === 3)
  pass('lips', () => { walk(89.4); hop(91.4); if (foot() > 14.4) return; until(() => s.clock % 3 < .3, 220); jump(); fly(92.5) }, got(2))
  pass('pin 1', () => { walk(111.6 > X() && X() < 102 ? 102.2 : 111.4); if (X() < 103) { cast(); walk(106.8); hop(111.6) } cast(); walk(111.8); jump(); until(() => foot() < 10.6, 60); fly(115) }, () => r.next >= 1)
  pass('pin 2', () => { walk(111.4 ); until(ground, 90); walk(110.8); cast(-1); walk(107.4); hop(106.5); if (r.next < 2) return; walk(108); hop(111.6) }, () => r.next >= 2 && X() > 109.6 && ground())
  pass('window', () => { if (X() < 113) { cast(); walk(111.8); jump(); until(() => foot() < 10.6, 60); fly(115) } walk(119.5); until(ground, 90); walk(123) }, got(3))
  k.aim = false; pass('water', () => { walk(125.2); cast(); walk(130.6); jump(); until(() => s.p.body.velocity.y > 60 && foot() > 13.2 && X() > 134 || foot() > 16.4, 90, () => k.steer(140)); tap(); f(8); k.stop(); until(ground, 40); f(4); walk(137); f(4); walk(Math.min(143, (r.k.x + r.w) / T - .5)); hop(145.6) }, () => X() > 144 && foot() < 17.4)
  if (!got(4)()) throw new Error('water record'); k.aim = true
  walk(154)
  k.fight(b => {
    k.aim = false; const x = X(), bx = b.s.x / T, d = bx - x, open = r.f.open > 0, near = s.hazards.find(h => Math.abs(h.s.x - s.p.x) < 44 && h.kind === 'wave'), q = s.hazards.find(h => h.kind === 'quant' && Math.abs(h.s.x - s.p.x) < 28), air = b.s.y < 17 * T - 42
    k.fire = open && Math.sign(d) === s.face; if (open) { Math.sign(d) === s.face ? k.stop() : k.steer(bx); return }
    if (near && ground()) { set('jump', false); set('jump', true) } else if (!near && ground()) set('jump', false)
    const away = d > 0 ? x - 4 : x + 4, room = away > 157.5 && away < 189
    if (q) k.steer(q.s.x >= s.p.x ? x - 3 : x + 3); else if (Math.abs(d) < 3.4) { if (room) k.steer(away); else { k.steer(bx); set('jump', true) } } else if (Math.abs(d) > 5.4 || Math.sign(d) !== s.face) k.steer(bx); else k.stop()
    if (Math.abs(d) < 6 && Math.abs(d) > 1.5 && Math.sign(d) === s.face && s.bassCd <= 0 && r.calm <= 0 && r.f.wait <= 0 && Math.abs(s.p.body.bottom - 4 - b.s.y) < 26) k.tap()
  })
})
