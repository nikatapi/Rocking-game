// The newsroom with real keys and touch: every door reachable on foot, coming back to the right one, progress on the walls, Back, and midnight.
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import { mkdirSync } from 'node:fs'
import path from 'node:path'
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright') } catch { pw = createRequire('/opt/')('playwright') }
mkdirSync('test/shots', { recursive: true })
const b = await pw.chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), bad = [], url = pathToFileURL(path.resolve('dist/index.html')).href
const ok = (n, v) => { console.log(n, !!v); if (!v) bad.push(n) }, IDS = ['kalamoutsos', 'karadimitris', 'lettas', 'marinis', 'orfanoudakis', 'antoniadis', 'tatsi']
const at = (p, scene) => p.waitForFunction(k => window.__rk.game.scene.isActive(k), scene, { timeout: 15000 }).then(() => true, () => false)
const hub = (p, f, a) => p.evaluate(([f, a]) => new Function('s', 'a', 'return ' + f)(window.__rk.game.scene.getScene('hub'), a), [f, a])
const stage = p => p.evaluate(() => window.__rk.game.scene.getScene('stage').d.id)
async function open(opts, save, fine) {
  const c = await b.newContext(opts), p = await c.newPage(); if (fine) await p.addInitScript(() => { const m = window.matchMedia.bind(window); window.matchMedia = q => q.includes('coarse') ? { matches: false } : m(q) }); p.on('pageerror', e => bad.push(e.message))
  await p.addInitScript(() => { const c = AudioNode.prototype.connect; AudioNode.prototype.connect = function (d, ...a) { if (d === this.context.destination) { const an = this.context.createAnalyser(); an.fftSize = 32768; window.an = an; c.call(this, an) } return c.call(this, d, ...a) } })
  if (save) await p.addInitScript(s => { localStorage.getItem('klemmeni-lista') ?? localStorage.setItem('klemmeni-lista', s) }, JSON.stringify(save))
  await p.goto(url); await p.waitForFunction(() => window.__rk?.game.scene.isActive('title')); return p
}
const all = n => Object.fromEntries(IDS.slice(0, n).map(k => [k, { cleared: true, records: [0, 1, 2, 3, 4] }]))
async function walk() {
  const p = await open({ viewport: { width: 960, height: 540 } }); await p.screenshot({ path: 'test/shots/hub-title.png' }); await p.keyboard.press('Space'); ok('the title opens the newsroom', await at(p, 'hub'))
  await p.waitForTimeout(500); ok('a new player starts at the first door', await hub(p, 's.near === 0')); await p.screenshot({ path: 'test/shots/hub-new.png' })
  await p.waitForTimeout(3300); const [m, r] = await p.evaluate(() => { const d = new Float32Array(32768); window.an.getFloatTimeDomainData(d); let m = 0, q = 0; for (const v of d) { m = Math.max(m, Math.abs(v)); q += v * v } return [m, Math.sqrt(q / d.length)] }); console.log('peak', m.toFixed(2), 'rms', r.toFixed(3)); ok('music plays without clipping', m < .98 && r > .01)
  for (let i = 0; i < IDS.length; i++) {
    if (i) { await p.keyboard.down('ArrowRight'); await p.waitForFunction(i => { const s = window.__rk.game.scene.getScene('hub'); return s.near === i }, i, { polling: 'raf', timeout: 15000 }); await p.keyboard.up('ArrowRight')
      // On a busy machine the release can reach the page seconds late; step back to the door, as a person would.
      for (let n = 0; n < 200 && await hub(p, 's.near !== a', i); n++) { const k = await hub(p, 's.p.x', i) > 216 + i * 160 + 24 ? 'ArrowLeft' : 'ArrowRight'; await p.keyboard.press(k, { delay: 40 }) } }
    await p.keyboard.press(['KeyC', 'Enter', 'ArrowUp'][i % 3]); const there = await at(p, 'stage'); if (!there) console.log(await hub(p, '[s.near, s.p.x, s.leaving].join(" ")')); ok('door ' + IDS[i], there && await stage(p) === IDS[i])
    await p.waitForTimeout(300); await p.keyboard.press('KeyP'); await p.waitForTimeout(200); if (!i) await p.screenshot({ path: 'test/shots/hub-pause.png' }); await p.keyboard.press('KeyX'); await at(p, 'hub'); await p.waitForTimeout(300); ok('  and back to the same door', await hub(p, 's.near === a && !s.leaving', i))
  }
  await p.keyboard.down('ArrowRight'); await p.waitForTimeout(1500); await p.keyboard.up('ArrowRight'); await p.screenshot({ path: 'test/shots/hub-end.png' })
  await p.keyboard.press('Space'); await p.waitForTimeout(150); ok('jump only jumps', await hub(p, 's.p.body.velocity.y !== 0 && !s.leaving')); await p.keyboard.press('Escape'); ok('pause leads to the title', await at(p, 'title')); await p.close()
}
async function saved() {
  const save = all(3); save.karadimitris.records = [1, 3]; const p = await open({ viewport: { width: 960, height: 540 } }, save); await p.screenshot({ path: 'test/shots/hub-title2.png' }); await p.keyboard.press('Enter'); await at(p, 'hub'); await p.waitForTimeout(600)
  ok('starts at the first unfinished door', await hub(p, 's.near === 3')); ok('rescued editors are back', await hub(p, 's.crew.length === 3')); await p.screenshot({ path: 'test/shots/hub-some.png' })
  await hub(p, 's.p.body.reset(270, 190)'); await p.waitForTimeout(900); await p.screenshot({ path: 'test/shots/hub-lobby.png' })
  ok('Back: newsroom to title, then out', await p.evaluate(() => window.__rk.back() === 1)); await at(p, 'title'); ok('  nothing left', await p.evaluate(() => window.__rk.back() === 0))
  await p.evaluate(() => window.__rk.play(3)); await at(p, 'stage'); await p.waitForTimeout(300); await p.evaluate(() => { const s = window.__rk.game.scene.getScene('stage'); s.got = new Set([0, 2]); s.finish() }); await p.waitForTimeout(200); await p.keyboard.press('Space'); await at(p, 'hub'); await p.waitForTimeout(400)
  ok('a finished stage brings its editor back', await hub(p, 's.near === 3 && s.crew.length === 4')); await p.close()
}
async function phone() {
  const p = await open({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }, all(1)); await p.touchscreen.tap(422, 195); await at(p, 'hub'); await p.waitForTimeout(150); await p.touchscreen.tap(422, 195); await p.waitForTimeout(500); ok('a double tap does not fall through a door', await at(p, 'hub') && await hub(p, '!s.leaving'))
  await p.waitForTimeout(500); await p.screenshot({ path: 'test/shots/hub-phone.png' }); await p.tap('[data-k=bass]'); ok('the button opens the door', await at(p, 'stage') && await stage(p) === IDS[1])
  await p.waitForTimeout(400); await p.tap('[data-k=pause]'); await p.waitForTimeout(200); await p.screenshot({ path: 'test/shots/hub-phone-pause.png' }); await p.tap('[data-k=throw]'); await at(p, 'hub'); await p.waitForTimeout(1000)
  const [x, y] = await p.evaluate(() => { const s = window.__rk.game.scene.getScene('hub'), r = window.__rk.game.canvas.getBoundingClientRect(); return [r.left + (216 + 2 * 160 + 54 - s.cameras.main.scrollX) / 480 * r.width, r.top + 170 / 270 * r.height] }); await p.touchscreen.tap(x, y); ok('tapping a door goes in', await at(p, 'stage') && await stage(p) === IDS[2]); await p.close()
}
// A device whose main pointer is a mouse or pen: no buttons at first, and all of them after one touch.
async function pen() {
  const p = await open({ viewport: { width: 900, height: 420 }, hasTouch: true }, null, true), shown = () => p.evaluate(() => document.querySelector('[data-k=right]').getBoundingClientRect().width > 0)
  ok('a mouse device starts without buttons', !await shown()); await p.touchscreen.tap(450, 200); ok('one touch brings them up', await at(p, 'hub') && await shown()); await p.waitForTimeout(800); await p.tap('[data-k=bass]'); ok('  and they work', await at(p, 'stage')); await p.close()
}
async function midnight() { const p = await open({ viewport: { width: 960, height: 540 } }, all(IDS.length)); await p.keyboard.press('Space'); await at(p, 'hub'); await p.waitForTimeout(3500); await p.screenshot({ path: 'test/shots/hub-midnight.png' }); ok('every card fits its box', await p.evaluate(() => { const s = window.__rk.game.scene.getScene('hub'); return [0, 1, 2, 3, 4, 5, 6].every(i => { s.describe(i); return Math.max(s.who.width, s.what.width, s.how.width) < 306 }) })); ok('everyone is back', await hub(p, 's.crew.length === ' + IDS.length)); await p.close() }
await Promise.all([walk(), saved(), midnight()]); await Promise.all([phone(), pen()]); await b.close(); console.log(bad.length ? 'FAIL ' + bad.join('; ') : 'PASS'); process.exit(bad.length ? 1 : 0)
