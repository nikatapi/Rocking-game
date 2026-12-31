// Real clock, real key events, real audio graph, plus a phone layout check.
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import { mkdirSync } from 'node:fs'
import path from 'node:path'
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright') } catch { pw = createRequire('/opt/')('playwright') }
mkdirSync('test/shots', { recursive: true })
const url = pathToFileURL(path.resolve('dist/index.html')).href, b = await pw.chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), errors = []
const tap = () => { const c = AudioNode.prototype.connect; AudioNode.prototype.connect = function (d, ...a) { if (d === this.context.destination) { const an = this.context.createAnalyser(); an.fftSize = 32768; window.an = an; c.call(this, an) } return c.call(this, d, ...a) } }
const level = p => p.evaluate(() => { const d = new Float32Array(32768); window.an.getFloatTimeDomainData(d); let m = 0, q = 0; for (const v of d) { m = Math.max(m, Math.abs(v)); q += v * v } return `peak ${m.toFixed(2)} rms ${Math.sqrt(q / d.length).toFixed(3)}` })
async function desktop() {
  const p = await b.newPage({ viewport: { width: 960, height: 540 } }); p.on('pageerror', e => errors.push(e.message)); await p.addInitScript(tap)
  await p.goto(url); await p.waitForFunction(() => window.__rk?.game.scene.isActive('title')); await p.keyboard.press('KeyB'); await p.waitForTimeout(2500); console.log('title', await level(p))
  await p.evaluate(() => window.__rk.play(0)); await p.waitForTimeout(700)
  const x0 = await p.evaluate(() => window.__rk.game.scene.getScene('stage').p.x); await p.keyboard.down('ArrowRight'); await p.waitForTimeout(1000); await p.keyboard.up('ArrowRight')
  console.log('ran px', Math.round(await p.evaluate(() => window.__rk.game.scene.getScene('stage').p.x) - x0), 'fps', Math.round(await p.evaluate(() => window.__rk.game.loop.actualFps)))
  await p.keyboard.press('KeyP'); const c = () => p.evaluate(() => window.__rk.game.scene.getScene('stage').clock); const a = await c(); await p.waitForTimeout(400); console.log('pause holds', a === await c()); await p.screenshot({ path: 'test/shots/rt-pause.png' }); await p.keyboard.press('KeyP')
  await p.evaluate(() => { const s = window.__rk.game.scene.getScene('stage'); s.hasBass = true; s.p.body.reset(252 * 16, 17 * 16); s.inv = 99 }); await p.waitForTimeout(3500); console.log('boss 4/4', await level(p)); await p.screenshot({ path: 'test/shots/rt-boss.png' })
  await p.evaluate(() => { window.__rk.game.scene.getScene('stage').boss.phase = 2 }); await p.waitForTimeout(2500); console.log('boss free', await level(p)); await p.screenshot({ path: 'test/shots/rt-boss3.png' })
  await p.evaluate(() => { window.__rk.game.scene.getScene('stage').boss.hp = 0 }); await p.waitForTimeout(3600); await p.screenshot({ path: 'test/shots/rt-rescue.png' })
  await p.waitForFunction(() => window.__rk.game.scene.getScene('stage').done, null, { timeout: 15000 }); await p.keyboard.press('Space'); await p.waitForTimeout(500); const back = await p.evaluate(() => window.__rk.game.scene.isActive('hub')); console.log('back to newsroom', back); if (!back) errors.push('no return to newsroom')
  await p.evaluate(() => window.__rk.play(0)); await p.waitForTimeout(800); const again = await p.evaluate(() => { const s = window.__rk.game.scene.getScene('stage'); return window.__rk.game.scene.isActive('stage') && s.clock < 3 && s.hp === 5 && s.got.size === 0 && !s.boss && s.foes.length === s.d.enemies.length }); console.log('replay ok', again); if (!again) errors.push('replay broken')
}
async function phone(o) {
  const c = await b.newContext({ ...pw.devices[o] }), p = await c.newPage(); p.on('pageerror', e => errors.push(e.message)); await p.goto(url); await p.waitForFunction(() => window.__rk?.game.scene.isActive('title')); await p.waitForTimeout(300)
  await p.tap('[data-k=jump]'); await p.waitForTimeout(700); await p.tap('[data-k=bass]'); await p.waitForTimeout(1200); const x0 = await p.evaluate(() => window.__rk.game.scene.getScene('stage').p.x)
  await p.dispatchEvent('[data-k=right]', 'pointerdown', { pointerId: 5 }); await p.waitForTimeout(700); await p.dispatchEvent('[data-k=right]', 'pointerup', { pointerId: 5 })
  console.log(o, 'touch ran', Math.round(await p.evaluate(() => window.__rk.game.scene.getScene('stage').p.x) - x0)); await p.screenshot({ path: `test/shots/rt-${o.includes('land') ? 'land' : 'port'}.png` })
}
await Promise.all([desktop(), phone('iPhone 13'), phone('iPhone 13 landscape')]); await b.close(); console.log('errors', errors.length, errors.slice(0, 3)); process.exit(errors.length ? 1 : 0)
