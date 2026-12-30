// Real clock and sound: the tune and its mirror, steady platforms, notes sung back at the boss, and the toast as a helper.
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import path from 'node:path'
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright') } catch { pw = createRequire('/opt/')('playwright') }
const b = await pw.chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage({ viewport: { width: 960, height: 540 } }), bad = []; p.on('pageerror', e => bad.push(e.message))
await p.addInitScript(() => { const c = AudioNode.prototype.connect; AudioNode.prototype.connect = function (d, ...a) { if (d === this.context.destination) { const an = this.context.createAnalyser(); an.fftSize = 32768; window.an = an; c.call(this, an) } return c.call(this, d, ...a) } })
const S = (f, a) => p.evaluate(f, a), ok = (n, v) => { console.log(n, v); if (!v) bad.push(n) }, wait = ms => p.waitForTimeout(ms)
const level = async n => { const [m, r] = await S(() => { const d = new Float32Array(32768); window.an.getFloatTimeDomainData(d); let m = 0, q = 0; for (const v of d) { m = Math.max(m, Math.abs(v)); q += v * v } return [m, Math.sqrt(q / d.length)] }); console.log(n, 'peak', m.toFixed(2), 'rms', r.toFixed(3)); if (m > .98 || r < .01) bad.push('level ' + n) }
await p.goto(pathToFileURL(path.resolve('dist/index.html')).href); await p.waitForFunction(() => window.__rk?.game.scene.isActive('title')); for (let i = 0; i < 2; i++) { await p.keyboard.press('ArrowRight'); await wait(120) }
await p.keyboard.press('Space'); await wait(2700); await level('tune')
ok('platforms hold still', await S(() => new Promise(r => { const s = window.__rk.game.scene.getScene('stage'), k = s.plates[0].s, y = []; const t = setInterval(() => y.push(k.y), 15); setTimeout(() => { clearInterval(t); r(Math.max(...y) - Math.min(...y) < 1) }, 700) })))
await S(() => { const s = window.__rk.game.scene.getScene('stage'); s.hasBass = true; s.inv = 99 }); await p.keyboard.press('KeyC'); await wait(2600); ok('voice turns the graphs', await S(() => { const s = window.__rk.game.scene.getScene('stage'), k = s.plates[4]; return s.world === 1 && Math.abs(k.s.y / 16 - 12.3) < .3 })); await level('mirrored tune')
await S(() => { const s = window.__rk.game.scene.getScene('stage'); s.p.body.reset(265 * 16, 12 * 16) }); await wait(3400); await level('boss 1')
const hp = await S(() => window.__rk.game.scene.getScene('stage').boss.hp); await p.waitForFunction(() => { const s = window.__rk.game.scene.getScene('stage'); return s.bassCd <= 0 && s.hazards.some(h => h.kind === 'tone' && Math.hypot(h.s.x - s.p.x, h.s.y - s.p.y) < 80) }, null, { polling: 'raf', timeout: 9000 }); await p.keyboard.press('KeyC'); await wait(120); await p.screenshot({ path: 'test/shots/lettas-boss.png' }); await wait(2000)
ok('a note sung back hurts the boss', await S(h => window.__rk.game.scene.getScene('stage').boss.hp <= h - 4, hp))
await S(() => { window.__rk.game.scene.getScene('stage').boss.phase = 2 }); await wait(2600); await level('boss 3'); await p.screenshot({ path: 'test/shots/lettas-boss3.png' })
await S(() => { const s = window.__rk.game.scene.getScene('stage'); s.got = new Set([0, 1, 2, 3, 4]); s.boss.hp = 0 }); await wait(3800); await p.screenshot({ path: 'test/shots/lettas-rescue.png' })
await p.waitForFunction(() => window.__rk.game.scene.getScene('stage').done, null, { timeout: 14000 }); await p.screenshot({ path: 'test/shots/lettas-done.png' }); await p.keyboard.press('Space'); await wait(500); await p.keyboard.press('Space'); await wait(700)
await S(() => { window.__rk.game.scene.getScene('stage').hp = 1 }); await p.keyboard.press('KeyV'); await wait(250); await p.screenshot({ path: 'test/shots/lettas-helper.png' }); ok('the toast fills the hearts', await S(() => { const s = window.__rk.game.scene.getScene('stage'); return s.d.id === 'kalamoutsos' && s.hp === 5 && s.helpers.length === 0 }))
await b.close(); console.log(bad.length ? 'FAIL ' + bad.join('; ') : 'PASS'); process.exit(bad.length ? 1 : 0)
