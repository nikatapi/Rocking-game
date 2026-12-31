// Plays Giorgos Zarkadoulas's stage with a player's keys only: riding the blasts, and all five records.
import { bot } from './bot.mjs'
await bot('gzarkadoulas', k => {
  const { s, T, f, walk, hop, leap, fly, tap, set, stop, X, foot, ground, until, pass, got } = k, r = s.rules
  /** Throws a jug, walks onto it and sets it off; then steers to x. */
  const blast = (face, x) => { until(() => ground() && s.bassCd <= 0 && !r.jug); s.face = face; tap(); let i = 70; f(8); while (i-- && r.jug && Math.abs(r.jug.s.x - s.p.x) > 9) { k.steer(r.jug.s.x / T, 6); f() } stop(); if (r.jug) tap(); f(2); fly(x) }
  const boom = (face, wait) => { until(() => s.bassCd <= 0 && !r.jug); s.face = face; tap(); f(wait); tap(); f(2) }
  walk(14.6); if (!s.hasBass) throw new Error('no jug')
  pass('cliff', () => { walk(20.4); blast(1, 27) }, () => X() > 24.8 && foot() < 9.8)
  pass('midnight', () => { walk(34.6); blast(1, 37); until(ground) }, got(0))
  pass('gap', () => leap(43.4, 51.4), () => X() > 49.8 && X() < 57)
  pass('rock', () => { walk(53.6); boom(1, 24); walk(63) }, () => X() > 62)
  pass('heel', () => { walk(64.6); boom(1, 18); walk(67); k.jump(); f(40) }, got(1))
  pass('fever', () => { walk(90); for (let i = 0; i < 3 && !r.hot; i++) boom(1, 22); until(() => ground()); walk(90.6); blast(1, 93); until(ground) }, got(4))
  pass('idols', () => { const d = i => Number(r.idols[i].frame.name); walk(105.4); if (!d(0)) boom(1, 18); walk(109.8); hop(112.4); until(ground); if (!d(1)) { walk(112); boom(1, 12); until(ground) } if (foot() > 14) { walk(109.8); hop(112.4) } walk(115); hop(118.4); until(ground); if (!d(2)) { boom(1, 12) } until(ground); hop(119.5); f(20) }, got(3))
  pass('the V', () => { until(ground); if (X() < 131 || X() > 137) { walk(127); walk(133) } walk(132.6); blast(1, 134); until(ground) }, got(2))
  pass('out', () => { if (foot() > 21) { hop(137); hop(139) ; hop(141) } else walk(141.5) }, () => X() > 139.8 && foot() < 17.3)
  walk(150)
  k.fight(b => {
    // About five tiles off; a jug when the lid goes up, discs while it is stuffed.
    const x = X(), bx = b.s.x / T, side = Math.sign(bx - x) || 1, far = Math.abs(bx - x), st = r.f.state, t = s.hazards.find(h => Math.abs(h.s.x - s.p.x) < 46 && Math.abs(h.s.y - s.p.y) < 30)
    k.fire = false; k.aim = false; if (t && ground() && st !== 'stuffed') { set('jump', false); set('jump', true) }
    if (r.jug && r.jug.s.body.velocity.y > -60 && (Math.abs(r.jug.s.x - b.s.x) < 66 || r.jug.t < .9)) k.tap()
    if (r.f.open > 0) { if (far > 6) k.steer(bx - side * 5); else { set('left', false); set('right', false); s.face = side; k.fire = true } return }
    if (st === 'open') { if (far > 8.5) return k.steer(bx - side * 7); set('left', false); set('right', false); s.face = side; if (!r.jug && s.bassCd <= 0) k.tap(); return }
    // Cornered: a blast at the feet carries you over the box.
    const wall = side > 0 ? x < 157.5 : x > 182.5
    if (wall && far < 7) { if (!r.jug && ground() && s.bassCd <= 0) { s.face = side; k.tap() } else if (!ground()) k.steer(x + side * 5); else if (r.jug && Math.abs(r.jug.s.x - s.p.x) < 40) k.tap(); return }
    k.steer(ground() ? bx - side * 8 : x + side * 5, 12)
  })
})
