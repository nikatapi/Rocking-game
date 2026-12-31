// What the bots of the newer stages share: a player's keys only, played faster than real time.
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import path from 'node:path'
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright') } catch { pw = createRequire('/opt/')('playwright') }
/** Runs `route` (it gets the tools below) on the stage with this id, several times with different timing. */
export async function bot(id, route, runs = Number(process.argv[2] ?? 3)) {
  const b = await pw.chromium.launch()
  const limit = Number(process.env.LIMIT ?? 80) * 1000
  const one = async n => {
    const page = await b.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message))
    await page.addInitScript(seed => { let a = seed; Math.random = () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296 } }, 77 + n * 991)
    await page.goto(pathToFileURL(path.resolve('dist/index.html')).href); await page.waitForFunction(() => window.__rk?.game.scene.isActive('title'))
    const out = await page.evaluate(([n, id, src, limit]) => { window.limit = limit;
      const { game, press, release, held, stages } = window.__rk, T = 16; window.__rk.play(stages.findIndex(d => d.id === id)); game.loop.stop(); let now = performance.now()
      const s = game.scene.getScene('stage'), log = [], k = { s, T, log, held, fire: false, aim: true }
      const t0 = Date.now(); const raw = () => { if (Date.now() - t0 > (window.limit ?? 80000)) throw new Error(`STUCK at ${X().toFixed(1)},${foot().toFixed(1)}`); now += 1000 / 60; game.loop.now = now; for (const e of ['prestep', 'step']) game.events.emit(e, now, 1000 / 60); game.scene.update(now, 1000 / 60); game.events.emit('poststep', now, 1000 / 60) }
      const set = k.set = (key, on) => on ? (held[key] || press(key)) : release(key)
      const X = k.X = () => s.p.x / T, foot = k.foot = () => s.p.body.bottom / T, ground = k.ground = () => s.p.body.blocked.down || s.p.body.touching.down
      const f = k.f = (i = 1) => { while (i-- > 0) { const e = k.aim && s.foes.find(e => e.type !== 'quant' && Math.abs(e.s.x - s.p.x) < 150 && Math.abs(e.s.y - s.p.y) < 16 && Math.sign(e.s.x - s.p.x) === s.face); set('throw', !!e || k.fire); raw() } }
      const steer = k.steer = (x, tol = 4) => { const d = x * T - s.p.x; set('left', d < -tol); set('right', d > tol) }
      const stop = k.stop = () => { set('left', false); set('right', false); set('jump', false) }
      k.walk = (x, max = 900) => { while (max-- && Math.abs(s.p.x - x * T) > 4) { const dir = Math.sign(x * T - s.p.x), e = s.foes.find(e => e.type === 'walker' && (e.s.x - s.p.x) * dir > 0 && Math.abs(e.s.x - s.p.x) < 44 && Math.abs(e.s.y - s.p.y) < 20), q = s.foes.find(e => e.type === 'quant' && ['shake', 'fall'].includes(e.st) && Math.abs(e.x0 - s.p.x) < 60 && (e.x0 - s.p.x) * dir > 22)
        if (q) stop(); else if (e && k.aim) stop(), set(dir > 0 ? 'left' : 'right', Math.abs(e.s.x - s.p.x) < 26), s.face = dir; else steer(x); f() } stop(); f(6); return Math.abs(s.p.x - x * T) < 12 }
      const jump = k.jump = () => { let i = 20; while (i-- && !ground()) f(); release('jump'); press('jump'); i = 8; while (i-- && ground()) f() }
      k.fly = (x, max = 200) => { while (max-- && !ground() && !s.busy) { steer(typeof x === 'function' ? x() : x); f() } stop(); f(3) }
      k.hop = x => { jump(); k.fly(x) }
      /** Walks to `from`, then runs and jumps towards `to`. */
      k.leap = (from, to, run = 3) => { k.walk(from); set(to > from ? 'right' : 'left', true); f(run); jump(); k.fly(to) }
      k.tap = () => { press('bass'); raw(); release('bass') }
      k.until = (ok, max = 300, each) => { while (max-- && !ok()) { each?.(); f() } return ok() }
      k.pass = (name, fn, ok = () => true) => { for (let i = 0; i < 8; i++) { fn(i); stop(); if (ok()) { log.push(i ? `${name}:${i + 1}` : name); return } log.push(`(${name} miss ${X().toFixed(1)},${foot().toFixed(1)}${s.busy ? ' fell' : ''})`); let w = 200; while (w-- && (s.busy || !ground())) f() } throw new Error(`${name} FAILED at ${X().toFixed(1)},${foot().toFixed(1)} hp ${s.hp}`) }
      k.got = i => () => s.got.has(i)
      /** The boss fight: `each` presses the keys for one frame. */
      k.fight = each => { set('right', true); let i = 700; while (i-- && s.bossState === 'none') f(); stop(); const t = s.clock; i = 60 * 170; while (i-- && s.bossState === 'fight') { if (!s.busy) each(s.boss); f() } k.fire = false; stop(); log.push(`boss ${(s.clock - t).toFixed(0)}s`); i = 60 * 24; while (i-- && !s.done) f() }
      try { f(30 + n * 17); new Function('k', `return (${src})(k)`)(k) } catch (e) { log.push(e.message) }
      return { done: s.done, rec: [...s.got].sort().join(''), hp: s.hp, deaths: s.deaths, clock: +s.clock.toFixed(1), log: log.join(' ') }
    }, [n, id, route.toString(), limit])
    await page.close(); return { ...out, errors }
  }
  const r = await Promise.all(Array.from({ length: runs }, (_, i) => one(i))); await b.close(); r.forEach((x, i) => console.log(id, i, JSON.stringify(x)))
  const bad = r.filter(x => !x.done || x.rec.length < 5 || x.errors.length).length; console.log(bad ? `FAIL ${id} ${bad}/${runs}` : `PASS ${id} ${runs}/${runs}`); process.exitCode = bad ? 1 : 0
}
