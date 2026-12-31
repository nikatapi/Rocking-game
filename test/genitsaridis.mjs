// Plays Genitsaridis's stage with a player's keys only: the fork, and all five records.
import { bot } from './bot.mjs'
await bot('genitsaridis', k => {
  const { s, T, f, walk, hop, jump, tap, set, X, foot, ground, until, pass, got } = k, r = s.rules
  /** Forks the plate nearest to x and rides to it; stays in the air afterwards. */
  const zip = (x, dir = 1) => { s.face = dir; set(dir > 0 ? 'right' : 'left', true); until(() => { const o = r.aim(); return s.bassCd <= 0 && o && Math.abs(o.x / T - x) < .6 || ground() && Math.abs(X() - x) < 3 }, 70); set(dir > 0 ? 'right' : 'left', false); tap(); until(() => r.go, 4); until(() => !r.go, 60) }
  walk(13.4); if (!s.hasBass) throw new Error('no fork')
  pass('gap', () => { walk(21.2); zip(27); zip(33); k.fly(39.4) }, () => X() > 38 && ground())
  pass('reality', () => { walk(42.6); zip(47.4); zip(51); k.fly(52.4) }, got(0))
  pass('eye', () => { walk(57.6); hop(60.2); until(ground); walk(62.2); s.face = 1; f(4) }, got(1))
  pass('empty', () => { if (X() > 90) return; walk(66); walk(67.2); zip(73); zip(79); if (!got(4)()) until(() => got(4)() || s.p.body.velocity.y > 60, 40, () => set('right', true)); zip(86.4); k.fly(93) }, () => X() > 91.6 && ground())
  if (!got(4)()) pass('emptiness', () => { walk(92.8); zip(86.4, -1); zip(79, -1); k.fly(80.2); until(() => !s.busy && ground(), 300) }, got(4))
  pass('both', () => { if (X() < 90) { walk(67.2); zip(73); zip(79); zip(86.4); k.fly(93) } walk(104); for (const d of [-1, 1]) { until(() => s.bassCd <= 0); s.face = d; tap(); f(10) } walk(102); walk(104) }, got(3))
  pass('tower', () => { walk(114); until(() => r.seen > 1.3 && Math.sin(s.clock * .8) < -.75 && Math.cos(s.clock * .8) < 0, 700); walk(119.4); until(() => Math.sin(s.clock * .8) > .3 && Math.cos(s.clock * .8) > 0, 500); hop(122); until(got(2), 240) }, got(2))
  pass('last', () => { walk(133.2); zip(139); zip(145); k.fly(151) }, () => X() > 149.6 && ground())
  walk(154)
  k.fight(b => {
    const x = X(), a = r.arm, m = r.mark, bx = b.s.x / T, ink = s.hazards.find(h => Math.abs(h.s.x - s.p.x) < 38 && Math.abs(h.s.y - s.p.y) < 34 && (h.s.x - s.p.x) * h.s.body.velocity.x < 0)
    k.fire = false; k.aim = false
    if (r.f.open > 0) { const side = Math.sign(x - bx) || -1; if (Math.abs(x - bx) < 4.2) k.steer(bx + side * 5); else if (Math.abs(x - bx) > 8) k.steer(bx + side * 6); else { set('left', false); set('right', false); s.face = -side; k.fire = true } }
    else if (a.visible && a.getData('down')) { const d = a.x - s.p.x; if (Math.abs(d) > 90) k.steer(a.x / T); else { set('left', false); set('right', false); s.face = Math.sign(d) || 1; if (s.bassCd <= 0) k.tap() } }
    else if (m.visible) k.steer(m.x / T + (m.x / T > 173 ? -3.4 : 3.4))
    else k.steer(173)
    if (ink && ground()) { set('jump', false); set('jump', true) }
  })
})
