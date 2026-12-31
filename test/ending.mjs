// Wins the boss fight at many points in the bar, with sound on. Every win must reach the end screen.
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import path from 'node:path'
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright') } catch { pw = createRequire('/opt/')('playwright') }
const b = await pw.chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
async function one(i) {
  const p = await b.newPage(), errors = []; p.on('pageerror', e => errors.push(e.message))
  await p.goto(pathToFileURL(path.resolve('dist/index.html')).href); await p.waitForFunction(() => window.__rk?.game.scene.isActive('title'))
  await p.evaluate(() => window.__rk.play(0)); await p.waitForTimeout(700)
  await p.evaluate(() => { const s = window.__rk.game.scene.getScene('stage'); s.p.body.reset(252 * 16, 17 * 16); s.inv = 99 })
  await p.waitForFunction(() => { const s = window.__rk.game.scene.getScene('stage'); return s.boss && !s.boss.air })
  await p.evaluate(() => { window.__rk.game.scene.getScene('stage').boss.phase = 2 })
  // Win on an exact beat: 4 to 8, the last two being the ones past a 7-beat bar.
  const beat = 4 + i % 5
  const won = await p.waitForFunction(beat => { const s = window.__rk.game.scene.getScene('stage'); if (s.mood === 'boss3') s.beat.len = 9; if (s.mood === 'boss3' && s.beat.step === beat) { s.boss.hp = 0; return true } }, beat, { polling: 'raf', timeout: 45000 }).then(() => 1, () => 0)
  const done = won && await p.waitForFunction(() => window.__rk.game.scene.getScene('stage').done, null, { timeout: 45000 }).then(() => true, () => false)
  const clock = await p.evaluate(() => +window.__rk.game.scene.getScene('stage').clock.toFixed(1)); await p.close(); return { beat, won: !!won, done, clock, errors }
}
// Endings run on game time, so a slow machine needs far longer than the usual 11 s. A freeze still times out.
const r = [...await Promise.all([0, 1, 2].map(one)), ...await Promise.all([3, 4].map(one))]; await b.close(); r.forEach(x => console.log(JSON.stringify(x)))
const bad = r.filter(x => !x.done || x.errors.length).length; console.log(bad ? `FAIL ${bad}/5` : 'PASS 5/5'); process.exit(bad ? 1 : 0)
