// Plays the last stage with a player's keys only: seeds, scales, the wall of sound, roots, and all five records.
import { bot } from './bot.mjs'
await bot('moustakas', k => {
  const { s, T, f, walk, hop, jump, tap, set, X, foot, ground, until, pass, got } = k, r = s.rules
  const grow = () => { until(ground, 60); k.stop(); f(4); tap(); until(() => r.u >= 1, 90); f(4) }
  walk(13.2); if (!s.hasBass) throw new Error('no seed')
  pass('wall', () => { walk(20.6); grow(); hop(23.6) }, () => X() > 22 && foot() < 12.4)
  pass('jungle', () => { walk(34); grow(); jump(); until(() => got(0)() || ground(), 70); until(ground, 60) }, got(0))
  pass('scales', () => { walk(44.6); hop(50.4); grow(); f(50); walk(51.4); hop(57.4); f(20); walk(58.6); hop(63.4) }, () => X() > 62 && foot() < 6 && ground())
  if (!got(1)()) throw new Error('scales record')
  pass('tower', () => { walk(70.6); until(ground, 120); walk(82.6); grow(); hop(86); walk(88.4); grow(); hop(91.6); walk(95.6) }, () => got(2)())
  pass('noise', () => { set('right', true); until(() => X() > 98.6); k.stop(); until(ground, 160); let i = 1500; while (X() < 129.4 && i-- && !s.busy) { const near = r.waves.some(w => w.x > s.p.x - 10 && w.x < s.p.x + 120), any = r.waves.some(w => w.x > s.p.x - 10), up = r.planted && foot() < 18; if (near && !up) { k.stop(); until(ground, 30); tap(); f(10) } else set('right', !any); f() } k.stop(); walk(130.6) }, () => got(3)())
  pass('roots', () => { walk(142); if (r.soft.body.enable) grow(); set('right', false); walk(139.6); until(ground, 120); if (foot() < 22) { hop(141); until(ground, 90) } walk(137.6) }, got(4))
  pass('out', () => { walk(142); grow(); hop(146) }, () => foot() < 19.4 && X() > 143.8)
  walk(154.4)
  k.fight(b => {
    k.aim = false; const x = X(), bx = b.s.x / T, open = r.f.open > 0, w = s.hazards.find(h => h.kind === 'wave' && Math.abs(h.s.x - s.p.x) < 40), q = s.hazards.find(h => h.kind === 'quant' && Math.abs(h.s.x - s.p.x) < 24 && h.s.y < s.p.y)
    k.fire = open; if (open) { if (r.u > .95 && s.face !== Math.sign(bx - x)) k.steer(bx); else k.stop(); return }
    k.steer(q ? (q.s.x >= s.p.x ? x - 3 : x + 3) : Math.max(158, bx + r.dir * 1.2)); if (ground() && Math.abs(x - bx) < 1.9 && s.bassCd <= 0 && r.f.wait <= 0 && !(r.planted && foot() < 17)) k.tap()
    else if (w && ground() && !(r.planted && r.u < 1)) { set('jump', false); set('jump', true) }
  })
})
