// Plays Lettas's stage from start to end with a player's keys only, collecting all five records on the way.
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import path from 'node:path'
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright') } catch { pw = createRequire('/opt/')('playwright') }
const runs = Number(process.argv[2] ?? 3), b = await pw.chromium.launch()
const one = async n => {
  const page = await b.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message))
  await page.addInitScript(seed => { let a = seed; Math.random = () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296 } }, 77 + n * 991)
  await page.goto(pathToFileURL(path.resolve('dist/index.html')).href); await page.waitForFunction(() => window.__rk?.game.scene.isActive('title'))
  for (let i = 0; i < 2; i++) { await page.keyboard.press('ArrowRight'); await page.waitForTimeout(120) }
  const out = await page.evaluate(n => {
    const { game, press, release, held } = window.__rk, T = 16; game.scene.getScene('title').go(); game.loop.stop(); let now = performance.now()
    const s = game.scene.getScene('stage'), log = []
    const raw = () => { now += 1000 / 60; game.loop.now = now; for (const e of ['prestep', 'step']) game.events.emit(e, now, 1000 / 60); game.scene.update(now, 1000 / 60); game.events.emit('poststep', now, 1000 / 60) }
    const set = (k, on) => on ? (held[k] || press(k)) : release(k)
    const X = () => s.p.x / T, foot = () => s.p.body.bottom / T, ground = () => s.p.body.blocked.down || s.p.body.touching.down
    const f = k => { while (k--) { const e = s.foes.find(e => e.type !== 'quant' && Math.abs(e.s.x - s.p.x) < 150 && Math.abs(e.s.y - s.p.y) < 16 && Math.sign(e.s.x - s.p.x) === s.face); set('throw', !!e || s.botFire); raw() } }
    const steer = (x, tol = 4) => { const d = x * T - s.p.x; set('left', d < -tol); set('right', d > tol) }
    const stop = () => { set('left', false); set('right', false); set('jump', false) }
    const voice = w => { let i = 90; while (s.world !== w && i--) { if (s.bassCd <= 0) { press('bass'); raw(); release('bass') } else f(1) } }
    const walk = (x, max = 900) => { while (max-- && Math.abs(s.p.x - x * T) > 4) { const dir = Math.sign(x * T - s.p.x), e = s.foes.find(e => e.type === 'walker' && (e.s.x - s.p.x) * dir > 0 && Math.abs(e.s.x - s.p.x) < 44 && Math.abs(e.s.y - s.p.y) < 20), q = s.foes.find(e => e.type === 'quant' && ['shake', 'fall'].includes(e.st) && Math.abs(e.x0 - s.p.x) < 60 && (e.x0 - s.p.x) * dir > 22)
      if (q) stop(); else if (e) stop(), set(dir > 0 ? 'left' : 'right', Math.abs(e.s.x - s.p.x) < 26), s.face = dir; else steer(x); f(1) } stop(); f(6); return Math.abs(s.p.x - x * T) < 12 }
    const jump = () => { let i = 20; while (i-- && !ground()) f(1); release('jump'); press('jump'); i = 8; while (i-- && ground()) f(1) }
    const hop = x => { jump(); let i = 130; while (i-- && !ground()) { steer(typeof x === 'function' ? x() : x); f(1) } stop(); f(4) }
    const on = (c, i) => { const k = s.plates.find(k => k.c === s.d.curves[c] && k.i === i); return !!k && Math.abs(k.s.x - s.p.x) < 26 && Math.abs(k.s.body.top - s.p.body.bottom) < 10 }
    const plate = (c, i) => s.plates.find(k => k.c === s.d.curves[c] && k.i === i)
    const pass = (name, fn, ok) => { for (let i = 0; i < 10; i++) { fn(); stop(); if (ok()) { log.push(`${name}:${i + 1}`); return } log.push(`(${name} miss ${X().toFixed(1)},${foot().toFixed(1)}${s.busy ? ' fell' : ''})`); let k = 200; while (k-- && (s.busy || !ground())) f(1) } throw new Error(`${name} failed at ${X().toFixed(1)},${foot().toFixed(1)} world ${s.world} hp ${s.hp}`) }
    const got = i => () => s.got.has(i)
    try {
      f(30 + n * 17)
      walk(20.5); if (!s.hasBass) throw new Error('no voice')
      pass('other side', () => { voice(0); f(60); walk(26.2); for (let i = 0; i < 5; i++) { hop(29 + i * 4); if (!on(0, i)) return; if (i < 4) walk(30 + i * 4, 40) } f(10) }, got(0))
      pass('rise', () => { if (!on(0, 4)) { voice(0); f(60); walk(26.2); for (let i = 0; i < 5; i++) { hop(29 + i * 4); if (!on(0, i)) return; if (i < 4) walk(30 + i * 4, 40) } } voice(1); f(60); walk(45.9, 40); hop(49.5) }, () => X() > 48 && foot() < 12.5)
      pass('wolfheart', () => { walk(60.6); hop(63); walk(64.8); hop(68); walk(69) }, got(1))
      const sine = () => { walk(76.2); for (let i = 0; i < 7; i++) { let w = 400; while (w-- && !(plate(1, i).s.body.top / T > foot() - 2.6 && plate(1, i).s.body.top / T < foot() + 3.5)) f(1); hop(80 + i * 3.6); if (!on(1, i)) return; if (i < 6) walk(80.7 + i * 3.6, 30) } walk(102.3, 30); hop(105) }
      pass('sine', sine, () => X() > 103 && foot() < 13.5)
      const ride = i => { hop(120.8 + i * 4.6); return on(2, i) }
      pass('dead heart', () => { voice(0); f(50); walk(117.2); let w = 400; while (w-- && plate(2, 0).s.y / T < 12.2) f(1); if (!ride(0)) return; walk(121.4, 30); w = 400; while (w-- && Math.abs(plate(2, 1).s.y - plate(2, 0).s.y) > 40) f(1); if (!ride(1)) return; w = 500; while (w-- && plate(2, 1).s.y / T > 9.8) f(1); jump(); f(30); stop(); f(20) }, got(2))
      pass('dead world', () => { if (!on(2, 1)) { voice(0); f(50); walk(117.2); if (!ride(0)) return; walk(121.4, 30); if (!ride(1)) return } walk(126, 30); let w = 400; while (w-- && Math.abs(plate(2, 2).s.y - plate(2, 1).s.y) > 40) f(1); if (!ride(2)) return; walk(130.6, 30); hop(134.2) }, () => X() > 132.6 && foot() < 13.5)
      pass('gate record', () => { if (X() < 146) { voice(1); walk(143) } voice(0); f(60); walk(147.2); hop(149); if (!on(3, 0)) return; voice(1); f(60); jump(); f(26); stop(); f(20) }, got(3))
      pass('gates', () => { voice(1); walk(156); voice(0); walk(163.5); voice(1); walk(170) }, () => X() > 169)
      const drums = () => { walk(175.2); jump(); let next = 0, i = 60 * 20; while (i-- && !s.busy && !(ground() && X() > 214.4 && foot() < 13.4)) { const k = s.kegs[next]; if (k && k.t > .12) next++; if (next === 5 && !s.got.has(4) && s.kegs[4].t > 0) next = 4; if (next === 5 && !s.got.has(4)) next = 4; steer(next < 9 ? s.kegs[next].s.x / T : 216.5, 3); f(1) } stop() }
      pass('nine drums', drums, () => X() > 214.3 && s.got.has(4))
      pass('steps', () => { walk(231.6); voice(0); f(55); hop(235); if (!on(4, 0)) return
        for (const [i, w] of [[1, 1], [3, 0], [5, 1]]) { voice(1 - w); f(60); walk(235.5 + (i - 1) * 3, 30); hop(235 + i * 3); if (!on(4, i)) return; voice(w); f(62); if (i < 5) { walk(235.5 + i * 3, 30); hop(235 + (i + 1) * 3); if (!on(4, i + 1)) return } }
        walk(250.6, 30); hop(253) }, () => X() > 251.6 && foot() < 13.5)
      set('right', true); let i = 500; while (i-- && s.bossState === 'none') f(1); stop(); const time = s.clock; i = 60 * 150
      while (i-- && s.bossState === 'fight') {
        const o = s.boss, dx = o.s.x - s.p.x, a = Math.abs(dx), side = Math.sign(dx) || 1, low = o.s.y > s.p.y - 40; let dir = 0
        const inc = s.hazards.find(h => h.kind === 'tone' && Math.hypot(h.s.x - s.p.x, h.s.y - s.p.y) < 70), l = s.hazards.find(h => h.kind === 'quant' && Math.abs(h.s.x - s.p.x) < 30)
        if (inc && s.bassCd <= 0) { press('bass'); raw(); release('bass'); continue }
        if (l) dir = s.p.x > l.s.x ? 1 : -1; else if (a < 95) dir = (s.p.x < 258 * T ? 1 : s.p.x > 286 * T ? -1 : -side); else if (low && s.face !== side) dir = side; else if (a > 210) dir = side
        set('left', dir < 0); set('right', dir > 0); s.botFire = low && s.face === side; if (a < 60 && low && ground()) { release('jump'); press('jump') } else if (s.p.body.velocity.y > 0) release('jump'); f(1)
      }
      s.botFire = false; stop(); log.push(`boss ${(s.clock - time).toFixed(0)}s`); i = 60 * 20; while (i-- && !s.done) f(1)
    } catch (e) { log.push(e.message) }
    return { done: s.done, rec: [...s.got].join(''), hp: s.hp, deaths: s.deaths, clock: +s.clock.toFixed(1), log: log.join(' ') }
  }, n)
  await page.close(); return { ...out, errors }
}
const r = await Promise.all(Array.from({ length: runs }, (_, i) => one(i))); await b.close(); r.forEach((x, i) => console.log(i, JSON.stringify(x)))
const bad = r.filter(x => !x.done || x.rec.length < 5 || x.errors.length).length; console.log(bad ? `FAIL ${bad}/${runs}` : `PASS ${runs}/${runs}`); process.exit(bad ? 1 : 0)
