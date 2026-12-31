// Plays Katapidis's stage with a player's keys only: turning gravity over, and all five records.
import { bot } from './bot.mjs'
await bot('katapidis', k => {
  const { s, T, f, tap, set, stop, X, foot, until, pass, got } = k, r = s.rules, b = s.p.body
  const on = () => s.up > 0 ? b.blocked.down || b.touching.down : b.blocked.up || b.touching.up
  const turn = up => { let i = 4; while (i-- && s.up !== up) { until(() => s.bassCd <= 0 && on(), 90); tap(); f(2) } }
  const go = (x, max = 700) => { if (s.up > 0) return k.walk(x, max); until(() => Math.abs(s.p.x - x * T) < 5 || s.busy, max, () => k.steer(x, 4)); stop(); f(3) }
  const flip = up => { turn(up); until(() => on() || s.busy, 160) }
  /** Turns over at full speed, so that it carries across a gap. */
  const run = (at, up, land) => { set(land > X() ? 'right' : 'left', true); until(() => land > at ? X() >= at : X() <= at, 300); tap(); f(3); until(() => on() || s.busy, 160); stop(); f(4) }
  go(14.6); if (!s.hasBass) throw new Error('no turn')
  pass('ceiling', () => { go(24); flip(-1); go(42.5); flip(1) }, () => X() > 41 && s.up > 0 && foot() > 18.8)
  pass('wall', () => { go(48.8 - .4); flip(-1); go(54.5); flip(1) }, () => X() > 53 && foot() > 18.8)
  pass('distance', () => { go(57); flip(-1); go(61.4); run(63.4, 1, 71); }, () => X() > 67.8 && s.up > 0 && foot() > 18.8)
  pass('cold', () => { flip(1); go(71.5); turn(-1); until(() => on() || s.busy || got(1)(), 90); turn(1); until(() => on() || s.busy, 90) }, got(1))
  pass('over', () => { flip(1); go(72); run(74.2, -1, 79); go(84); flip(1) }, () => X() > 82 && foot() > 18.8)
  pass('octave', () => { for (const [i, q] of r.balls.entries()) { if (Number(q.frame.name)) continue; flip(i % 2 ? -1 : 1); go([84, 86.5, 89, 91.5, 94, 96.5, 99, 101.5][i]); f(6) } flip(1); go(104) }, got(0))
  pass('gap', () => { go(105.2); set('right', true); f(3); k.jump(); k.fly(110) }, () => X() > 107.8 && foot() > 18.8)
  pass('together', () => { flip(1); go(112); flip(-1); go(116); flip(1); go(118.5) }, got(2))
  pass('state', () => { flip(1); go(127); flip(-1); flip(1) }, got(3))
  pass('parallel', () => { flip(1); go(131); flip(-1); go(141); flip(1); f(8) }, got(4))
  pass('out', () => { if (foot() < 14) go(148.4); until(() => on()) }, () => foot() > 18.8)
  go(150)
  k.fight(q => {
    // Draw it opposite a crystal, turn over, then hit it while it is cracked. While it falls, there is time to run past.
    const x = X(), bx = q.s.x / T, side = Math.sign(bx - x) || 1, far = Math.abs(bx - x), apart = Math.abs(q.s.y - s.p.y) > 62, t = s.hazards.find(h => Math.abs(h.s.x - s.p.x) < 44 && Math.abs(h.s.y - s.p.y) < 40), ready = on() && s.bassCd <= 0
    k.fire = false; k.aim = false; if (t && on()) { set('jump', false); set('jump', true) }
    if (r.f.open > 0) { if (apart && ready && far > 4) k.tap(); k.fire = !apart; if (far > 7) k.steer(bx - side * 5.5); else if (far < 4) k.steer(x - side * 4); else { set('left', false); set('right', false); s.face = side } return }
    if (r.fallT > 0 || r.f.state === 'fall') { const mid = x < bx ? 1 : -1; if (apart && k.cross) k.steer(bx + k.cross * 9); else if (far < 5) k.steer(x - side * 4); return }
    k.cross = 0; const all = [[160, 1], [165, -1], [173, -1], [178, 1]].filter(c => c[1] === -s.up)
    if (all.some(c => Math.abs(c[0] - bx) < 2) && far > 3.4 && ready) return k.tap()
    const ahead = all.some(c => (c[0] - bx) * -side > 0 && Math.abs(c[0] - bx) < 12), wall = side > 0 ? x < 156.5 : x > 183.5
    if ((!ahead || wall) && far < 6.5 && far > 3.2 && ready) { k.cross = side; return k.tap() }
    k.steer(ahead ? (far < 6 && !wall ? x - side * 4 : x) : bx - side * 5, 6)
  })
})
