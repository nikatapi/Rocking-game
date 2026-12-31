// The R! map with real keys and touch: every point reachable, coming back to the right one, progress, the clock, Back, and midnight.
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import { mkdirSync } from 'node:fs'
import path from 'node:path'
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright') } catch { pw = createRequire('/opt/')('playwright') }
mkdirSync('test/shots', { recursive: true })
const b = await pw.chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), bad = [], url = pathToFileURL(path.resolve('dist/index.html')).href
const ok = (n, v) => { console.log(n, !!v); if (!v) bad.push(n) }, IDS = []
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
// Steps towards a point with the arrow keys, looking at the map after each one as a person would.
async function step(p, goal) {
  for (let n = 0; n < 200 && await hub(p, 's.near !== a', goal); n++) {
    const k = await hub(p, `(() => { if (s.near < 0) return ''; const [x, y] = NODES(s.near), way = path(s.near, a), [u, v] = NODES(way), dx = u - x, dy = v - y; return Math.abs(dx) > Math.abs(dy) ? dx > 0 ? 'ArrowRight' : 'ArrowLeft' : dy > 0 ? 'ArrowDown' : 'ArrowUp' })()`.replace(/NODES\(/g, 's.spot(').replace('path(', 's.stepTo('), goal)
    if (k) await p.keyboard.press(k, { delay: 30 }); await p.waitForTimeout(60)
  }
  return hub(p, 's.near === a', goal)
}
async function walk() {
  const p = await open({ viewport: { width: 960, height: 540 } }); await p.screenshot({ path: 'test/shots/hub-title.png' }); await p.keyboard.press('Space'); ok('the title opens the map', await at(p, 'hub')); await p.waitForTimeout(250); await p.screenshot({ path: 'test/shots/hub-whole.png' })
  await p.waitForTimeout(1500); ok('a new player starts at the first point', await hub(p, 's.near === 0')); await p.screenshot({ path: 'test/shots/hub-new.png' })
  await p.waitForTimeout(2300); const [m, r] = await p.evaluate(() => { const d = new Float32Array(32768); window.an.getFloatTimeDomainData(d); let m = 0, q = 0; for (const v of d) { m = Math.max(m, Math.abs(v)); q += v * v } return [m, Math.sqrt(q / d.length)] }); console.log('peak', m.toFixed(2), 'rms', r.toFixed(3)); ok('music plays without clipping', m < .98 && r > .01)
  for (let i = 0; i < IDS.length; i++) {
    await step(p, i); await p.keyboard.press(['KeyC', 'Enter', 'KeyX'][i % 3]); ok('point ' + IDS[i], await at(p, 'stage') && await stage(p) === IDS[i])
    await p.waitForTimeout(300); await p.keyboard.press('KeyP'); await p.waitForTimeout(200); if (!i) await p.screenshot({ path: 'test/shots/hub-pause.png' }); await p.keyboard.press('KeyX'); await at(p, 'hub'); await p.waitForTimeout(300); ok('  and back to the same point', await hub(p, 's.near === a && !s.leaving', i))
  }
  await p.keyboard.press('Space'); await p.waitForTimeout(1300); ok('Space shows the whole map', await hub(p, 's.cameras.main.zoom < .4 && !s.leaving')); await p.keyboard.press('Space'); await p.waitForTimeout(1300); ok('  and zooms back in', await hub(p, 's.cameras.main.zoom === 1'))
  await p.keyboard.press('Escape'); ok('pause leads to the title', await at(p, 'title')); await p.close()
}
// Every point on the map, stage or not, by arrow keys alone.
async function everywhere() {
  const p = await open({ viewport: { width: 960, height: 540 } }); await p.keyboard.press('Space'); await at(p, 'hub'); await p.waitForTimeout(1300)
  const missed = []; for (const i of [11, 10, 9, 8, 12, 13, 14, 15, 16, 14, 24, 23, 24, 17, 18, 19, 20, 21, 22]) if (!await step(p, i)) missed.push(i); ok('arrow keys reach every point ' + missed, !missed.length)
  if (IDS.length < 24) { await step(p, 22); await p.keyboard.press('Enter'); await p.waitForTimeout(500); ok('an unbuilt stage stays shut', await at(p, 'hub') && await hub(p, '!s.leaving')) } await p.screenshot({ path: 'test/shots/hub-soon.png' }); await p.close()
}
async function saved() {
  const save = all(3); save.karadimitris.records = [1, 3]; const p = await open({ viewport: { width: 960, height: 540 } }, save); await p.screenshot({ path: 'test/shots/hub-title2.png' }); await p.keyboard.press('Enter'); await at(p, 'hub'); await p.waitForTimeout(1400)
  ok('starts at the first unfinished point', await hub(p, 's.near === 3')); ok('rescued editors are back', await hub(p, 's.crew.length === 3')); await p.screenshot({ path: 'test/shots/hub-some.png' })
  ok('the clock can be reached', await step(p, 24)); await p.waitForFunction(() => window.__rk.game.scene.getScene('hub').shelf.visible, null, { timeout: 8000 }).catch(() => {}); ok('the clock shows the records', await hub(p, 's.shelf.visible')); await p.screenshot({ path: 'test/shots/hub-clock.png' })
  ok('Back: map to title, then out', await p.evaluate(() => window.__rk.back() === 1)); await at(p, 'title'); ok('  nothing left', await p.evaluate(() => window.__rk.back() === 0))
  await p.evaluate(() => window.__rk.play(3)); await at(p, 'stage'); await p.waitForTimeout(300); await p.evaluate(() => { const s = window.__rk.game.scene.getScene('stage'); s.got = new Set([0, 2]); s.finish() }); await p.waitForTimeout(200); await p.keyboard.press('Space'); await at(p, 'hub'); await p.waitForTimeout(400)
  ok('a finished stage brings its editor back', await hub(p, 's.near === 3 && s.crew.length === 4')); await p.close()
}
async function phone() {
  const p = await open({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }, all(1)); await p.touchscreen.tap(422, 195); await at(p, 'hub'); await p.waitForTimeout(150); await p.touchscreen.tap(422, 195); await p.waitForTimeout(500); ok('a double tap does not fall into a stage', await at(p, 'hub') && await hub(p, '!s.leaving'))
  await p.waitForTimeout(1000); await p.screenshot({ path: 'test/shots/hub-phone.png' }); ok('the arrows are on screen and jump says map', await p.evaluate(() => document.querySelector('[data-k=up]').getBoundingClientRect().width > 0 && document.querySelector('[data-k=jump]').textContent === 'ΧΑΡΤΗΣ'))
  await p.tap('[data-k=up]'); await p.waitForTimeout(900); ok('a tap on the up arrow walks one point', await hub(p, 's.near === 2')); await p.tap('[data-k=down]'); await p.waitForTimeout(900); ok('  and down walks back', await hub(p, 's.near === 1'))
  await p.tap('[data-k=bass]'); ok('the button opens the stage', await at(p, 'stage') && await stage(p) === IDS[1]); ok('  where jump is jump again', await p.evaluate(() => document.querySelector('[data-k=jump]').textContent === 'ΑΛΜΑ' && !document.querySelector('[data-k=up]').getBoundingClientRect().width))
  await p.waitForTimeout(400); await p.tap('[data-k=pause]'); await p.waitForTimeout(200); await p.screenshot({ path: 'test/shots/hub-phone-pause.png' }); await p.tap('[data-k=throw]'); await at(p, 'hub'); await p.waitForTimeout(1000)
  const [x, y] = await p.evaluate(() => { const s = window.__rk.game.scene.getScene('hub'), v = s.cameras.main.worldView, r = window.__rk.game.canvas.getBoundingClientRect(), [X, Y] = s.spot(2); return [r.left + (X - v.x) / 480 * r.width, r.top + (Y - v.y) / 270 * r.height] }); await p.touchscreen.tap(x, y); ok('tapping a point walks there and goes in', await at(p, 'stage') && await stage(p) === IDS[2])
  await p.waitForTimeout(300); await p.tap('[data-k=pause]'); await p.waitForTimeout(200); await p.tap('[data-k=throw]'); await at(p, 'hub'); await p.waitForTimeout(900); await p.touchscreen.tap(422, 352); ok('tapping the card goes in too', await at(p, 'stage') && await stage(p) === IDS[2]); await p.close()
}
// A device whose main pointer is a mouse or pen: no buttons at first, and all of them after one touch.
async function pen() {
  const p = await open({ viewport: { width: 900, height: 420 }, hasTouch: true }, null, true), shown = () => p.evaluate(() => document.querySelector('[data-k=right]').getBoundingClientRect().width > 0)
  ok('a mouse device starts without buttons', !await shown()); await p.touchscreen.tap(450, 200); ok('one touch brings them up', await at(p, 'hub') && await shown()); await p.waitForTimeout(800); await p.tap('[data-k=bass]'); ok('  and they work', await at(p, 'stage')); await p.close()
}
async function midnight() { const p = await open({ viewport: { width: 960, height: 540 } }, all(IDS.length)); await p.keyboard.press('Space'); await at(p, 'hub'); await p.waitForTimeout(3500); await p.screenshot({ path: 'test/shots/hub-midnight.png' }); ok('every card fits its box', await p.evaluate(() => { const s = window.__rk.game.scene.getScene('hub'); return [...Array(24).keys()].every(i => { s.describe(i); return Math.max(s.who.width, s.what.width, s.how.width) < 322 }) })); ok('everyone is back', await hub(p, 's.crew.length === ' + IDS.length)); await p.close() }
{ const p = await open({}); IDS.push(...await p.evaluate(() => window.__rk.stages.map(d => d.id ?? d))); await p.close(); ok('every editor has a stage', IDS.length === 24) }
await Promise.all([walk(), saved(), everywhere()]); await Promise.all([phone(), pen(), midnight()]); await b.close(); console.log(bad.length ? 'FAIL ' + bad.join('; ') : 'PASS'); process.exit(bad.length ? 1 : 0)
