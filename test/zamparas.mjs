// Plays Zamparas's stage with a player's keys only: planting the flag, fetching the flame and coming back with it, with all five records.
import { bot } from './bot.mjs'
await bot('zamparas', k => {
  const { s, T, f, walk, hop, leap, fly, jump, tap, set, stop, X, foot, ground, until, pass, got } = k, r = s.rules
  const plant = () => { let i = 60; while (i-- && (!ground() || s.bassCd > 0)) f(); if (r.flag) { tap(); f(40) } tap(); f(3) }, back = () => { let i = 60; while (i-- && s.bassCd > 0) f(); tap(); f(6) }
  walk(12); if (!s.hasBass) throw new Error('no flag')
  pass('well', () => { walk(15); plant(); walk(27); set('right', true); while (X() < 28.6) f(); fly(30.4); walk(30.6, 80); if (r.fire <= 0) return; back() }, () => !!r.bowls[0].on)
  pass('over the well', () => { leap(26.8, 34.6, 8) }, () => X() > 34 && foot() < 17.2)
  pass('monolith', () => { walk(42); hop(44.5); leap(45.3, 48.5); walk(51.4); until(ground); walk(48.9) }, got(0))
  pass('sixes', () => { for (const [i, x] of [[0, 54], [1, 57.5], [2, 61]]) { if (Number(r.dials[i].frame.name)) continue; const go = x - 2.6; walk(go); s.face = 1; k.aim = false; jump(); let w = 60; while (w-- && !Number(r.dials[i].frame.name) && !(ground() && w < 50)) { k.fire = Math.abs(s.p.y - r.dials[i].y) < 12; f() } k.fire = false; k.aim = true; f(20) } walk(57.5) }, got(1))
  const ring = dir => { for (const [a, b] of dir > 0 ? [[77.5, 80], [80.4, 83], [84.6, 87]] : [[89.5, 87], [86.6, 84], [82.4, 80]]) leap(a, b); }
  pass('second flame', () => { walk(59); plant(); walk(71); set('right', true); while (X() < 73) f(); fly(75); ring(1); walk(89, 200); if (r.fire <= 0) return; back() }, () => !!r.bowls[1].on)
  pass('through the gate', () => { if (foot() < 18) { walk(71); set('right', true); while (X() < 73) f(); fly(75) } if (X() < 83) ring(1); walk(97) }, () => X() > 95)
  if (!s.got.has(2)) throw new Error('wagons missed')
  pass('climb', () => { walk(101.4); hop(104.5); leap(104.8, 107.5) }, () => X() > 106 && foot() < 17.2)
  pass('chambers', () => { walk(112.7); hop(115.5); leap(117, 121.5); walk(122.5) }, got(3))
  pass('third flame', () => { if (foot() > 10) return void (walk(112.7), hop(115.5), leap(117, 121.5)); leap(124.2, 131.5, 5); if (foot() > 10) return; walk(133.4); plant(); walk(129); until(ground); walk(124.2); back() }, () => !!r.bowls[2].on)
  pass('stranger', () => { walk(154); plant(); walk(141.5); f(120); back(); f(10) }, got(4))
  walk(170)
  k.fight(b => {
    // Bait it with a flag in the middle, fetch the flame, come back on top of it, then throw while it is open.
    const x = X(), bx = b.s.x / T, side = Math.sign(bx - x) || 1, w = s.hazards.find(h => h.kind === 'wave' && Math.abs(h.s.x - s.p.x) < 44 && Math.sign(s.p.x - h.s.x) === Math.sign(h.s.body.velocity.x)), bar = s.hazards.find(h => h.kind === 'quant' && Math.abs(h.s.x - s.p.x) < 24)
    k.fire = false; if (w && ground()) { set('jump', false); set('jump', true) }
    if (r.f.open > 0) { k.steer(Math.max(174, Math.min(204, bx - side * 5))); s.face = Math.abs(x - bx) > 3 ? side : s.face; k.fire = s.face === side; return }
    const near = x < bx ? 175 : 203
    if (!r.flag) { const goal = x < bx ? Math.max(177.6, Math.min(bx - 6, 183)) : Math.min(200.4, Math.max(bx + 6, 195)); if (Math.abs(goal - x) < .5 && ground() && foot() > 16 && s.bassCd <= 0) return k.tap(); k.steer(goal); return }
    if (r.fire > 0 && Math.abs(b.s.x - r.flag.x) < 50 && s.bassCd <= 0) return k.tap()
    k.steer(bar ? near + (near < 188 ? 2.5 : -2.5) : near)
  })
})
