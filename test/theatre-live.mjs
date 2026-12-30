// Real clock and sound: levels in both worlds and the boss, then the helper earned here used in the first stage.
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import path from 'node:path'
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright') } catch { pw = createRequire('/opt/')('playwright') }
const b = await pw.chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage({ viewport: { width: 960, height: 540 } }), bad = []; p.on('pageerror', e => bad.push(e.message))
await p.addInitScript(() => { const c = AudioNode.prototype.connect; AudioNode.prototype.connect = function (d, ...a) { if (d === this.context.destination) { const an = this.context.createAnalyser(); an.fftSize = 32768; window.an = an; c.call(this, an) } return c.call(this, d, ...a) } })
const S = (f, a) => p.evaluate(f, a), ok = (n, v) => { console.log(n, v); if (!v) bad.push(n) }
const level = async n => { const [m, r] = await S(() => { const d = new Float32Array(32768); window.an.getFloatTimeDomainData(d); let m = 0, q = 0; for (const v of d) { m = Math.max(m, Math.abs(v)); q += v * v } return [m, Math.sqrt(q / d.length)] }); console.log(n, 'peak', m.toFixed(2), 'rms', r.toFixed(3)); if (m > .98 || r < .01) bad.push('level ' + n) }
await p.goto(pathToFileURL(path.resolve('dist/index.html')).href); await p.waitForFunction(() => window.__rk?.game.scene.isActive('title')); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(150); await p.keyboard.press('Space'); await p.waitForTimeout(2600); await level('grey')
await S(() => { const s = window.__rk.game.scene.getScene('stage'); s.hasBass = true; s.inv = 99 }); await p.keyboard.press('KeyC'); await p.waitForTimeout(2600); ok('light switches world', await S(() => window.__rk.game.scene.getScene('stage').world === 1)); await level('dream')
await S(() => { const s = window.__rk.game.scene.getScene('stage'); s.p.body.reset(262 * 16, 13 * 16) }); await p.waitForTimeout(3300); await level('act 1'); await p.screenshot({ path: 'test/shots/theatre-boss.png' })
await S(() => { const s = window.__rk.game.scene.getScene('stage'); s.boss.phase = 2; s.swapMask() }); await p.waitForTimeout(2600); await level('act 3'); await p.screenshot({ path: 'test/shots/theatre-boss3.png' })
await S(() => { const s = window.__rk.game.scene.getScene('stage'); s.got = new Set([0, 1, 2, 3, 4]); s.boss.hp = 0 }); await p.waitForTimeout(3800); await p.screenshot({ path: 'test/shots/theatre-rescue.png' })
await p.waitForFunction(() => window.__rk.game.scene.getScene('stage').done, null, { timeout: 14000 }); await p.screenshot({ path: 'test/shots/theatre-done.png' }); await p.keyboard.press('Space'); await p.waitForTimeout(500)
ok('title moves on to the unfinished stage', await S(() => window.__rk.game.scene.getScene('title').pick === 0)); await p.keyboard.press('Space'); await p.waitForTimeout(700)
ok('helper is ready', await S(() => window.__rk.game.scene.getScene('stage').helpers.length === 1)); await S(() => { const s = window.__rk.game.scene.getScene('stage'); s.p.body.reset(s.foes[0].x0 - 90, s.foes[0].y0 - 4) }); await p.waitForTimeout(500); await p.keyboard.press('KeyV'); await p.waitForTimeout(250); await p.screenshot({ path: 'test/shots/helper.png' })
ok('helper blinds enemies once', await S(() => { const s = window.__rk.game.scene.getScene('stage'); return s.foes.some(e => e.blind > 0) && s.helpers.length === 0 }))
await b.close(); console.log(bad.length ? 'FAIL ' + bad.join('; ') : 'PASS'); process.exit(bad.length ? 1 : 0)
