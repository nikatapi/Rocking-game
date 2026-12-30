// Checks that the three records off the main path can be reached with a player's own moves.
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import path from 'node:path'
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright') } catch { pw = createRequire('/opt/')('playwright') }
const b = await pw.chromium.launch(), page = await b.newPage()
await page.goto(pathToFileURL(path.resolve('dist/index.html')).href); await page.waitForFunction(() => window.__rk?.game.scene.isActive('title'))
const out = await page.evaluate(() => {
  const { game, press, release } = window.__rk; game.scene.getScene('title').go(); game.loop.stop(); let now = performance.now()
  const f = n => { while (n--) { now += 1000 / 60; game.loop.now = now; for (const e of ['prestep', 'step']) game.events.emit(e, now, 1000 / 60); game.scene.update(now, 1000 / 60); game.events.emit('poststep', now, 1000 / 60) } }
  f(5); const s = game.scene.getScene('stage'), T = 16
  const at = (x, y) => { s.foes.slice().forEach(e => s.remove(e)); s.p.body.reset(x * T, y * T - 16); s.hp = 5; f(15) }
  const go = (k, n) => { press(k); f(n); release(k) }
  const hop = (dir, hold, n) => { press('jump'); press(dir); f(hold); release('jump'); f(Math.max(0, n - hold)); release(dir) }
  const seek = (x, max = 200) => { while (max-- && Math.abs(s.p.x - x * T) > 3) { const k = s.p.x < x * T ? 'right' : 'left'; press(k); f(1); release(k) } f(12) }
  const land = x => { let i = 90; press('jump'); f(2); while (i-- && !(s.p.body.blocked.down)) { const d = x * T - s.p.x; release('left'); release('right'); if (Math.abs(d) > 4) press(d > 0 ? 'right' : 'left'); f(1) } release('jump'); release('left'); release('right'); f(10) }
  const res = {}
  at(54.8, 16); land(57.2); res.r1a = s.p.body.bottom / T; seek(58.4); land(61.5); res.r1b = s.p.body.bottom / T; press('jump'); f(30); release('jump'); f(20); res.record1 = s.got.has(0)
  s.hasBass = true; at(149, 17); land(151.5); res.r3a = s.p.body.bottom / T; seek(153.2); press('bass'); f(5); release('bass'); f(70); land(157); f(10); res.record3 = s.got.has(2)
  at(211.5, 16); f(3); let tries = 0; while (!s.got.has(4) && tries++ < 12) { s.bassCd = 0; press('bass'); f(2); release('bass'); f(110); if (s.p.x < 200 * T) { at(211.5, 16) } } res.record5 = s.got.has(4); res.tries = tries
  return res
})
await b.close(); console.log(JSON.stringify(out)); process.exit(out.record1 && out.record3 && out.record5 ? 0 : 1)
