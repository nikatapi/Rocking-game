// Plays Xondrogiannis's stage with a player's keys only: waking what sleeps, and all five records.
import { bot } from './bot.mjs'
await bot('xondrogiannis', k => {
  const { s, T, f, walk, hop, jump, tap, set, X, foot, ground, until, pass, got } = k, r = s.rules
  const feel = () => { until(() => s.bassCd <= 0, 70); tap() }
  walk(13); if (!s.hasBass) throw new Error('no feeling')
  pass('bloom', () => { walk(23.2); feel(); hop(27.5); until(ground, 40); feel(); hop(31.8); until(ground, 40); feel(); hop(36); until(ground, 40); hop(41) }, () => X() > 39.6 && ground())
  pass('veil', () => { walk(46.6); feel(); feel(); feel(); walk(48); walk(47) }, got(0))
  pass('fire', () => { walk(55.2); feel(); jump(); k.steer(59.5); until(() => { k.steer(59.5); return foot() < 9.4 || s.busy }, 160); feel(); until(() => { k.steer(64); return foot() < 9 && Math.abs(X() - 64) < 1 || s.busy }, 200); feel(); until(() => { k.steer(64); return got(1)() || s.busy }, 100); until(() => { k.steer(68.5); return foot() < 9.6 && Math.abs(X() - 68.5) < 1 || s.busy || ground() }, 200); k.fly(73.4) }, () => X() > 71.8 && ground())
  if (!got(1)()) throw new Error('fire record')
  pass('dark', () => { walk(83.2); feel(); for (const x of [87, 91, 95.4]) { hop(x); until(ground, 40); if (s.busy) return; if (s.bassCd <= 0) tap() } jump(); k.fly(95.4); feel(); hop(99.8); until(ground, 40); hop(105) }, () => X() > 103.8 && ground())
  if (!got(2)()) throw new Error('dark record')
  pass('sky', () => { walk(108); until(() => r.all.at(-1).t <= 0 && r.all.at(-1).s.y > 15.5 * T, 400); hop(110); until(ground, 40); feel(); until(() => r.all.at(-1).s.y < 6 * T, 260); if (!got(3)()) { jump(); k.fly(110) } }, got(3))
  pass('foxes', () => { walk(112); until(ground, 200); walk(133.6); feel(); jump(); k.fly(134); hop(134) }, got(4))
  walk(145)
  k.fight(b => {
    const F = r.f, x = X(), bx = b.s.x / T, side = Math.sign(x - bx) || -1, far = Math.abs(x - bx), w = s.hazards.find(h => (h.s.x - s.p.x) * h.s.body.velocity.x < 0 && Math.abs(h.s.x - s.p.x) < 40); k.fire = false; k.aim = false; s.face = -side
    if (F.open > 0) { if (far < 4) k.steer(bx + side * 5); else if (far > 9) k.steer(bx + side * 7); else { set('left', false); set('right', false) } k.fire = true }
    else if (F.state === 'rest') { if (far > 7) k.steer(bx + side * 6); else { set('left', false); set('right', false); if (s.bassCd <= 0) k.tap() } }
    else if (F.state === 'air') { const to = b.s.x / T + F.vx * (.85 - F.t) / T, d = x < 153 ? 1 : x > 176 ? -1 : Math.sign(x - to) || (x > 164 ? -1 : 1); set(d > 0 ? 'right' : 'left', true); set(d > 0 ? 'left' : 'right', false) }
    else if (far < 6) k.steer(x < 153 || x > 176 ? 164 : bx + side * 8); else { set('left', false); set('right', false) }
    if (w && ground()) { set('jump', false); set('jump', true) }
  })
})
