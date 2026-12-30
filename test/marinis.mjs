// Plays Marinis's stage from start to end with a player's keys only, collecting all five records on the way.
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import path from 'node:path'
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright') } catch { pw = createRequire('/opt/')('playwright') }
const runs = Number(process.argv[2] ?? 3), b = await pw.chromium.launch()
const one = async n => {
  const page = await b.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message))
  await page.addInitScript(seed => { let a = seed; Math.random = () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296 } }, 77 + n * 991)
  await page.goto(pathToFileURL(path.resolve('dist/index.html')).href); await page.waitForFunction(() => window.__rk?.game.scene.isActive('title'))
  for (let i = 0; i < 3; i++) { await page.keyboard.press('ArrowRight'); await page.waitForTimeout(120) }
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
    // Jump, then up to n pages: early (at the top, for height) or late (back at take-off height, for distance).
    const leap = (x, n = 1, late = false) => {
      const y0 = foot(); jump(); let used = 0, i = 400
      while (i-- && !s.busy) {
        steer(x); f(1); const v = s.p.body.velocity.y
        if (used < n && !ground() && s.bassCd <= 0 && (late ? v > 0 && foot() > y0 - 1 && Math.abs(x - X()) > 1.6 : v > -10)) { press('bass'); raw(); release('bass'); used++; let k = 40; while (k-- && !ground()) { steer(x); f(1) } if (ground()) jump() }
        else if (ground()) break
      }
      stop(); f(4)
    }
    // Cover a beam that never rests: page above the head, step back off it, walk under.
    const under = x => { walk(x - 1.1); release('jump'); press('jump'); let i = 60; while (i-- && s.p.body.velocity.y < -40 || i > 56) f(1); press('bass'); raw(); release('bass'); release('jump'); f(20); walk(x - 3.2); f(16); walk(x + 2.2, 120) }
    const pass = (name, fn, ok) => { for (let i = 0; i < 10; i++) { fn(); stop(); if (ok()) { log.push(`${name}:${i + 1}`); return } log.push(`(${name} miss ${X().toFixed(1)},${foot().toFixed(1)}${s.busy ? ' fell' : ''})`); let k = 200; while (k-- && (s.busy || !ground())) f(1) } throw new Error(`${name} failed at ${X().toFixed(1)},${foot().toFixed(1)} world ${s.world} hp ${s.hp}`) }
    const got = i => () => s.got.has(i)
    try {
      f(30 + n * 17)
      walk(20.5); if (!s.hasBass) throw new Error('no booklet')
      pass('first page', () => { walk(29.3); leap(42.5, 1, true) }, () => X() > 41 && foot() < 18.5)
      pass('wall', () => { walk(51.6); leap(54.5) }, () => X() > 52.6 && foot() < 11.5)
      pass('justice', () => { if (foot() > 12) { walk(51.6); leap(54.5) } walk(53.6); leap(48, 1) }, got(0))
      pass('wall again', () => { if (foot() > 12) { walk(51.6); leap(54.5) } walk(59.4); hop(62.5) }, () => X() > 60)
      const wins = to => { walk(70.3); let i = 0; for (const x of [74, 79, 84, 89, 94]) { if (s.windows[i].st !== 'open') f(120); hop(x); if (s.busy || !ground()) return false; if (++i === to) return true } hop(99.5); return true }
      pass('ok computer', () => { if (wins(3)) leap(84, 1) }, got(1))
      pass('pop-ups', () => { let k = 200; while (k-- && s.busy) f(1); if (X() < 72) wins(9); else { for (const x of [89, 94, 99.5]) hop(x) } }, () => X() > 98 && foot() < 14.5)
      pass('beam', () => { if (X() < 98) wins(9); under(106) }, () => X() > 107)
      for (const [i, x] of [[0, 113], [1, 116.5], [2, 120]]) pass('pulse' + i, () => { walk(x - 1.2); const on = () => Math.floor(s.clock / 1.15) % 2 === i % 2; let w = 300; while (w-- && !on()) f(1); w = 300; while (w-- && on()) f(1); walk(x + 1.6, 70) }, () => X() > x + .8)
      pass('beam 2', () => under(126), () => X() > 127)
      pass('open door', () => { walk(138); f(20); if (foot() < 8) walk(145.5) }, got(2))
      walk(146.8); hop(148.4); walk(147.2)
      pass('slash 1', () => { if (X() < 150) { walk(147.3); leap(156, 1, true) } }, () => X() > 154.5 && foot() < 12.5)
      pass('between', () => { if (X() < 150) { walk(147.3); leap(156, 1, true) } walk(157.3); leap(161.5, 2); }, got(3))
      pass('slash 2', () => { let k = 200; while (k-- && s.busy) f(1); if (X() < 150) { walk(147.3); leap(156, 1, true) } if (X() < 160) { walk(157.3); leap(166.5, 2, true) } else if (X() < 164) hop(166.5) }, () => X() > 164 && foot() < 10.5)
      pass('slash 3', () => { if (X() < 160) { walk(157.3); leap(166.5, 2, true) } walk(167.3); leap(177.5, 1, true) }, () => X() > 175 && foot() < 12.5)
      walk(180.3); walk(192.5); pass('piano', () => { walk(195.5) }, got(4))
      pass('long gap', () => { walk(201.3); leap(217.5, 2, true) }, () => X() > 215 && foot() < 12.5)
      pass('last gap', () => { walk(235.2); hop(242) }, () => X() > 239.5 && foot() < 13.5)
      set('right', true); let i = 500; while (i-- && s.bossState === 'none') f(1); stop(); const time = s.clock; i = 60 * 150
      while (i-- && s.bossState === 'fight') {
        // Dodge the column, then jump, page, jump again and throw at screen height.
        const o = s.boss, dx = o.s.x - s.p.x, a = Math.abs(dx), side = Math.sign(dx) || 1, high = s.p.y < o.s.y + 40; let dir = 0
        const l = s.beams.filter(k => Math.abs(k.x - s.p.x) < 26).sort((p, q) => Math.abs(p.x - s.p.x) - Math.abs(q.x - s.p.x))[0]
        if (l) dir = s.p.x > 286 * T ? -1 : s.p.x < 257 * T ? 1 : s.p.x > l.x ? 1 : -1; else if (a < 60) dir = s.p.x < 262 * T ? 1 : s.p.x > 282 * T ? -1 : -side; else if (a > 130) dir = side; else if (s.face !== side) dir = side
        set('left', dir < 0); set('right', dir > 0); s.botFire = high && s.face === side
        if (ground()) { release('jump'); press('jump') } else if (s.p.body.velocity.y > -20 && !s.onLeaf() && s.pagesLeft > 0 && s.bassCd <= 0 && foot() < 11.5) { press('bass'); raw(); release('bass') }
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
