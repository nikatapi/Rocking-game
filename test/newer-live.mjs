// Every stage that brings its own rules, in real time: sound levels, the power by key and by touch, defeat and return, all acts of the boss, the ending, and its helper elsewhere.
// node test/newer-live.mjs [part/parts]
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import path from 'node:path'
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright') } catch { pw = createRequire('/opt/')('playwright') }
const url = pathToFileURL(path.resolve('dist/index.html')).href, [part, parts] = (process.argv[2] ?? '1/1').split('/').map(Number)
const b = await pw.chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), bad = []
const probe = await b.newPage(); await probe.goto(url); await probe.waitForFunction(() => window.__rk?.stages); const ids = await probe.evaluate(() => window.__rk.stages.filter(d => d.mod).map(d => d.id)); await probe.close()
const one = async id => {
  const p = await b.newPage({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }), say = (n, v) => { if (!v) { bad.push(`${id}: ${n}`); console.log('  not ok', id, n) } }
  p.on('pageerror', e => { bad.push(`${id}: ${e.message}`); console.log(id, e.message) })
  await p.addInitScript(() => { const c = AudioNode.prototype.connect; AudioNode.prototype.connect = function (d, ...a) { if (d === this.context.destination) { const an = this.context.createAnalyser(); an.fftSize = 32768; window.an = an; c.call(this, an) } return c.call(this, d, ...a) } })
  const D = (code, a) => p.evaluate(([c, a]) => new Function('a', "const s = window.__rk.game.scene.getScene('stage'); " + c)(a), [code, a]), wait = ms => p.waitForTimeout(ms)
  const until = (n, code, timeout = 12000) => p.waitForFunction(c => new Function("const s = window.__rk.game.scene.getScene('stage'); return " + c)(), code, { polling: 'raf', timeout }).then(() => say(n, true), () => say(n, false))
  const level = async n => { const [m, r] = await p.evaluate(() => { const d = new Float32Array(32768); window.an.getFloatTimeDomainData(d); let m = 0, q = 0; for (const v of d) { m = Math.max(m, Math.abs(v)); q += v * v } return [m, Math.sqrt(q / d.length)] }); if (m > .99 || r < .008) { bad.push(`${id}: level ${n} peak ${m.toFixed(2)} rms ${r.toFixed(3)}`) } return `${n} ${m.toFixed(2)}/${r.toFixed(3)}` }
  await p.goto(url); await p.waitForFunction(() => window.__rk?.game.scene.isActive('title')); await p.keyboard.press('KeyB'); await p.evaluate(id => window.__rk.play(window.__rk.stages.findIndex(d => d.id === id)), id); await wait(2600); const lv = [await level('walk')]
  await D('s.inv = 999; s.foes.slice().forEach(f => s.remove(f)); s.p.body.reset(s.d.bass[0] * 16, s.d.bass[1] * 16 + 4)'); await until('the power is picked up', 's.hasBass'); await wait(700)
  await D('window.used = 0; const u = s.rules.use.bind(s.rules); s.rules.use = () => { window.used++; u() }'); await p.keyboard.press('KeyC'); await until('the power key works', 'window.used === 1'); await wait(900)
  await D('s.busy = false; s.bassCd = 0; s.p.body.reset(s.ckpt.x, s.ckpt.y)'); await wait(300); const btn = await D('return s.d.power.button'); for (let n = 1; n < 4; n++) { await p.getByText(btn, { exact: true }).first().tap(); await wait(600); if (await D('return window.used > 1')) break; console.log(id, 'tap', n, 'lost', await D('return JSON.stringify({ busy: s.busy, cd: s.bassCd, y: s.p.y, used: window.used, fps: Math.round(s.game.loop.actualFps) })')) } await until('the power button works by touch', 'window.used > 1'); await wait(700)
  // A defeat before the boss puts the player back and leaves the power usable.
  await D('s.inv = 0; s.busy = false; s.hp = 1; s.hurtPlayer(s.p.x + 9)'); await until('comes back after a defeat', 's.deaths === 1 && s.hp === 5 && !s.busy'); await wait(300)
  await D('s.inv = 999; s.p.body.reset((s.d.boss.x0 + 8) * 16, s.d.boss.floor * 16 - 16)'); await until('the boss starts', "s.bossState === 'fight' && !!s.boss"); await wait(2800); lv.push(await level('act 1')); await p.screenshot({ path: `test/shots/${id}-boss.png` })
  await D('s.inv = 0; s.busy = false; s.hp = 1; s.hurtPlayer(s.p.x + 9)'); await until('comes back after a defeat by the boss', 's.deaths === 2 && s.hp === 5 && !s.busy && s.boss.hp === s.boss.max'); await D('s.inv = 999')
  for (const a of [1, 2]) { await D('s.boss.hp = Math.floor(s.boss.max * (3 - a) / 3) - 1; s.nextAct()', a); await until(`act ${a + 1}`, `s.boss.phase === ${a}`); await wait(3200); lv.push(await level('act ' + (a + 1))) }
  await D('s.inv = 999; s.got = new Set([0, 1, 2, 3, 4]); s.boss.hp = 0'); await until('the boss falls', "s.bossState === 'won'", 6000); await wait(3300); await p.screenshot({ path: `test/shots/${id}-rescue.png` }); await until('the ending finishes', 's.done', 25000); await p.screenshot({ path: `test/shots/${id}-done.png` })
  await p.keyboard.press('Space'); await wait(700); await p.evaluate(() => window.__rk.play(0)); await wait(900); await D('s.spawn("walker", s.p.x + 60, s.p.y); s.spawn("gull", s.p.x + 40, s.p.y - 50)'); await p.keyboard.press('KeyV'); await wait(300); say('helps in another stage', await D('return s.helpers.length === 0')); await wait(400); await p.screenshot({ path: `test/shots/${id}-helper.png` })
  console.log(id, lv.join('  ')); await p.close()
}
const mine = ids.filter((_, i) => i % parts === part - 1); for (let i = 0; i < mine.length; i += 3) await Promise.all(mine.slice(i, i + 3).map(id => one(id).catch(e => bad.push(`${id}: ${e.message.split('\n')[0]}`))))
await b.close(); console.log(bad.length ? 'FAIL ' + bad.join('; ') : `PASS ${mine.length} stages`); process.exit(bad.length ? 1 : 0)
