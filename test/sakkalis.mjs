// Plays Sakkalis's stage with a player's keys only: turning every record the right way, and all five records.
import { bot } from './bot.mjs'
await bot('sakkalis', k => {
  const { s, T, f, walk, hop, leap, fly, tap, set, stop, X, foot, ground, until, pass, got } = k, r = s.rules
  const side = b => { let i = 5; while (i-- && r.b !== b) { until(() => s.bassCd <= 0); tap(); f(2) } }
  /** Waits for a ledge of wheel w that `ok` accepts, then steps onto it. */
  const board = (w, ok, from, j = true) => { let q; until(() => { q = r.w[w].s.find(l => ok(l.x / T, l.y / T)); return !!q }, 700); if (!q) return; if (j) { if (from) { set(q.x > s.p.x ? 'right' : 'left', true); f(2) } k.jump() } fly(() => q.x / T); return q }
  const ride = (q, ok, max = 420) => until(() => ok(q.x / T, q.y / T) || !ground(), max, () => k.steer(q.x / T, 5))
  walk(15); if (!s.hasBass) throw new Error('no side B')
  pass('deck', () => { walk(24.6); side(-1); walk(37.4) }, () => X() > 36.2 && foot() < 17.3)
  pass('blue', () => { walk(45.3); side(1); const q = board(0, (x, y) => x < 48.4 && y < 17 && y > 14.6, true); if (!q) return; ride(q, (x, y) => x > 50.6); k.jump(); fly(() => q.x / T); until(ground, 60); ride(q, x => x > 54.6); hop(58.6) }, () => got(0)() && X() > 56.8)
  pass('over', () => { if (X() < 56) { walk(45.3); side(1) } walk(60.4) }, () => X() > 57)
  pass('gold', () => { walk(70); side(-1); set('left', true); until(() => r.gold >= 1, 400); stop(); walk(73) }, got(1))
  pass('opera', () => { walk(78.5); while (r.act < 3) { until(() => s.bassCd <= 0); tap(); f(3) } f(10); hop(78.5) }, got(2))
  pass('deuce', () => { walk(83.4); side(1); const q = board(1, (x, y) => x < 86.6 && y < 17 && y > 14.4, true); if (!q) return; ride(q, (x, y) => x > 92.4 && y > 12.4); const g = r.w[2].s; let o; until(() => { o = g.find(l => l.x / T < 98.6 && l.y > q.y - 4 && l.y < q.y + 72); return !!o || !ground() }, 80, () => k.steer(q.x / T, 5)); if (!o) return; side(-1); k.jump(); fly(() => o.x / T); until(ground, 20); if (!ground()) return; ride(o, (x, y) => x > 103 && y < 16.4); hop(108) }, () => X() > 105.8)
  pass('love', () => { for (let i = 0; i < 6 && r.evil(); i++) { const e = s.foes.filter(e => e.type !== 'quant' && e.x0 > 108 * T && e.x0 < 127 * T).sort((a, b) => Math.abs(a.s.x - s.p.x) - Math.abs(b.s.x - s.p.x))[0]; const d = Math.sign(s.p.x - e.s.x) || -1; walk(Math.max(107, Math.min(127, e.s.x / T + d * 5))); s.face = -d; if (e.s.y < s.p.y - 20) k.jump(); k.fire = true; until(() => !e.s.active, 90); k.fire = false; until(ground) } walk(118); hop(118); f(20) }, got(4))
  pass('last deck', () => { walk(127); side(-1); walk(140) }, () => X() > 138.2 && foot() < 17.3)
  walk(149)
  k.fight(b => {
    // Send the black ones back, let the gold ones come, hit it while it chokes.
    const x = X(), bx = b.s.x / T, side = Math.sign(bx - x) || 1, far = Math.abs(bx - x), bad = r.rolls.find(o => !o.good && !o.back && Math.abs(o.s.x - s.p.x) < 80), gold = r.rolls.some(o => o.good && !o.back), q = s.hazards.find(h => h.kind === 'quant' && Math.abs(h.s.x - s.p.x) < 24)
    k.fire = false; k.aim = false
    if (bad && !gold && s.bassCd <= 0) k.tap(); else if (bad && Math.abs(bad.s.x - s.p.x) < 40 && ground()) { set('jump', false); set('jump', true) }
    if (q) return k.steer(x + (q.s.x > s.p.x ? -3 : 3)); if (r.f.open > 0) { s.face = side; k.fire = true }
    if (far > 9.5) k.steer(bx - side * 8.5); else if (far < 6.5) k.steer(bx - side * 8); else { set('left', false); set('right', false); if (r.f.open > 0) s.face = side }
  })
})
