// Plays Karadimitris's stage from start to end with a player's keys only, collecting all five records on the way.
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import path from 'node:path'
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright') } catch { pw = createRequire('/opt/')('playwright') }
const runs = Number(process.argv[2] ?? 3), b = await pw.chromium.launch()
const one = async n => {
  const page = await b.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message))
  await page.addInitScript(seed => { let a = seed; Math.random = () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296 } }, 77 + n * 991)
  await page.goto(pathToFileURL(path.resolve('dist/index.html')).href); await page.waitForFunction(() => window.__rk?.game.scene.isActive('title'))
  await page.keyboard.press('ArrowRight'); await page.waitForTimeout(150)
  const out = await page.evaluate(() => {
    const { game, press, release, held } = window.__rk, T = 16; game.scene.getScene('title').go(); game.loop.stop(); let now = performance.now(), frames = 0
    const s = game.scene.getScene('stage'), log = []
    const raw = () => { frames++; now += 1000 / 60; game.loop.now = now; for (const e of ['prestep', 'step']) game.events.emit(e, now, 1000 / 60); game.scene.update(now, 1000 / 60); game.events.emit('poststep', now, 1000 / 60) }
    const set = (k, on) => on ? (held[k] || press(k)) : release(k)
    const X = () => s.p.x / T, foot = () => s.p.body.bottom / T, ground = () => s.p.body.blocked.down || s.p.body.touching.down
    const f = n => { while (n--) { const e = s.foes.find(e => e.type !== 'quant' && Math.abs(e.s.x - s.p.x) < 150 && Math.abs(e.s.y - s.p.y) < 16 && Math.sign(e.s.x - s.p.x) === s.face); set('throw', !!e || s.botFire); raw() } }
    const steer = (x, tol = 4) => { const d = x * T - s.p.x; set('left', d < -tol); set('right', d > tol) }
    const stop = () => { set('left', false); set('right', false); set('jump', false) }
    const light = w => { let i = 60; while (s.world !== w && i--) { if (s.bassCd <= 0) { press('bass'); raw(); release('bass') } else f(1) } }
    // Walk to x, dodging falling lights and stepping back from enemies.
    const walk = (x, max = 900) => { while (max-- && Math.abs(s.p.x - x * T) > 4) { const dir = Math.sign(x * T - s.p.x), e = s.foes.find(e => e.type === 'walker' && (e.s.x - s.p.x) * dir > 0 && Math.abs(e.s.x - s.p.x) < 44 && Math.abs(e.s.y - s.p.y) < 20), q = s.foes.find(e => e.type === 'quant' && ['shake', 'fall'].includes(e.st) && Math.abs(e.x0 - s.p.x) < 60 && (e.x0 - s.p.x) * dir > 22)
      if (q) stop(); else if (e) stop(), set(dir > 0 ? 'left' : 'right', Math.abs(e.s.x - s.p.x) < 26), s.face = dir; else steer(x); f(1) } stop(); f(6); return Math.abs(s.p.x - x * T) < 12 }
    // Jump to x. World w is switched on in the air, near the top of the jump.
    const hop = (x, w) => { press('jump'); f(3); let i = 120, y = foot(); while (i-- && !ground()) { steer(x); if (w !== undefined && s.world !== w && s.p.body.velocity.y > -90 && s.bassCd <= 0) { press('bass'); raw(); release('bass') } else f(1) } stop(); f(5) }
    // Try a passage until it works; a fall puts the player back on the last ground.
    const pass = (name, fn, ok) => { for (let i = 0; i < 8; i++) { fn(); if (ok()) { log.push(`${name}:${i + 1}`); return } log.push(`(${name} miss ${X().toFixed(1)},${foot().toFixed(1)}${s.busy ? ' fell' : ''})`); let k = 200; while (k-- && (s.busy || !ground())) f(1) } throw new Error(`${name} failed at ${X().toFixed(1)},${foot().toFixed(1)} world ${s.world} hp ${s.hp}`) }
    const got = i => () => s.got.has(i)
    try {
      f(30)
      pass('blackbird', () => { walk(11.5); hop(13.5); walk(15.3); hop(18.5); walk(20); hop(24); walk(24.5) }, got(0))
      pass('street', () => { walk(29.4); hop(34) }, () => X() > 32.5 && foot() < 18.5)
      walk(44); if (!s.hasBass) throw new Error('no light'); walk(48); light(1); walk(53); light(1); walk(61.4)
      const step = (name, from, to, w, y, k) => pass(name, () => { if (X() < from - 3) k(); walk(from); hop(to, w) }, () => Math.abs(X() - to) < 2.4 && Math.abs(foot() - y) < .3 && ground())
      pass('bridge', () => { walk(61.2); light(1); walk(66.4); if (foot() > 18.3) return; hop(69.5, 0); if (foot() > 18.3 || s.world) return; walk(71.3); hop(74.5, 1); if (foot() > 18.3) return; walk(76.3); hop(79.5, 0); if (foot() > 18.3) return; walk(81.3); hop(84.3, 1); if (foot() > 18.3) return; walk(85.3); hop(88.4) }, () => X() > 87)
      pass('justice', () => { walk(105.6); hop(103); if (foot() > 16.2) return; s.face = -1; press('left'); f(1); release('left'); s.botFire = true; let i = 260; while (i-- && s.pans[0].R.y > 12.5 * T) f(1); s.botFire = false; walk(104); hop(107.6); walk(109.5) }, got(1))
      pass('lift', () => { walk(115.8); let i = 600; while (i-- && s.rivers[0].st !== 'rest') f(1); hop(121.5); if (foot() > 19) return; walk(121.8, 60); light(s.world ? 0 : 1); i = 400; while (i-- && s.rivers[0].st !== 'hold') f(1); walk(122.4, 30); hop(127.2) }, () => X() > 126 && foot() < 10.5)
      pass('lane', () => { light(0); walk(134); hop(136.5); walk(137.4); light(0); hop(141.5); f(10) }, got(2))
      pass('lane out', () => { light(0); walk(145.5); f(40) }, () => X() > 144 && foot() > 9.5)
      const float = (x, until) => { let i = 400; while (i-- && !until() && !s.busy) { steer(x); f(1) } }
      pass('whirlwind', () => { walk(149.3); light(1); press('jump'); f(3); float(154, () => foot() < 8); release('jump'); float(161.8, () => X() > 159.5); float(162, got(3)); float(162, () => foot() < 5.5); float(170, () => X() > 168); float(170, () => foot() < 8); float(177, ground); stop() }, () => X() > 174.5 && foot() < 12.5 && s.got.has(3))
      pass('blackbird ride', () => { walk(188); let i = 900; while (i-- && s.rivers[1].st !== 'rest') f(1); hop(191.5); if (foot() > 13) return; walk(191.6, 40); light(s.world ? 0 : 1); i = 700; while (i-- && s.rivers[1].st !== 'hold' && !s.busy) { steer(s.rivers[1].head.x / T, 5); f(1) } stop(); walk(211.3, 40); hop(215) }, () => X() > 213.8 && foot() < 12.5)
      pass('seven steps', () => { walk(222.8); light(0); hop(226, 1); for (const [i, x] of [230, 234, 238, 242, 246, 250.5].entries()) { if (Math.abs(foot() - (11 - i)) > .3) return; walk(x - 3.3); hop(x, i % 2 ? 1 : 0) } f(20) }, got(4))
      const inBoss = () => s.bossState !== 'none'
      walk(253.2); set('right', true); let i = 400; while (i-- && !inBoss()) f(1); stop()
      const time = s.clock; i = 60 * 150
      while (i-- && s.bossState === 'fight') {
        const o = s.boss, dx = o.s.x - s.p.x, a = Math.abs(dx), side = Math.sign(dx); let dir = 0
        if (!o.air && s.world !== s.mask && s.bassCd <= 0) { press('bass'); raw(); release('bass'); continue }
        if (o.air) { if (a < 90 && o.s.y > (14 * T - 100)) dir = -side } else if (a > 170) dir = side; else if (a < 70) dir = -side; else if (s.face !== side) dir = side
        const h = s.hazards.find(h => h.kind === 'page' && Math.abs(h.s.x - s.p.x) < 44 && (h.s.x - s.p.x) * h.s.body.velocity.x < 0 && h.s.y > s.p.y - 20), l = s.hazards.find(h => h.kind === 'quant' && Math.abs(h.s.x - s.p.x) < 30); if (l) dir = s.p.x > l.s.x ? 1 : -1
        set('left', dir < 0); set('right', dir > 0); s.botFire = !o.air && s.world === s.mask; if (h && ground()) { release('jump'); press('jump') } else if (s.p.body.velocity.y > 0) release('jump'); f(1)
      }
      s.botFire = false; stop(); log.push(`boss ${(s.clock - time).toFixed(0)}s`); i = 60 * 20; while (i-- && !s.done) f(1)
    } catch (e) { log.push(e.message) }
    return { done: s.done, rec: s.got.size, hp: s.hp, deaths: s.deaths, clock: +s.clock.toFixed(1), log: log.join(' '), saved: localStorage.getItem('klemmeni-lista') }
  })
  if (n === 0) { await page.evaluate(() => { const { game } = window.__rk; game.step(performance.now() + 1e6, 16) }); await page.screenshot({ path: 'test/shots/theatre-end.png' }).catch(() => {}) }
  await page.close(); return { ...out, errors }
}
const r = await Promise.all(Array.from({ length: runs }, (_, i) => one(i))); await b.close(); r.forEach((x, i) => console.log(i, JSON.stringify(x)))
const bad = r.filter(x => !x.done || x.rec < 5 || x.errors.length).length; console.log(bad ? `FAIL ${bad}/${runs}` : `PASS ${runs}/${runs}`); process.exit(bad ? 1 : 0)
