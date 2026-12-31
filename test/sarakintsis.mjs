// Plays Sarakintsis's stage with a player's keys only: going back in time, and all five records.
import { bot } from './bot.mjs'
await bot('sarakintsis', k => {
  const { s, T, f, walk, hop, jump, tap, set, X, foot, ground, until, pass, got } = k, r = s.rules
  const back = () => { until(() => s.bassCd <= 0, 90); tap(); until(() => r.trip, 5); until(() => !r.trip, 60); f(2) }
  walk(13.2); if (!s.hasBass) throw new Error('no rewind')
  pass('trout', () => { walk(33); set('right', true); until(() => X() > 34.6); until(() => foot() > 22.5, 90); k.steer(40.4); until(got(1), 60, () => k.steer(40.4)); k.stop(); back(); until(ground, 60) }, () => got(1)() && foot() < 17.4)
  pass('over', () => { if (X() < 34) walk(33.4); if (foot() > 18) { until(() => foot() < 18, 400); k.fly(36) } hop(38); until(ground); hop(43) }, () => X() > 42 && foot() < 17.4)
  pass('court', () => { walk(71); f(4); walk(60); back() }, got(2))
  pass('sands', () => { walk(83.4); hop(86.6); until(ground, 60); hop(90.5); until(ground, 60); if (!got(3)()) { jump(); k.fly(90.5) } hop(94.4); until(ground, 60); hop(98) }, () => X() > 96.6 && ground())
  if (!got(3)()) pass('sand', () => { walk(97.6); hop(94.4); until(ground, 60); hop(90.5); until(ground, 60); jump(); k.fly(90.5) }, got(3))
  if (X() < 97) pass('sandout', () => { hop(94.4); until(ground, 60); hop(98) }, () => X() > 96.6)
  pass('parade', () => { walk(103.4); const near = x => r.ride.filter(h => h.x / T > x && h.x / T < 124).sort((a, b) => a.x - b.x)[0]; let h; until(() => { h = r.ride.find(q => q.x / T > 105 && q.x / T < 106.2); return h }, 500); jump(); k.fly(() => h.x / T + .4); if (s.busy) return; until(() => X() > 113.1, 500); if (!got(0)()) { jump(); k.fly(() => h.x / T) } until(() => X() > 121.2, 500); hop(126); void near }, () => X() > 125 && ground())
  if (!got(0)()) throw new Error('horse record')
  pass('eyes', () => { walk(130.2); until(() => !r.look && s.clock % 3.4 < .3, 300); for (let i = 0; i < 12 && X() < 143.4; i++) { until(() => !r.look, 200); while (X() < 143.6 && s.clock % 3.4 < 1.75) { k.steer(143.8); f() } k.stop(); f(2); until(() => r.look, 60) } walk(143.6) }, got(4))
  walk(149.6)
  k.fight(b => {
    const x = X(), bx = b.s.x / T, side = Math.sign(x - bx) || -1, far = Math.abs(x - bx), F = r.f, w = s.hazards.find(h => Math.abs(h.s.x - s.p.x) < 40 && Math.abs(h.s.y - s.p.y) < 30 && (h.s.x - s.p.x) * h.s.body.velocity.x < 0)
    k.fire = false; k.aim = false; s.face = -side
    if (F.open > 0) { if (r.trip) return; if (far > 9) k.steer(bx + side * 7); else if (far < 4) k.steer(bx + side * 6); else { set('left', false); set('right', false) } k.fire = true }
    else if (F.state === 'rec' && F.t > .3) { set('left', false); set('right', false); if (s.bassCd <= 0) k.tap() }
    else if (F.state === 'roll' && far < 7) { if (ground()) { set('jump', false); set('jump', true) } k.steer(x - r.dir * 5) }
    else if (far < 9) k.steer(bx + side * 11); else { set('left', false); set('right', false) }
    if (w && ground()) { set('jump', false); set('jump', true) }
  })
})
