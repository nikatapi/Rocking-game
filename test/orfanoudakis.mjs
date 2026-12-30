// Plays Orfanoudakis's stage from start to end with a player's keys only, collecting all five records on the way.
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import path from 'node:path'
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright') } catch { pw = createRequire('/opt/')('playwright') }
const runs = Number(process.argv[2] ?? 3), b = await pw.chromium.launch()
const one = async n => {
  const page = await b.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message))
  await page.addInitScript(seed => { let a = seed; Math.random = () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296 } }, 77 + n * 991)
  await page.goto(pathToFileURL(path.resolve('dist/index.html')).href); await page.waitForFunction(() => window.__rk?.game.scene.isActive('title'))
  for (let i = 0; i < 4; i++) { await page.keyboard.press('ArrowRight'); await page.waitForTimeout(120) }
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
    const C = () => s.crease(), tap = () => { let i = 60; while (i-- && s.bassCd > 0) f(1); press('bass'); raw(); release('bass'); f(3) }
    // Walk to a crease and fold; jump = fold at the top of a jump; air = jump out towards it over the void.
    const foldAt = (x, jumpFirst = false) => { walk(x); if (jumpFirst) { release('jump'); press('jump'); let i = 40; f(2); while (i-- && s.p.body.velocity.y < -20) f(1) } tap(); let i = 160; while (i-- && !ground()) f(1); stop(); f(4) }
    const foldAir = (edge, x) => { walk(edge); jump(); let i = 90; while (i-- && !s.busy && Math.abs(s.p.x - x * T) > 10) { steer(x); f(1) } tap(); i = 160; while (i-- && !ground()) f(1); stop(); f(4) }
    const pass = (name, fn, ok) => { for (let i = 0; i < 10; i++) { fn(); stop(); if (ok()) { log.push(`${name}:${i + 1}`); return } log.push(`(${name} miss ${X().toFixed(1)},${foot().toFixed(1)}${s.busy ? ' fell' : ''})`); let k = 200; while (k-- && (s.busy || !ground())) f(1) } throw new Error(`${name} failed at ${X().toFixed(1)},${foot().toFixed(1)} world ${s.world} hp ${s.hp}`) }
    const got = i => () => s.got.has(i)
    try {
      f(30 + n * 17)
      walk(20.5); if (!s.hasBass) throw new Error('no map')
      pass('first fold', () => foldAt(26), () => X() > 50)
      pass('roof', () => foldAt(57), () => X() > 59 && foot() < 14.5)
      pass('remedy', () => { if (foot() > 15) foldAt(57); walk(63.5); hop(63.5) }, got(0))
      walk(66.5)
      pass('mid-air', () => foldAir(73.4, 77.5), () => X() > 89 && foot() < 12.5)
      const bridge = to => { walk(103.2); f(130); let i = 0; for (const x of [108, 112.5, 117.5]) { hop(x); if (s.busy || !ground() || foot() > 13) return false } if (to === 1) { walk(117.5); hop(117.5); return true } for (const x of [122.5, 127.3, 133]) { walk(x - 3.6, 30); hop(x) } return true }
      pass('hand', () => bridge(1), got(1))
      pass('eraser', () => { if (X() > 115 && X() < 120) { walk(118.6); hop(122.5); walk(123.6, 20); hop(127.3); walk(128.5, 20); hop(133) } else bridge(2) }, () => X() > 130.5 && foot() < 12.5)
      pass('roots', () => { if (foot() < 15) foldAt(146); walk(143.5); hop(143.5) }, got(2))
      pass('back up', () => foldAt(136), () => foot() < 13)
      pass('mid-air 2', () => foldAir(150.4, 154.5), () => X() > 159 && foot() < 13.5)
      pass('sky', () => { if (foot() > 8) foldAt(174); walk(169.5); hop(169.5) }, got(3))
      walk(172.5); f(60)
      pass('false ground', () => { walk(175.4); hop(181.5); if (s.busy) return; walk(182.6, 40); hop(187.5); if (s.busy) return; walk(188.6, 40); hop(193.5); if (s.busy) return; walk(194.6, 40); hop(199.5) }, () => X() > 197.5 && foot() < 13.5)
      pass('seven', () => { walk(200.5); walk(215.5); walk(217); hop(217) }, got(4))
      pass('last gap', () => { walk(221.3); hop(228) }, () => X() > 225.5 && foot() < 13.5)
      set('right', true); let i = 500; while (i-- && s.bossState === 'none') f(1); stop(); const time = s.clock; i = 60 * 150
      while (i-- && s.bossState === 'fight') {
        // Keep clear of the X, hop the ink, throw at the hinge from the top of a jump, fold when a foot is on a crease.
        const o = s.boss, k = s.foot, x = s.p.x, dx = o.s.x - x, a = Math.abs(dx), side = Math.sign(dx) || 1; let dir = 0
        const pin = s.hazards.find(h => h.kind === 'quant' && Math.abs(h.s.x - x) < 30), ink = s.hazards.find(h => h.kind === 'wave' && Math.abs(h.s.x - x) < 52)
        if (s.crease()?.from[0] > 231 && s.bassCd <= 0 && [234, 262].some(c => [k.a, k.b].some(v => Math.abs(v - c * T) < 30))) { press('bass'); raw(); release('bass'); continue }
        if (pin) dir = x > pin.s.x ? 1 : -1; else if (k.t >= 0 && Math.abs(k.to - x) < 26) dir = x > k.to ? 1 : -1; else if (a > 150) dir = side; else if (a < 60) dir = -side; else if (s.face !== side) dir = side
        if (x < 233 * T && dir < 0 || x > 265.5 * T && dir > 0) dir = -dir
        set('left', dir < 0); set('right', dir > 0); s.botFire = s.face === side && s.p.y < o.s.y + 14
        if (ground() && (ink || a < 160)) { release('jump'); press('jump') }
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
