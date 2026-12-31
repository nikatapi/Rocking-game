// Plays Kourelis's stage from start to end with a player's keys only, collecting all five records on the way.
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import path from 'node:path'
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright') } catch { pw = createRequire('/opt/')('playwright') }
const runs = Number(process.argv[2] ?? 3), b = await pw.chromium.launch()
const one = async n => {
  const page = await b.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message))
  await page.addInitScript(seed => { let a = seed; Math.random = () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296 } }, 77 + n * 991)
  await page.goto(pathToFileURL(path.resolve('dist/index.html')).href); await page.waitForFunction(() => window.__rk?.game.scene.isActive('title'))
  const out = await page.evaluate(n => {
    const { game, press, release, held } = window.__rk, T = 16; window.__rk.play(7); game.loop.stop(); let now = performance.now()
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
    // Swing on socket i: plug in, pump with the arc, and let go on the way up once `done` says so; then steer to x.
    const swing = (i, done, x, jumpOff = true) => {
      let w = 60; while (w-- && s.near !== i && !s.busy) f(1); if (s.near !== i) return false; while (s.bassCd > 0) f(1); tap(); w = 900; const k = s.socks[i]
      while (w-- && s.hook && !s.busy) { const v = s.p.body.velocity.x - k.vx, dx = s.p.x - k.x; set('right', Math.abs(v) < 12 ? dx < 0 : v > 0); set('left', Math.abs(v) < 12 ? dx > 0 : v < 0); if (done(dx / T, (s.p.y - k.y) / T, v)) { if (jumpOff) { release('jump'); press('jump') } else { tap(); break } f(1) } else f(1) }
      if (x !== undefined) fly(x); return true
    }
    const fly = x => { let w = 200; while (w-- && !ground() && !s.busy) { steer(x); f(1) } stop() }
    const out = (d, dir = 1) => (dx, dy, v) => dx * dir > d && v * dir > 20
    // Run off an edge at x and jump, to be in reach of a socket.
    const leapAt = (x, dir = 1, wait = 6) => { walk(x); set(dir > 0 ? 'right' : 'left', true); f(3); release('jump'); press('jump'); f(wait) }
    const pass = (name, fn, ok) => { for (let i = 0; i < 10; i++) { fn(); stop(); if (ok()) { log.push(`${name}:${i + 1}`); return } log.push(`(${name} miss ${X().toFixed(1)},${foot().toFixed(1)}${s.busy ? ' fell' : ''})`); let k = 200; while (k-- && (s.busy || !ground())) f(1) } throw new Error(`${name} failed at ${X().toFixed(1)},${foot().toFixed(1)} world ${s.world} hp ${s.hp}`) }
    const got = i => () => s.got.has(i)
    try {
      f(30 + n * 17)
      f(Math.floor(Math.random() * 110)) // Start anywhere in the bar, so runs differ.
      walk(17); let g = 200; while (g-- && X() < 40 && !(foot() > 16.5 && ground())) f(1)
      if (!s.hasBass) throw new Error('no cable')
      pass('cellar', () => walk(3.4), got(0))
      pass('up', () => { walk(19); hop(19); walk(19, 40); hop(21.5) }, () => X() > 20 && foot() < 12.5)
      pass('first swing', () => { leapAt(29.3); swing(0, out(2.8), 42) }, () => X() > 40 && foot() < 17.5)
      pass('amps', () => { walk(51.5); swing(1, out(2.2), 59) }, () => X() > 56.5 && foot() < 10.5)
      pass('strings', () => { if (ground()) { if (X() < 57) { walk(51.5); swing(1, out(2.2), 59) } if (X() < 62) { walk(62.5); f(20) } leapAt(65.2) ; swing(2, out(3)) } const go = (i, d) => { let w = 70; set('right', true); while (w-- && s.near !== i && !ground() && !s.busy) f(1); stop(); return swing(i, out(d)) }; if (go(3, 3)) go(4, 3); fly(93) }, () => X() > 91 && foot() < 17.5)
      if (!s.got.has(1)) pass('record 1', () => { leapAt(92.6, -1); swing(4, out(3, -1)); let w = 70; set('left', true); while (w-- && s.near !== 3 && !ground() && !s.busy) f(1); stop(); swing(3, out(3)); w = 70; set('right', true); while (w-- && s.near !== 4 && !ground() && !s.busy) f(1); stop(); swing(4, out(3), 93) }, got(1))
      pass('bayou', () => { if (X() > 113) return; leapAt(99.2, 1, 9); let w = 40; while (w-- && s.near !== 5 && !s.busy) f(1); swing(5, (dx, dy, v) => dx > 5.4 && v > 0, 116) }, () => X() > 113.5 && foot() < 17.5)
      if (!s.got.has(2)) pass('nola', () => { leapAt(114.8, -1, 9); swing(5, (dx, dy, v) => s.got.has(2) && dx > 5.4 && v > 0, 116) }, got(2))
      pass('raven 1', () => { walk(124.4); f(75) }, () => s.raven.i > 0)
      pass('raven 2', () => { leapAt(129.2); swing(6, out(2.6), 140); f(75) }, () => X() > 137 && foot() < 12.5 && s.raven.i > 1)
      pass('raven 3', () => { if (foot() > 13) { leapAt(129.2); swing(6, out(2.6), 140) } leapAt(141.3); swing(7, out(2.3), 151); walk(151, 60); f(80); hop(151) }, got(4))
      pass('down', () => { if (X() > 159) return; leapAt(152.2); swing(8, out(2.5), 162) }, () => X() > 159.5 && foot() < 17.5)
      pass('spiral', () => { if (X() < 175) leapAt(169.2); else leapAt(180.8, -1); if (!swing(9, out(3.6))) return; let w = 60; set('right', true); while (w-- && s.near !== 10 && !ground() && !s.busy) f(1); stop(); if (!swing(10, out(2.2))) return; w = 60; set('right', true); while (w-- && s.near !== 11 && !ground() && !s.busy) f(1); stop(); swing(11, out(1.4), 191) ; if (foot() < 5) { walk(191.5, 60); hop(191.5) } }, got(3))
      pass('backstage', () => { if (X() < 188) { fly(188) } walk(202) }, () => X() > 200 && foot() < 17.5)
      pass('last swing', () => { leapAt(203.2); swing(12, out(3), 216) }, () => X() > 213.5 && foot() < 17.5)
      set('right', true); let i = 500; while (i-- && s.bossState === 'none') f(1); stop(); const time = s.clock; i = 60 * 150
      while (i-- && s.bossState === 'fight') {
        // Hang on a socket out of the waves, swing into the kit when it is in reach, throw while it breathes.
        const o = s.boss, x = s.p.x, w = s.hazards.find(h => h.kind === 'wave' && Math.abs(h.s.x - x) < 44 && Math.sign(x - h.s.x) === Math.sign(h.s.body.velocity.x)); if (s.busy) { f(1); continue }
        const side = Math.sign(o.s.x - x) || 1, far = Math.abs(o.s.x - x), socks = [13, 14, 15].map(i => ({ i, k: s.socks[i] })), best = socks.sort((a, b) => Math.abs(a.k.x - o.s.x) - Math.abs(b.k.x - o.s.x))[0]
        s.botFire = s.face === side && far < 200
        if (s.hook) { const k = s.socks[s.hook.i], v = s.p.body.velocity.x; set('right', Math.abs(v) < 12 ? s.p.x < k.x : v > 0); set('left', Math.abs(v) < 12 ? s.p.x > k.x : v < 0); if (Math.abs(k.x - o.s.x) > 118) { tap(); continue } f(1); continue }
        if (s.near === best.i && s.bassCd <= 0 && Math.abs(best.k.x - x) > 40) { tap(); continue }
        if (ground()) { const goal = best.k.x - Math.sign(best.k.x - x || 1) * 84; steer(goal / T); if (w) { release('jump'); press('jump') } } else steer((best.k.x - side * 84) / T)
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
