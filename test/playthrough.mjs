// Plays the built stage from start to end using only the keys a player has.
// The bot reads positions from the game, but never moves anything itself.
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import { mkdirSync } from 'node:fs'
import path from 'node:path'
const require = createRequire(import.meta.url)
let pw; try { pw = require('playwright') } catch { pw = createRequire('/opt/')('playwright') }
const runs = Number(process.argv[2] ?? 3), shots = 'test/shots'; mkdirSync(shots, { recursive: true })
const browser = await pw.chromium.launch()
async function run(n) {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } }), errors = []
  page.on('pageerror', e => errors.push(e.message)); page.on('console', m => m.type() === 'error' && errors.push(m.text()))
  await page.addInitScript(seed => { let a = seed; Math.random = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }, 1000 + n * 77)
  await page.goto(pathToFileURL(path.resolve('dist/index.html')).href)
  await page.waitForFunction(() => window.__rk?.game.scene.isActive('title'))
  if (n === 0) { await page.waitForTimeout(400); await page.screenshot({ path: `${shots}/00-title.png` }) }
  await page.evaluate(() => { const { game } = window.__rk; game.scene.getScene('title').go(); game.loop.stop(); window.now = performance.now() })
  const step = (frames) => page.evaluate((frames) => {
    const { game, held, press, release } = window.__rk, s = game.scene.getScene('stage'), T = 16
    const set = (k, on) => on ? (held[k] || press(k)) : release(k)
    const tap = k => { release(k); press(k) }
    window.bot ??= { jump: 0, wait: 0, log: [], lastX: 0, still: 0 }
    const B = window.bot
    for (let i = 0; i < frames; i++) {
      window.now += 1000 / 60; game.loop.now = window.now
      // Simulate every frame, but only draw the last one of the batch.
      if (i === frames - 1) game.step(window.now, 1000 / 60)
      else { for (const e of ['prestep', 'step']) game.events.emit(e, window.now, 1000 / 60); game.scene.update(window.now, 1000 / 60); game.events.emit('poststep', window.now, 1000 / 60) }
      if (!s.p?.body || !s.d) continue
      const p = s.p, b = p.body, d = s.d, tx = p.x / T, ground = b.blocked.down || b.touching.down
      if (s.done) { for (const k of ['left', 'right', 'jump', 'throw']) set(k, false); break }
      const solid = (x, y) => d.solids.concat(d.slabs.map(v => [...v, .5])).some(([a, c, w, h]) => x >= a && x < a + w && y >= c && y < c + h) || s.breaks.getChildren().some(k => Math.abs(k.x / T - x) < .5 && Math.abs(k.y / T - y) < .5)
      let dir = 1, jump = false, bass = false, fire = false
      const foot = b.bottom / T, R = s.rivers.find(r => tx > r.d.x - 2 && tx < r.d.x + r.d.w + .3)
      const foe = s.foes.find(e => e.type !== 'quant' && (e.s.x - p.x) * 1 > 0 && e.s.x - p.x < 150 && Math.abs(e.s.y - p.y) < 34)
      if (foe) { fire = Math.abs(foe.s.y - p.y) < 16; if (foe.s.x - p.x < 60) dir = foe.type === 'walker' ? -1 : 0 }
      if (s.breaks.getChildren().some(k => k.x > p.x && k.x - p.x < 50 && Math.abs(k.y - p.y) < 20)) { dir = 0; bass = s.hasBass }
      const q = s.foes.find(e => e.type === 'quant' && Math.abs(e.x0 - p.x) < 62 && e.x0 > p.x - 10 && ['shake', 'fall'].includes(e.st)); if (q && q.x0 > p.x + 24) dir = 0
      const aheadGap = ground && !solid(tx + .9, foot + .3) && !solid(tx + .9, foot + 2) && !solid(tx + .9, foot + 3.2)
      if (R && !s.boss) {
        const h = R.head, on = Math.abs(p.x - h.x) < 32 && Math.abs(b.bottom - h.body.top) < 6, end = R.d.to[0], horiz = R.d.to[1] === R.d.head[1]
        if (on) {
          dir = Math.abs(p.x - h.x) > 8 ? Math.sign(h.x - p.x) : 0; if (R.st === 'rest') bass = true
          if (R.st === 'hold' && (horiz || R.t < 2.3)) { dir = 1; if (p.x > h.x + 12) jump = true }
          if (!horiz && R.st === 'hold' && !s.got.has(1) && R.t > 1.5) { dir = 0; jump = true }
          if (horiz && !s.got.has(3) && R.st === 'go' && Math.abs(p.x - 172.7 * T) < 26) jump = true
        } else if (tx < R.d.x + .3 && ground) { dir = R.st === 'rest' ? 1 : tx > R.d.x - 1 ? -1 : 0; if (R.st === 'rest' && tx > R.d.x - .7) jump = true }
        else if (!ground && tx < end) dir = Math.abs(h.x - p.x) < 5 ? 0 : Math.sign(h.x - p.x)
      } else if (aheadGap) jump = true
      const D = s.dice.find(k => Math.abs(k.x - p.x) < 34 && Math.abs(b.bottom - k.s.body.top) < 6)
      const nextDie = s.dice.find(k => k.x > p.x + 30 && k.x - p.x < 130)
      if (tx > 200 && tx < 222 && !D && ground && nextDie && nextDie.st !== 'rest') { dir = 0; jump = false }
      if (D && ground) { jump = p.x > D.x + 6; dir = 1 }
      if (tx > 200 && !ground && tx < 222) { const L = s.dice.map(k => k.x).concat(223 * T).find(x => x > B.from + 20); if (L && Math.abs(L - p.x) < 7) dir = 0; else if (L && p.x > L) dir = -1 } else B.from = p.x
      if (ground && dir && (solid(tx + dir * .9, foot - .4) || b.blocked.right)) jump = true
      if (s.boss && s.bossState === 'fight') {
        const o = s.boss, dx = o.s.x - p.x, a = Math.abs(dx), side = Math.sign(dx); dir = 0; fire = false; bass = false; jump = false
        if (o.stun > .1) { fire = true; if (a > 110) dir = side; else if (s.face !== side) dir = side }
        else if (!o.air) { if (o.guard <= 0) { if (a > 98) dir = side; else if (s.bassCd <= 0) bass = true } if (a < 70) dir = -side }
        else if (a < 100) dir = -side
        if (s.hazards.some(h => h.kind === 'wave' && Math.abs(h.s.x - p.x) < 46 && (h.s.x - p.x) * h.s.body.velocity.x < 0)) jump = true
        const bl = s.hazards.find(h => h.kind === 'quant' && Math.abs(h.s.x - p.x) < 32); if (bl) dir = p.x > bl.s.x ? 1 : -1
      } else if (s.bossState === 'won') dir = 0
      if (Math.abs(p.x - B.lastX) < 1) B.still++; else B.still = 0; B.lastX = p.x
      if (B.still > 240 && s.bossState === 'none') { jump = true; bass = true; dir = 1 }
      set('left', dir < 0); set('right', dir > 0); set('throw', fire); if (bass && s.bassCd <= 0) tap('bass')
      if (jump && ground && B.jump <= 0) { tap('jump'); B.jump = 22 } else if (--B.jump <= 0) release('jump')
    }
    return s.p ? { x: +(s.p.x / T).toFixed(1), y: +(s.p.y / T).toFixed(1), hp: s.hp, deaths: s.deaths, rec: [...s.got], boss: s.bossState, bhp: s.boss?.hp, done: s.done, clock: +s.clock.toFixed(1), mood: s.mood } : null
  }, frames)
  const marks = [10, 40, 58, 76, 92, 94, 110, 135, 152, 172, 195, 210, 232, 250]; let m = 0, st, trace = [], lastBoss = 0
  for (let i = 0; i < 900; i++) {
    st = await step(20); if (!st) continue
    if (i % 25 === 0) trace.push(`${st.x},${st.y}`)
    if (n === 0 && st.x > marks[m]) { await page.screenshot({ path: `${shots}/${String(++m).padStart(2, '0')}-x${Math.round(st.x)}.png` }) }
    if (n === 0 && st.boss === 'fight' && i - lastBoss > 25) { lastBoss = i; await page.screenshot({ path: `${shots}/boss-${String(i).padStart(3, '0')}.png` }) }
    if (n === 0 && st.boss === 'won' && !lastBoss.won) { if (i % 9 === 0) await page.screenshot({ path: `${shots}/won.png` }) }
    if (st.done) { await step(5); break }
  }
  if (n === 0) await page.screenshot({ path: `${shots}/99-end.png` })
  await page.close(); return { ...st, errors, trace: st.done ? undefined : trace.slice(-14).join(' ') }
}
const results = await Promise.all(Array.from({ length: runs }, (_, i) => run(i)))
await browser.close(); results.forEach((r, i) => console.log(i, JSON.stringify(r)))
const bad = results.filter(r => !r.done || r.errors.length); console.log(bad.length ? `FAIL ${bad.length}/${runs}` : `PASS ${runs}/${runs}`); process.exit(bad.length ? 1 : 0)
