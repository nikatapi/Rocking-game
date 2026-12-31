// Plays Mavroeidis's stage with a player's keys only: sorting the shelves, riding them, and all five records.
import { bot } from './bot.mjs'
await bot('mavroeidis', k => {
  const { s, T, f, walk, hop, leap, fly, jump, tap, set, stop, X, foot, ground, until, pass, got } = k, r = s.rules
  const sort = up => { const g = r.g.find(g => X() > g.x - 7 && X() < g.x + 19); let i = 6; while (i-- && g.up !== up) { until(() => s.bassCd <= 0); tap(); f(2) } until(() => g.s.every((q, j) => Math.abs(q.y - 120 - g.to[j] * T) < 4), 300) }
  /** Up or along the shelves of a group, one at a time, onto the ground after it. */
  const along = (g, end) => { for (let j = 0; j < 4; j++) { const x = r.g[g].x + j * 3 + 1.5; if (x < X() + 1) continue; hop(x); if (s.busy) return } hop(end) }
  walk(14); if (!s.hasBass) throw new Error('no dividers')
  pass('first shelf', () => { walk(23); sort(false); if (r.g[0].up === false && X() < 26) sort(true); leap(24.8, 27.5); sort(false); jump(); f(40) }, got(0))
  pass('stairs', () => { if (X() < 26) { walk(23); sort(true); leap(24.8, 27.5) } sort(true); along(0, 39.6) }, () => X() > 37.8 && foot() < 9.3)
  pass('second', () => { walk(56.5); sort(true); set('right', true); while (X() < 58.6 && !s.busy) f(); stop(); fly(59.5); until(ground); along(1, 71.4) }, () => X() > 69.8 && foot() < 9.3)
  pass('splat', () => { walk(80); f(8); walk(77); until(() => r.splat, 200); walk(82.5) }, got(1))
  pass('fire', () => { walk(86); sort(true); set('right', true); while (X() < 88.8 && !s.busy) f(); stop(); fly(89.5); until(ground, 90) }, got(4))
  pass('third', () => { if (X() < 88) { walk(86); sort(true); set('right', true); while (X() < 88.8) f(); stop(); fly(89.5); until(ground, 90) } along(2, 101.6) }, () => X() > 99.8 && foot() < 9.3)
  pass('countdown', () => { walk(110); until(got(2), 520, () => k.steer(110, 3)) }, got(2))
  pass('fourth', () => { until(ground); walk(116.5); until(ground); sort(true); if (foot() < 5) walk(115); set('right', true); while (X() < 119.8 && !s.busy) f(); stop(); fly(120.5); until(ground, 90); for (const x of [123.5, 126.5, 129.5]) hop(x); jump(); f(40) }, got(3))
  pass('down', () => { walk(134); until(ground) }, () => X() > 131 && foot() > 16.8)
  walk(146)
  k.fight(b => {
    // Between the two shelves; raise them just before the bell comes through.
    const c = 167, x = X(), bx = b.s.x / T, st = r.f.state, open = r.f.open > 0, bar = s.hazards.find(h => h.kind === 'quant' && Math.abs(h.s.x - s.p.x) < 24), w = s.hazards.find(h => h.kind === 'wave' && Math.abs(h.s.x - s.p.x) < 40)
    k.fire = false; if (w && ground()) { set('jump', false); set('jump', true) }
    if (open) { const side = Math.sign(bx - x) || 1; k.steer(bx - side * 3.4); if (Math.abs(bx - x) < 6) { s.face = side; k.fire = true; if (ground() && Math.abs(b.s.y - s.p.y) > 24) { set('jump', false); set('jump', true) } } return }
    k.steer(bar ? c + (bar.s.x > s.p.x ? -2.6 : 2.6) : c)
    const v = r.f.vx, post = r.posts.map(q => q.x / T).find(q => (q - bx) * v > 2 && (q - bx) * v < 7.5)
    if (st === 'swing' && post && s.bassCd <= 0) k.tap()
  })
})
