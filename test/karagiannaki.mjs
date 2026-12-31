// Plays Karagiannaki-Michaloglou's stage with a player's keys only: the right station for every stretch of road, and all five records.
import { bot } from './bot.mjs'
await bot('karagiannaki', k => {
  const { s, T, f, walk, leap, fly, jump, tap, set, stop, X, foot, ground, until, pass, got } = k, r = s.rules
  const mode = m => { let i = 40; while (r.mode !== m && i--) { if (s.bassCd <= 0) tap(); f() } }
  const ram = (from, to) => { mode(1); walk(from); let i = 200; set('right', true); while (i-- && X() < to) f(); stop(); f(8) }
  /** Jumps from the edge at x0 and floats to x1. */
  const float = (x0, x1) => { mode(0); walk(x0 - 3); set('right', true); while (X() < x0 - .2) f(); jump(); fly(x1, 500) }
  walk(17); if (!s.hasBass) throw new Error('no radio'); pass('barrier', () => ram(21, 29), () => X() > 28)
  pass('float', () => float(34, 45.5), () => X() > 43.8 && foot() < 17.2)
  pass('haze', () => { mode(0); walk(55.5) }, () => X() > 54.5)
  pass('linen', () => ram(55.6, 72), got(0))
  pass('cars', () => {
    mode(0); walk(70); for (const c of [...r.cars.filter(c => c.s.x > s.p.x), null]) {
      if (c) { until(() => c.s.x - s.p.x < 7.5 * T && c.s.body.velocity.x < 0 || c.s.x - s.p.x < 5.5 * T, 500, () => { const on = r.cars.find(o => Math.abs(o.s.x - s.p.x) < 30); if (on && ground()) k.steer((on.s.x + 18) / T, 3); else if (ground()) k.steer(73.3) }); jump(); fly(() => c.s.x / T, 400) } else { until(() => { const on = r.cars[2]; return on.s.x > 97.5 * T }, 500, () => k.steer((r.cars[2].s.x + 18) / T, 3)); jump(); fly(103, 400) }
      if (s.busy) return }
  }, () => X() > 100.8 && foot() < 17.2)
  pass('loop', () => { mode(1); walk(106.5); set('right', true); until(() => r.loops >= 2, 900); set('right', false); f(4); mode(0); walk(116); jump(); fly(116, 400); walk(124) }, got(1))
  pass('goodbye', () => { mode(0); walk(123.2); if (foot() > 14) { jump(); fly(125.3) } walk(126.6, 60); set('right', true); while (X() < 127.4) f(); jump(); fly(143.5, 700) }, () => X() > 141.8 && foot() < 17.2)
  if (!s.got.has(2)) throw new Error('goodbye missed')
  pass('chamber', () => { mode(0); walk(154.5); until(got(3), 200, () => k.steer(154.5)); mode(0); walk(160) }, got(3))
  pass('mirror', () => { walk(168.5); walk(165.5) }, got(4))
  pass('on', () => walk(178.6), () => X() > 177.5)
  k.fight(b => {
    // Up on a ledge while the truck runs; down and into it, again and again, once it has crashed.
    const x = X(), st = r.f.state, side = Math.sign(b.s.x - s.p.x) || 1; if (r.mode !== 1 && s.bassCd <= 0) return k.tap()
    if (st === 'crash') { k.fire = Math.sign(s.face) === side; set(side > 0 ? 'right' : 'left', true); set(side > 0 ? 'left' : 'right', false); return }
    k.fire = false; const led = x < 194 ? 187.5 : 198.5, bar = s.hazards.find(h => h.kind === 'quant' && Math.abs(h.s.x - s.p.x) < 22), goal = led + (bar ? (bar.s.x > s.p.x ? -2 : 2) : 0)
    if (foot() < 13.6) k.steer(goal); else { k.steer(led); if (Math.abs(x - led) < 1.5 && ground()) { set('jump', false); set('jump', true) } }
  })
})
