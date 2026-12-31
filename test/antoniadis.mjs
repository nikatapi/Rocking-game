// Plays Antoniadis's stage from start to end with a player's keys only, collecting all five records on the way.
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import path from 'node:path'
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright') } catch { pw = createRequire('/opt/')('playwright') }
const runs = Number(process.argv[2] ?? 3), b = await pw.chromium.launch()
const one = async n => {
  const page = await b.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message))
  await page.addInitScript(seed => { let a = seed; Math.random = () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296 } }, 77 + n * 991)
  await page.goto(pathToFileURL(path.resolve('dist/index.html')).href); await page.waitForFunction(() => window.__rk?.game.scene.isActive('title'))
  for (let i = 0; i < 5; i++) { await page.keyboard.press('ArrowRight'); await page.waitForTimeout(120) }
  const out = await page.evaluate(n => {
    const { game, press, release, held } = window.__rk, T = 16; game.scene.getScene('title').go(); game.loop.stop(); let now = performance.now()
    const s = game.scene.getScene('stage'), log = []
    const raw = () => { now += 1000 / 60; game.loop.now = now; for (const e of ['prestep', 'step']) game.events.emit(e, now, 1000 / 60); game.scene.update(now, 1000 / 60); game.events.emit('poststep', now, 1000 / 60) }
    const set = (k, on) => on ? (held[k] || press(k)) : release(k)
    const X = () => s.p.x / T, foot = () => s.p.body.bottom / T, ground = () => s.p.body.blocked.down || s.p.body.touching.down
    const f = k => { while (k--) { const e = s.foes.find(e => e.type !== 'quant' && Math.abs(e.s.x - s.p.x) < 150 && Math.abs(e.s.y - s.p.y) < 16 && Math.sign(e.s.x - s.p.x) === s.face); set('throw', !!e || s.botFire); raw() } }
    const steer = (x, tol = 4) => { const d = x * T - s.p.x; set('left', d < -tol); set('right', d > tol) }
    const stop = () => { set('left', false); set('right', false); set('jump', false) }
    const walk = (x, max = 900) => { while (max-- && Math.abs(s.p.x - x * T) > 4) { const dir = Math.sign(x * T - s.p.x), e = s.foes.find(e => e.type === 'walker' && (e.s.x - s.p.x) * dir > 0 && Math.abs(e.s.x - s.p.x) < 44 && Math.abs(e.s.y - s.p.y) < 20), q = s.foes.find(e => e.type === 'quant' && ['shake', 'fall'].includes(e.st) && Math.abs(e.x0 - s.p.x) < 60 && (e.x0 - s.p.x) * dir > 22)
      if (q) stop(); else if (e) stop(), set(dir > 0 ? 'left' : 'right', Math.abs(e.s.x - s.p.x) < 26), s.face = dir; else steer(x); f(1) } stop(); f(6); return Math.abs(s.p.x - x * T) < 12 }
    const jump = () => { let i = 20; while (i-- && !ground()) f(1); release('jump'); press('jump'); i = 8; while (i-- && ground()) f(1) }
    const hop = x => { jump(); let i = 130; while (i-- && !ground()) { steer(typeof x === 'function' ? x() : x); f(1) } stop(); f(4) }
    const tap = () => { press('bass'); raw(); release('bass') }
    // Jump towards x, and dash once past the top; with onBeat, keep dashing on every beat until x is reached.
    const leap = (x, onBeat = false) => {
      jump(); let i = 300, used = false; const dir = Math.sign(x * T - s.p.x)
      while (i-- && !s.busy) { if (s.dashT <= 0) steer(x); f(1); const far = Math.abs(x * T - s.p.x); if (s.dashT <= 0 && s.p.body.velocity.y > 20 && far > 40 && s.bassCd <= 0 && s.dashes > 0 && s.face === dir && (onBeat ? s.offBeat() < .07 : !used)) { tap(); used = true } if (ground() && s.dashT <= 0) break }
      stop(); f(4)
    }
    // Wait for a piston to start rising, then run (or dash) under it.
    const under = (x, beat, dir = 1) => { walk(x - dir * 2.3); let w = 400; const t = () => ((s.beat.step - beat + 8) % 8); while (w-- && !(t() === 2)) f(1); set(dir > 0 ? 'right' : 'left', true); w = 90; while (w-- && (s.p.x / T - x) * dir < 1.9) { f(1); if (Math.abs(s.p.x / T - x) < 1.6 && s.dashT <= 0 && s.bassCd <= 0 && s.dashes > 0 && ground()) tap() } stop(); f(2) }
    const pass = (name, fn, ok) => { for (let i = 0; i < 10; i++) { fn(); stop(); if (ok()) { log.push(`${name}:${i + 1}`); return } log.push(`(${name} miss ${X().toFixed(1)},${foot().toFixed(1)}${s.busy ? ' fell' : ''})`); let k = 200; while (k-- && (s.busy || !ground())) f(1) } throw new Error(`${name} failed at ${X().toFixed(1)},${foot().toFixed(1)} world ${s.world} hp ${s.hp}`) }
    const got = i => () => s.got.has(i)
    try {
      f(30 + n * 17)
      f(Math.floor(Math.random() * 110)) // Start anywhere in the bar, so runs differ.
      walk(20); if (!s.hasBass) throw new Error('no ball')
      pass('through', () => { walk(24); s.face = 1; set('right', true); f(4); tap(); f(20); stop(); walk(28.8) }, () => X() > 28)
      pass('first leap', () => { walk(29.3); leap(41) }, () => X() > 39 && foot() < 19.5)
      for (const [i, x, bt] of [[0, 47, 0], [1, 52, 4], [2, 57, 0]]) pass('press' + i, () => under(x, bt), () => X() > x + 1.2)
      const tier = () => { walk(64.2); hop(70.5); walk(70.5, 60); hop(70.5); hop(70.5) }
      pass('three routes', tier, () => foot() < 11.5)
      pass('option', () => { if (foot() > 12) tier(); walk(69.6); leap(65.6); f(30) }, got(0))
      pass('routes on', () => { if (foot() > 12) { tier(); if (foot() > 12) return } walk(72.4, 40); leap(78); walk(80.4, 40); leap(86); walk(88.4, 40); leap(94) }, () => X() > 92 && foot() < 16.5)
      for (const [i, x, bt] of [[0, 98, 0], [1, 102, 4], [2, 106, 0]]) pass('room' + i, () => under(x, bt), () => X() > x + 1.2)
      const cog = () => s.spokes.find(k => Math.abs(k.s.x - s.p.x) < 28 && Math.abs(k.s.body.top - s.p.body.bottom) < 9)
      const board = () => { walk(111.3); let w = 900; const c = () => s.spokes.find(k => k.s.x < 116.6 * T && k.s.x > 114.6 * T && k.s.y > 12 * T && k.s.y < 16.5 * T); while (w-- && !c()) f(1); const k = c(); if (!k) return; jump(); w = 100; while (w-- && !ground() && !s.busy) { steer(k.s.x / T); f(1) } stop() }
      const ride = until => { let w = 900; while (w-- && !until() && !s.busy) { const k = cog(); if (k) steer(k.s.x / T, 5); f(1) } stop() }
      pass('clock', () => { board(); ride(() => s.p.body.bottom / T < 9.6); const k = cog(); if (!k) return; jump(); let w = 100; while (w-- && !ground() && !s.busy) { steer(s.got.has(1) ? 127 : 119); f(1) } stop() }, got(1))
      pass('off the clock', () => { if (X() > 125) return; if (!cog()) board(); ride(() => X() > 119.5 && s.p.body.bottom / T < 13); leap(128) }, () => X() > 125.5 && foot() < 14.5)
      pass('spiral down', () => { walk(135.4); hop(140.5); walk(142.2, 40); hop(146.5); walk(148.3, 40); hop(150) ; f(20) }, () => X() > 136 && foot() > 21.5)
      pass('spiral', () => walk(137.4), got(2))
      pass('press low', () => under(152, 4), () => X() > 153.2)
      pass('out', () => { walk(156.6); hop(159.6); walk(161.6); hop(164.8) }, () => X() > 163 && foot() < 16.5)
      pass('crowd', () => { if (X() < 186) { walk(183.4); hop(189) } let w = 300; while (w-- && X() < 193.4 && !s.busy) f(1); jump(); w = 90; while (w-- && !ground()) { steer(196); f(1) } stop() }, got(3))
      pass('crowd off', () => { if (X() < 186) { walk(183.4); hop(189) } let w = 700; while (w-- && X() < 201.8 && !s.busy) f(1); leap(208) }, () => X() > 206 && foot() < 16.5)
      pass('light it', () => { let w = 1500; walk(212); while (w-- && !s.lit) { const d = X() > 224 ? -1 : X() < 211 ? 1 : s.face; set('left', d < 0); set('right', d > 0); f(1); if (s.offBeat() < .06 && s.bassCd <= 0 && s.dashes > 0 && s.dashT <= 0) tap() } stop(); f(20); walk(218); hop(218) }, got(4))
      pass('last gap', () => { walk(229.3); hop(236) }, () => X() > 233.5 && foot() < 16.5)
      set('right', true); let i = 500; while (i-- && s.bossState === 'none') f(1); stop(); const time = s.clock; i = 60 * 150
      while (i-- && s.bossState === 'fight') {
        // Run from the shadow, hop the sparks, throw while the press is down and dance through it on the beat.
        const o = s.boss, st = s.slam.st, x = s.p.x, dx = o.s.x - x, a = Math.abs(dx), side = Math.sign(dx) || 1, sp = s.hazards.find(h => h.kind === 'wave' && Math.abs(h.s.x - x) < 46); let dir = 0
        if (st === 'down') { if (a > 130) dir = side; else if (s.face !== side) dir = side; else if (a < 58) dir = -side } else if (a < 84) dir = x < 243 * T ? 1 : x > 271.5 * T ? -1 : -side
        set('left', dir < 0); set('right', dir > 0); s.botFire = st === 'down' && s.face === side && s.dashT <= 0
        if (ground() && sp) { release('jump'); press('jump') }
        if (st === 'down' && s.slam.n < 7 && a < 105 && a > 50 && s.face === side && s.offBeat() < .07 && s.bassCd <= 0 && s.dashes > 0 && s.dashT <= 0) { tap(); continue }
        if (st !== 'down' && st !== 'track' && a < 60 && s.face === dir && s.bassCd <= 0 && s.dashes > 0 && s.dashT <= 0) { tap(); continue }
        f(1)
      }
      s.botFire = false; stop(); log.push(`boss ${(s.clock - time).toFixed(0)}s`); i = 60 * 20; while (i-- && !s.done) f(1)
    } catch (e) { log.push(e.message) }
    return { done: s.done, rec: [...s.got].join(''), hp: s.hp, deaths: s.deaths, clock: +s.clock.toFixed(1), log: log.join(' ') }
  }, n)
  await page.close(); return { ...out, errors }
}
const r = await Promise.all(Array.from({ length: runs }, (_, i) => one(i))); await b.close(); r.forEach((x, i) => console.log(i, JSON.stringify(x)))
const bad = r.filter(x => !x.done || x.rec.length < 5 || x.errors.length).length; console.log(bad ? `FAIL ${bad}/${runs}` : `PASS ${runs}/${runs}`); process.exit(bad ? 1 : 0)
