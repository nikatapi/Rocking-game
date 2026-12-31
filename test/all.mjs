// Every test, one after another. node test/all.mjs [part/parts] runs a share of them, so that several machines can split the work.
import { spawnSync } from 'node:child_process'
const bots = { theatre: 3, lettas: 3, marinis: 3, orfanoudakis: 3, antoniadis: 3, tatsi: 3, kourelis: 3 }
for (const id of 'pzarkadoulas karagiannaki zamparas mavroeidis volkas gzarkadoulas sakkalis katapidis koukas genitsaridis sarakintsis korovesis xondrogiannis xouridas moustakas kouroudis'.split(' ')) bots[id] = 2
const all = ['hub', 'playthrough 5', 'records', 'realtime', 'ending', ...Object.entries(bots).map(([id, n]) => `${id} ${n}`), ...['theatre', 'lettas', 'marinis', 'orfanoudakis', 'antoniadis', 'tatsi', 'kourelis'].map(id => id + '-live'), ...[1, 2, 3, 4, 5].map(i => `newer-live ${i}/5`)]
const [part, parts] = (process.argv[2] ?? '1/1').split('/').map(Number), failed = []
for (const t of all.filter((_, i) => i % parts === part - 1)) {
  const [name, ...args] = t.split(' '), t0 = Date.now(); console.log(`\n=== ${t}`)
  if (spawnSync('node', [`test/${name}.mjs`, ...args], { stdio: 'inherit' }).status) failed.push(t)
  console.log(`--- ${t}: ${((Date.now() - t0) / 1000).toFixed(0)}s`)
}
console.log(failed.length ? 'FAILED: ' + failed.join(', ') : 'ALL PASSED'); process.exit(failed.length ? 1 : 0)
