// Plays Koukas's stage with a player's keys only: the thin line in the air, and all five records.
import { bot } from './bot.mjs'
await bot('koukas', k => {
  const { s, T, f, walk, hop, leap, fly, jump, tap, set, stop, X, foot, ground, until, pass, got } = k, r = s.rules
  /** Jumps towards x, draws the line at the top of the jump and lands on it. */
  const air = (dir, frames = 21) => { set(dir > 0 ? 'right' : 'left', true); jump(); until(() => s.p.body.velocity.y > -30, 40); s.face = dir; tap(); void frames; until(ground, 40) }
  const keys = () => r.keys.filter(q => !q.visible).length
  walk(13.4); if (!s.hasBass) throw new Error('no line')
  pass('gap', () => { walk(23.6); s.face = 1; until(() => s.bassCd <= 0); tap(); walk(28.7, 200); jump(); fly(29); walk(30.4, 200); air(1); walk(37, 200); hop(41.4) }, () => X() > 39.8 && foot() < 17.3 && keys() >= 3)
  pass('keys', () => { walk(41.8); hop(43.4); until(ground); if (r.keys[3].visible) { jump(); f(30); until(ground) } if (r.keys[4].visible) { walk(43.8); air(1); until(ground, 20); walk(46.8, 60); jump(); fly(47) } else hop(51); until(ground); if (X() < 49) { walk(48.2); hop(51); until(ground) } walk(51); jump(); f(30); until(ground); walk(55); walk(58.5) }, got(0))
  pass('warning', () => { walk(62); for (const x of [66.6, 71.6, 75.4]) { until(() => !s.foes.some(e => e.type === 'quant' && Math.abs(e.x0 / T - x + 2.4) < 1.6 && e.st !== 'idle'), 200); walk(x) } walk(76); air(1); jump(); fly(77) }, got(1))
  pass('empire', () => { walk(82.6); if (r.cols.some(c => c.t >= 0)) until(() => r.cols.every(c => c.t < 0), 400); leap(82.6, 86.5); hop(90); hop(93.5); if (!got(2)()) { jump(); fly(93.5) } hop(97); hop(100.5); hop(104) }, () => got(2)() && X() > 102.8)
  pass('back', () => { if (X() < 102.8) return; walk(104.5) }, () => X() > 102.8)
  pass('hell', () => { walk(110.2); walk(115) }, () => r.lit)
  pass('heaven', () => { if (foot() > 21) { walk(119.4); air(1); until(ground); hop(122) } walk(121.6); hop(120.4); until(ground); if (foot() < 13.8) { walk(119.6); air(-1); walk(116.4, 100); jump(); fly(115) } }, got(3))
  pass('garden', () => { if (foot() > 20) { walk(119.4); air(1); until(ground); hop(122) } walk(134.6); air(1); walk(136, 60); jump(); fly(136) }, got(4))
  walk(148)
  k.fight(b => {
    // Standing height for the warm head, a jump for the cold one; take turns.
    const x = X(), bx = b.s.x / T, side = Math.sign(bx - x) || 1, far = Math.abs(bx - x), w = s.hazards.find(h => (h.s.x - s.p.x) * h.s.body.velocity.x < 0 && Math.abs(h.s.x - s.p.x) < 42 && Math.abs(h.s.y - s.p.y) < 26)
    k.fire = false; k.aim = false; if (far < 6.6) k.steer(x - side * 3); else if (far > 10) k.steer(bx - side * 8.5); else { set('left', false); set('right', false) }
    const wall = side > 0 ? x < 154.4 : x > 184; if (wall && far < 6.6) { set('left', false); set('right', false) } s.face = side
    if (w && ground()) { set('jump', false); set('jump', true) }
    if (r.bal > -4 && ground()) k.fire = true
    else if (r.bal <= -4 || r.bal < 4 && !ground()) { if (ground()) { set('jump', false); set('jump', true) } k.fire = s.p.y < 17 * T - 56 && s.p.y > 17 * T - 110 }
  })
})
