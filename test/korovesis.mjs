// Plays Korovesis's stage with a player's keys only: kicking the ball, and all five records.
import { bot } from './bot.mjs'
await bot('korovesis', k => {
  const { s, T, f, walk, hop, jump, tap, set, X, foot, ground, until, pass, got } = k, r = s.rules
  const kick = (x, i, high) => { walk(x); s.face = 1; until(() => s.bassCd <= 0, 60); if (r.out > 0) { tap(); f(12) } if (high) { jump(); until(() => s.p.body.velocity.y > high, 60) } s.face = 1; tap(); until(() => r.nets[i].done || r.out <= 0, 160); f(8) }
  walk(13.2); if (!s.hasBass) throw new Error('no ball')
  pass('bridge', () => kick(25, 0), () => r.nets[0].done); walk(39)
  pass('tank', i => { until(() => r.shell > 1.6, 200); kick(43 + (i % 3) * .7, 1) }, () => r.safe); walk(52); pass('t', () => { walk(53); walk(51.6) }, got(0))
  pass('heart', i => kick(59 + (i % 3), 2, i > 2 ? -60 : 0), () => r.beaten); pass('heart2', () => { walk(66); walk(67) }, got(1))
  const on = (i, m = .7) => { const t = (s.clock + i * 1.5) % 3; return t < 2.1 - m }
  pass('ghosts', () => { walk(73.2); const xs = [77, 81, 85, 89, 92.6]; for (const [i, x] of xs.entries()) { until(() => on(i, 1) && (i === 0 || true), 200); hop(x); until(ground, 40); if (s.busy) return; if (i === 2 && !got(2)()) { jump(); k.fly(85) } if (s.busy) return } hop(96.6) }, () => X() > 95 && ground())
  if (!got(2)()) pass('ghost', () => { walk(95.8); until(() => on(4, 1), 200); hop(92.6); until(() => on(3, 1), 60); hop(89); until(() => on(2, 1), 60); hop(85); jump(); k.fly(85); until(() => !s.busy && ground(), 300) }, got(2))
  if (X() < 95) pass('back', () => { walk(73.2); for (const [i, x] of [77, 81, 85, 89, 92.6].entries()) { until(() => on(i, 1), 200); hop(x); until(ground, 40); if (s.busy) return } hop(96.6) }, () => X() > 95 && ground())
  pass('wait', () => { walk(106); until(got(3), 600) }, got(3))
  pass('sun', () => { walk(118); if (r.rise < 0) kick(118.2, 3); until(() => r.rise > 1.25, 200); if (r.rise < 0) return; hop(() => r.sun.x / T); until(ground, 40); until(() => got(4)() || Math.abs(X() - 128.6) < .5 || s.busy, 400); if (!got(4)()) { jump(); k.fly(() => r.sun.x / T) } until(() => r.sun.x > 135.4 * T || s.busy, 400); hop(139.6) }, () => X() > 138 && ground())
  if (!got(4)()) throw new Error('sun record')
  walk(149.4)
  k.fight(b => {
    const F = r.f, x = X(), w = s.hazards.find(h => h.s.x > s.p.x - 8 && h.s.x - s.p.x < 44 && Math.abs(h.s.y - s.p.y) < 28); k.fire = false; k.aim = false; s.face = 1
    if (Math.abs(x - 166) > .5) k.steer(166); else { set('left', false); set('right', false) }
    if (w && ground()) { set('jump', false); set('jump', true) }
    if (r.out > 0 || s.bassCd > 0 || Math.abs(x - 166) > 1.5) return
    if (F.state === 'up' && F.t > .12 && F.t < .45 && ground()) k.tap()
    if (F.state === 'low' && F.t < .3 && ground()) { set('jump', false); set('jump', true) }
    if (F.state === 'low' && s.p.body.velocity.y > -130 && !ground() && F.t < .6) k.tap()
  })
})
