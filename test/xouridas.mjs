// Plays Xouridas's stage with a player's keys only: the cape, the wind, and all five records.
import { bot } from './bot.mjs'
await bot('xouridas', k => {
  const { s, T, f, walk, hop, jump, tap, set, X, foot, ground, until, pass, got } = k, r = s.rules
  const glide = to => { jump(); until(() => { k.steer(to); return s.p.body.velocity.y > -20 }, 60); if (!r.on) tap() }, sail = (x, ok, max = 400) => until(() => { k.steer(x); if (!r.on && !ground() && s.p.body.velocity.y > 0) tap(); return ok() || s.busy }, max)
  walk(13.2); if (!s.hasBass) throw new Error('no cape')
  pass('siren', () => { walk(23.4); glide(34); sail(34, () => got(0)()); sail(34, () => foot() < 9.6, 120); sail(45.4, ground) }, () => X() > 43.6 && ground())
  if (!got(0)()) throw new Error('siren record')
  pass('king', () => { if (X() > 56) walk(55.6); walk(56); set('right', true); let j = 0; until(() => { const x = X(); set('right', true); if (ground() && [63.4, 70.2, 77.4].some(q => x > q && x < q + 1.4)) { set('jump', false); set('jump', true); j++ } return x > 85.4 || s.inv > .5 && x > 58 }, 700); k.stop(); void j }, () => r.won)
  pass('king2', () => walk(87.5), got(1))
  pass('ballet', () => { walk(91.2); until(() => s.clock % 3.2 > 2.4, 220); glide(101); sail(101, () => got(2)(), 220); sail(111, ground) }, () => X() > 109.8 && ground())
  if (!got(2)()) throw new Error('ballet record')
  pass('dungeon', () => { walk(113); set('right', true); until(() => X() > 115.4); until(ground, 90); walk(116); walk(118); tap(); sail(118, () => foot() < 13); sail(123.6, ground) }, () => got(3)() && X() > 122 && ground())
  pass('ship', () => { walk(126.4); until(() => r.ship.x < 131.3 * T, 400); hop(131); until(ground, 40); walk(r.ship.x / T + 1); if (!r.sail) tap(); until(() => X() > 138.6 || s.busy, 500); if (!got(4)()) { jump(); k.fly(() => r.ship.x / T + 1) } until(() => r.ship.x > 144.6 * T || s.busy, 400); hop(150.4) }, () => X() > 149 && ground())
  if (!got(4)()) throw new Error('ship record')
  walk(154.4)
  k.fight(b => {
    const at = Math.floor(s.clock / 3.6) % 2 ? 168 : 161, x = X(), w = s.hazards.find(h => h.kind === 'wave' && Math.abs(h.s.x - s.p.x) < 42 && Math.abs(h.s.y - s.p.y) < 30), q = s.hazards.find(h => h.kind === 'quant' && Math.abs(h.s.x - s.p.x) < 26 && h.s.y < s.p.y + 10), near = Math.abs(x - at) < .8
    k.aim = false; k.steer(q ? (q.s.x >= s.p.x ? at - 2 : at + 2) : at); if (s.bassCd <= 0 && !r.on && (ground() ? near : s.p.body.velocity.y > 0)) k.tap()
    if (near) s.face = 1; k.fire = near && s.p.y < 17 * T - 76 && b.s.x - s.p.x < 280
    if (w && ground()) { set('jump', false); set('jump', true) }
  })
})
