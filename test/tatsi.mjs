// Plays Tatsi's stage from start to end with a player's keys only, collecting all five records on the way.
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
    const { game, press, release, held } = window.__rk, T = 16; window.__rk.play(6); game.loop.stop(); let now = performance.now()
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
    // The tide: wait for the start of a loud or a quiet half, so there is time to use it.
    const loud = () => { let w = 1200; while (w-- && !(s.loud > .95 && s.beat.bar % 8 < 7 && s.beat.bar % 8 > 3)) f(1) }, calm = () => { let w = 1200; while (w-- && !(s.loud < .05 && s.beat.bar % 8 < 3)) f(1) }
    const embark = (x, dir = 1) => { if (s.riding()) return; walk(x); set(dir > 0 ? 'right' : 'left', true); f(2); stop(); f(3); tap(); f(3); if (s.board) hop(() => s.board ? s.board.x / T : x) }
    const sail = (x, max = 420) => { while (max-- && s.riding() && Math.abs(X() - x) > .4) { steer(x); f(1) } stop() }
    const climb = x => { let w = 1300; while (w-- && s.riding() && !(s.loud > .95 && s.beat.bar % 8 < 7)) { f(1) } if (s.riding()) hop(x) }
    const pass = (name, fn, ok) => { for (let i = 0; i < 10; i++) { fn(); stop(); if (ok()) { log.push(`${name}:${i + 1}`); return } log.push(`(${name} miss ${X().toFixed(1)},${foot().toFixed(1)}${s.busy ? ' fell' : ''})`); let k = 200; while (k-- && (s.busy || !ground())) f(1) } throw new Error(`${name} failed at ${X().toFixed(1)},${foot().toFixed(1)} world ${s.world} hp ${s.hp}`) }
    const got = i => () => s.got.has(i)
    try {
      f(30 + n * 17)
      f(Math.floor(Math.random() * 110)) // Start anywhere in the bar, so runs differ.
      walk(19); if (!s.hasBass) throw new Error('no plank')
      pass('first water', () => { embark(29.2); sail(50.6); climb(53) }, () => X() > 52 && foot() < 15.5)
      pass('cave', () => { if (X() > 84) return; embark(63.2); sail(69.5); calm(); sail(88) }, () => X() > 85 && s.riding())
      pass('out of the cave', () => { if (!s.riding()) { embark(63.2); sail(69.5); calm(); sail(88) } sail(90.4); climb(93) }, () => X() > 92 && foot() < 15.5)
      pass('burning', () => { embark(103.2); sail(110.4); climb(113.4) }, () => X() > 112 && foot() < 14.5)
      pass('world', () => { walk(115); hop(115) }, got(0))
      pass('on', () => { if (X() < 111) { embark(103.2); sail(110.4); climb(113.4) } embark(117.4); sail(132.4); climb(135.2) }, () => X() > 134 && foot() < 15.5)
      const tear = x => { const k = s.d.tears.find(k => k[0] === x), t = () => (s.clock / 1.9 + k[3]) % 1; walk(x - 1.5); let w = 300; while (w-- && !(t() > .73 && t() < .8)) f(1); walk(x + 1.3) }
      pass('tears', () => { for (const x of [142, 145.5]) tear(x); walk(147.3); hop(147.3) }, got(3))
      for (const x of [149, 152.5]) tear(x)
      pass('wreck', () => { embark(159.2); sail(166.5); climb(169) }, () => X() > 166 && foot() < 14.5)
      if (s.souls < 3) throw new Error('castaways ' + s.souls)
      pass('mast', () => { if (foot() > 14.5) { embark(159.2); sail(166.5); climb(169) } walk(171.3); hop(171.5); walk(172.6, 60); hop(174.4); walk(175, 60); hop(175) }, got(2))
      pass('off the wreck', () => { if (X() < 165) { embark(159.2); sail(182.3) } else if (X() < 184) { walk(177.2); let w = 60; while (w-- && !ground()) f(1); if (!ground() || s.busy) return; walk(175.2); set('right', true); f(2); stop(); tap(); f(2); if (!s.board) return; hop(() => s.board ? s.board.x / T : 178); sail(182.3) } climb(185.4) }, () => X() > 184 && foot() < 15.5)
      pass('shadow', () => { walk(200); hop(200.5); walk(202.2, 60); hop(205); walk(206, 60); hop(206) }, got(4))
      pass('past the shades', () => walk(215.2), () => X() > 214 && foot() < 15.5)
      pass('last sea', () => { if (X() < 217) embark(215.2); sail(223.5); calm(); sail(238.4); climb(241.5) }, () => X() > 240 && foot() < 15.5)
      set('right', true); let i = 500; while (i-- && s.bossState === 'none') f(1); stop(); const time = s.clock; i = 60 * 150
      while (i-- && s.bossState === 'fight') {
        // Loud: stay on the pier and jump the screams. Quiet: take the plank, throw on the way in, and ram.
        const o = s.boss, bar = s.beat.bar % 8, x = s.p.x, h = s.hazards.find(h => Math.hypot(h.s.x - x, h.s.y - s.p.y) < 52 && Math.sign(x - h.s.x) === Math.sign(h.s.body.velocity.x)); if (s.busy) { f(1); continue }
        s.botFire = s.loud < .5 && Math.abs(o.s.y - s.p.y) < 40 && s.face === Math.sign(o.s.x - x) || s.hazards.some(h => Math.abs(h.s.x - x) < 130 && Math.abs(h.s.y - s.p.y) < 13 && Math.sign(h.s.x - x) === s.face)
        if (s.riding()) { if (bar < 4 && s.loud < .5) steer(o.s.x / T); else if (s.loud > .9) { hop(251); continue } else steer(254.6); if (h) { release('jump'); press('jump') } f(1) }
        else if (ground()) { if (s.loud < .3 && bar < 2) { s.botFire = false; embark(252.4) } else { steer(250); if (Math.abs(x - 250 * T) < 6 && s.face < 0) { stop(); s.face = 1 } if (h) { release('jump'); press('jump') } f(1) } }
        else { steer(s.board ? s.board.x / T : 250); f(1) }
      }
      s.botFire = false; stop(); log.push(`boss ${(s.clock - time).toFixed(0)}s`); i = 60 * 20; while (i-- && !s.done) f(1)
    } catch (e) { log.push(e.message) }
    return { done: s.done, rec: [...s.got].join(''), hp: s.hp, deaths: s.deaths, clock: +s.clock.toFixed(1), log: log.join(' ') }
  }, n)
  await page.close(); return { ...out, errors }
}
const r = await Promise.all(Array.from({ length: runs }, (_, i) => one(i))); await b.close(); r.forEach((x, i) => console.log(i, JSON.stringify(x)))
const bad = r.filter(x => !x.done || x.rec.length < 5 || x.errors.length).length; console.log(bad ? `FAIL ${bad}/${runs}` : `PASS ${runs}/${runs}`); process.exit(bad ? 1 : 0)
