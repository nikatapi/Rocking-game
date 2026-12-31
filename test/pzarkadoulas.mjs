// Plays Panos Zarkadoulas's stage with a player's keys only, climbing on the axe and collecting all five records.
import { bot } from './bot.mjs'
await bot('pzarkadoulas', k => {
  const { s, T, f, walk, hop, leap, fly, jump, tap, set, stop, X, foot, ground, until, pass, got } = k, r = s.rules
  const held = () => { let i = 90; while (i-- && r.st !== 'held') { if (r.st === 'stuck') tap(); f() } }
  /** Climbs the wall whose near edge is at x, up to the row `top`; the player ends on it. */
  const climb = (x, dir, top, on) => {
    const near = x - dir * .9, halt = () => { set('left', false); set('right', false) }; if (r.st !== 'stuck' || !ground()) { walk(x - dir * 1.5); held() }
    for (let n = 0; n < 9 && !s.busy; n++) {
      const stuck = r.st === 'stuck', from = foot(); jump(); set(dir > 0 ? 'right' : 'left', true); f(1); halt(); s.face = dir
      if (stuck && from - top < 3.6) { let w = 80; while (w-- && !ground()) { k.steer(foot() < top - .1 ? on ?? x + dir * 1.2 : near, 2); f() } stop(); if (foot() <= top + .2) return; continue }
      if (stuck) { tap(); until(() => r.st === 'held', 12) }
      until(() => foot() < from - 1.1, 14); tap(); let w = 90; while (w-- && !ground()) { k.steer(near, 2); f() } stop(); f(3)
      if (r.st !== 'stuck') return
    }
  }
  /** Jumps a gap from the edge at x0 towards a wall at x1 with the axe thrown ahead as a foothold. */
  const over = (x0, x1, top) => { held(); walk(x0 - 1.6); set('right', true); while (X() < x0 - .1) f(); jump(); f(3); tap(); set('right', true); fly(x1 - .8); until(ground, 60); if (ground() && !s.busy && foot() > top) { jump(); let w = 60; while (w-- && !ground()) { k.steer(foot() < top - .1 ? x1 + 1.2 : x1 - .9); f() } stop() } }
  walk(17); if (!s.hasBass) throw new Error('no axe'); pass('wall', () => climb(30, 1, 11), () => foot() < 11.2 && X() > 30)
  pass('chapel roof', () => { leap(39.4, 44.5); leap(46.4, 49.8) }, () => foot() < 8.2 && X() > 48.8)
  pass('icon', () => { walk(49.8); held(); s.face = 1; tap(); f(30); held(); walk(53.5) }, got(1))
  pass('off the roof', () => { walk(54); held(); s.face = 1; tap(); f(30); held(); walk(58.5); until(ground) }, () => X() > 57 && foot() > 16)
  pass('pillar 1', () => over(62, 67, 12), () => X() > 66.8 && foot() < 12.2)
  pass('pillar 2', () => { if (X() < 66.8) over(62, 67, 12); over(70, 75, 9) }, () => X() > 74.8 && foot() < 9.2)
  pass('to the statue', () => leap(77.4, 84.5), () => X() > 83 && foot() < 14.2)
  pass('statue', () => { walk(87); hop(89.5); climb(94, 1, 3, 96); walk(96, 60) }, got(0))
  pass('off the statue', () => { walk(99); until(ground) }, () => foot() > 13)
  pass('vol 4', () => { walk(105); set('right', true); while (X() < 106.2 && ground()) f(); fly(108.2); walk(108.2, 50) }, got(2))
  pass('up again', () => { if (foot() > 15) climb(111, 1, 14); else { walk(103.5); set('right', true); while (X() < 105.9) f(); jump(); fly(112.4) } }, () => X() > 110.8 && foot() < 14.2)
  pass('seals', () => { for (const [i, x, y] of [[0, 115, 11], [1, 121, 8.4], [2, 127, 11]]) { if (r.seals[i].frame.name) continue; walk(x - 4); held(); s.face = 1; if (y < 10) { climbSeal(x) } else { jump(); until(() => s.p.y / T < y + .8 || s.p.body.velocity.y > 0, 40); tap(); f(50); held() } } function climbSeal(x) { walk(x - 1); held(); jump(); until(() => s.p.body.velocity.y > -20, 40); s.face = 1; tap(); f(50); held() } walk(121) }, got(3))
  pass('shaft', () => { walk(134); set('right', true); let i = 400; while (i-- && !(foot() > 22.5 && ground())) { X() > 142.5 ? set('right', false) : 0; f() } stop() }, () => foot() > 22.5)
  pass('coma', () => { walk(143.5); held(); set('left', true); f(2); stop(); s.face = -1; tap(); f(30); held(); walk(137) }, got(4))
  pass('out', () => climb(151, 1, 17), () => X() > 150.8 && foot() < 17.2)
  walk(163)
  k.fight(b => {
    // Throw past the Censor, let the axe stick behind it and call it back; hop over the ink.
    const x = s.p.x, side = Math.sign(b.s.x - x) || 1, far = Math.abs(b.s.x - x), w = s.hazards.find(h => h.kind === 'wave' && Math.abs(h.s.x - x) < 46 && Math.sign(x - h.s.x) === Math.sign(h.s.body.velocity.x)), bar = s.hazards.find(h => h.kind === 'quant' && Math.abs(h.s.x - x) < 28)
    set('left', false); set('right', false); const away = side > 0 ? 'left' : 'right', to = side > 0 ? 'right' : 'left'
    if (bar) set(x > bar.s.x ? 'right' : 'left', true); else if (far < 96) set(away, true); else if (far > 150) set(to, true)
    if (w && ground()) release()
    if (r.st === 'held' && ground() && far < 160 && !bar) { s.face = side; k.tap() } else if (r.st === 'stuck' && (Math.sign(r.o.x - b.s.x) === side || r.stuckT > .5)) k.tap()
    function release() { set('jump', false); set('jump', true) }
  })
})
