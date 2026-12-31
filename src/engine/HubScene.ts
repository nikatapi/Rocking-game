import Phaser from 'phaser'
import type { StageData } from '../stages/types'
import { STAGES, complete, progress } from '../stages'
import { Pen, hash } from './art'
import * as audio from './audio'
import { isTouch, clearPresses, held, pressed } from './input'
import { ready } from './StageScene'
import { label } from './ui'

/** The map: a record on the newsroom desk whose label is the Rocking.gr "R!". The white letters are the roads, with a point for every editor. */
const S = 6, W = 1494, H = 840, CX = W / 2, CY = H / 2
/** From the logo's own pixels to the map's. */
const at = (x: number, y: number): Pt => [CX + (x - 90) * S, CY + (y - 82.5) * S]
type Pt = [number, number]
const LAND: Pt[] = [[46.5, 49.5], [122.5, 39], [133, 115], [57, 126]]
const LETTER: Pt[] = [[62.5, 58], [88, 58], [92, 59.5], [96, 62.5], [98.8, 67], [99.8, 72], [99.3, 77], [97.5, 81.5], [94.5, 85], [90.5, 89.5], [97.5, 109], [82, 109], [76, 93], [70.5, 93], [67.5, 109], [54, 109]]
const EYE: Pt[] = [[74, 70.5], [83, 70.5], [85.5, 72], [86, 75], [85, 78.5], [82.5, 81], [72.3, 81]]
const BANG: Pt[] = [[111.5, 58], [125, 58], [120, 87.5], [107, 87.5]]
const DOT: Pt[] = [[105, 96], [119, 96], [116.5, 109], [103, 109]]
/** One point per editor, in the logo's pixels, and which side whoever is rescued stands on. The first ones belong to STAGES, in order. */
const SPOTS: [number, number, 'l' | 'r' | 'u' | 'd'][] = [
  [61, 104.5, 'l'], [62.4, 96.5, 'l'], [63.8, 88.5, 'l'], [65.2, 80.5, 'l'], [66.6, 72.5, 'l'], [68, 64.4, 'u'], [77, 64.2, 'u'], [86, 64.4, 'u'],
  [92.6, 70.5, 'r'], [91.6, 79.4, 'r'], [84.5, 87, 'r'], [75, 87.2, 'd'], [87, 95.5, 'r'], [89.8, 104, 'r'],
  [96, 113.5, 'd'], [82, 116, 'd'], [67.5, 117.5, 'd'], [113.6, 83.5, 'r'], [115, 76.3, 'r'], [116.4, 69.1, 'r'], [118, 62, 'r'], [110, 49.5, 'u'], [97.5, 51.5, 'u'],
]
/** Editors without a stage yet. New stages push in at the front, so take a name out here when its stage goes into STAGES. */
const SOON = ['Αντώνης Μουστάκας', 'Αποστόλης Ζαμπάρας', 'Χαρά Καραγιαννάκη - Μιχάλογλου', 'Δημήτρης Μαυροειδής', 'Γιάννης Βόλκας', 'Γιώργος Ζαρκαδούλας', 'Κώστας Σακκαλής', 'Νίκος Καταπίδης', 'Πάνος Ζαρκαδούλας', 'Σπύρος Κούκας', 'Σπύρος Χονδρογιάννης', 'Θεοδόσης Γενιτσαρίδης', 'Θοδωρής Ξουρίδας', 'Θωμάς Σαρακίντσης', 'Άλκης Κοροβέσης']
/** The dot of the "!" is the clock. */
const CLOCK = SPOTS.length, NODES: Pt[] = [...SPOTS.map(([x, y]) => at(x, y)), at(111, 102.5)]
const ROADS: [number, number][] = [...Array.from({ length: 10 }, (_, i) => [i, i + 1] as [number, number]), [10, 11], [11, 2], [10, 12], [12, 13], [13, 14], [14, 15], [15, 16], [16, 0], [14, CLOCK], [CLOCK, 17], [17, 18], [18, 19], [19, 20], [20, 21], [21, 22], [22, 7]]
const NEXT = NODES.map((_, i) => ROADS.flatMap(([a, b]) => a === i ? [b] : b === i ? [a] : []))

function fill(p: Pen, pts: Pt[], c: string, dy = 0, tint?: (y: number) => string) {
  const q = pts.map(([x, y]) => { const [a, b] = at(x, y); return [a, b + dy] })
  for (let y = Math.floor(Math.min(...q.map(v => v[1]))); y <= Math.max(...q.map(v => v[1])); y++) {
    const xs = q.flatMap(([x0, y0], i) => { const [x1, y1] = q[(i + 1) % q.length]; return (y0 <= y + .5) !== (y1 <= y + .5) ? [x0 + (y + .5 - y0) / (y1 - y0) * (x1 - x0)] : [] }).sort((a, b) => a - b)
    for (let i = 0; i + 1 < xs.length; i += 2) p.r(xs[i], y, Math.round(xs[i + 1]) - Math.round(xs[i]), 1, tint ? tint(y) : c)
  }
}
/** Whether a map point lies inside a shape. */
const inside = (pts: Pt[], x: number, y: number) => { let on = false; const q = pts.map(([a, b]) => at(a, b)); q.forEach(([x0, y0], i) => { const [x1, y1] = q[(i + 1) % q.length]; if ((y0 > y) !== (y1 > y) && x < x0 + (y - y0) / (y1 - y0) * (x1 - x0)) on = !on }); return on }

function paint(s: Phaser.Scene) {
  if (s.textures.exists('h-map')) return
  const p = new Pen(W, H), R = 60 * S
  for (let y = 0; y < H; y += 42) { p.r(0, y, W, 42, ['#5a3a30', '#543529', '#604032'][y / 42 % 3]).r(0, y, W, 1, '#7a5240').r(0, y + 41, W, 1, '#38221c'); for (let i = 0; i < 30; i++) p.r(hash(i, y) * W, y + 5 + hash(i, y + 1) * 32, 14 + hash(i, y + 2) * 50, 1, '#4a2e26') }
  // Things on the desk around the record.
  const cup = (x: number, y: number) => p.disc(x + 4, y + 5, 33, '#38221c').disc(x, y, 32, '#f4ecd6').disc(x, y, 26, '#2a1810').disc(x - 7, y - 7, 6, '#4a2e20').r(x + 30, y - 6, 16, 12, '#f4ecd6')
  const page = (x: number, y: number, w: number, h: number, seed: number) => { p.r(x + 4, y + 5, w, h, '#38221c').r(x, y, w, h, '#f4ecd6'); for (let i = 0; i < h / 10 - 2; i++) p.r(x + 9, y + 12 + i * 10, (w - 22) * (.55 + hash(i, seed) * .45), 3, i % 7 ? '#b8ac98' : '#c23a3a') }
  cup(290, 190); cup(1236, 650); page(120, 300, 130, 178, 3); page(200, 520, 120, 160, 5); page(1190, 110, 140, 190, 7); page(1270, 350, 120, 160, 9)
  p.line(1130, 780, 1290, 720, '#38221c', 9).line(1130, 774, 1290, 714, '#ffc03a', 7).r(1290, 712, 12, 8, '#e24a5a').line(250, 740, 330, 780, '#c23a4a', 6)
  for (let i = 0; i < 150; i++) p.r(hash(i, 801) * W, hash(i, 802) * H, 4, 3, ['#e24a8a', '#7fd6c4', '#ffd98a', '#4a9ad0'][i % 4])
  // The record.
  for (let y = -R; y <= R; y++) { const w = Math.floor(Math.sqrt(R * R - y * y)); p.r(CX - w + 7, CY + y + 10, w * 2, 1, '#38221c') }
  for (let y = -R; y <= R; y++) { const w = Math.floor(Math.sqrt(R * R - y * y)); p.r(CX - w, CY + y, w * 2, 1, '#0c0c12') }
  p.g.lineWidth = 1; for (let r = R - 8; r > 150; r -= 5) { p.g.strokeStyle = r % 35 < 5 ? '#2c2c3a' : '#17171f'; p.g.beginPath(); p.g.arc(CX, CY, r, 0, 7); p.g.stroke() }
  p.g.globalAlpha = .07; p.g.fillStyle = '#fff'; for (const a of [-2.2, .94]) { p.g.beginPath(); p.g.moveTo(CX, CY); p.g.arc(CX, CY, R - 4, a, a + .5); p.g.fill() } p.g.globalAlpha = 1
  // The land, with a cliff along its lower edges, and the letters as a raised plateau.
  for (let d = 16; d > 0; d--) fill(p, LAND, d > 12 ? '#4a0a10' : '#8a0c16', d)
  fill(p, LAND, '', 0, y => y % 12 < 6 ? '#e8121c' : '#e00e18')
  const letters = [LETTER, BANG, DOT], free = (x: number, y: number) => inside(LAND, x, y) && !letters.some(l => [[-22, -30], [22, -30], [-22, 14], [22, 14]].some(([a, b]) => inside(l, x + a, y + b)) || inside(l, x, y))
  for (let i = 0; i < 420; i++) { const x = CX - 280 + hash(i, 811) * 560, y = CY - 270 + hash(i, 812) * 540; if (inside(LAND, x, y)) p.r(x, y, 3 + hash(i, 813) * 5, 1, i % 2 ? '#ff4a48' : '#b80a14') }
  for (const l of letters) for (let d = 9; d > 0; d--) fill(p, l, d > 7 ? '#8a0c16' : '#b8b0bc', d)
  for (const l of letters) fill(p, l, '', 0, y => y % 10 < 5 ? '#fbf8f4' : '#f3eee8')
  for (let d = 0; d < 9; d++) fill(p, EYE, '#b8b0bc', d); for (let d = 9; d < 10; d++) fill(p, EYE.map(([x, y]) => [x, Math.min(y + 1.5, 81)] as Pt), '#e00e18')
  // What grows here: amplifiers, records and microphones.
  let n = 0; const put: Pt[] = []
  for (let i = 0; i < 900 && n < 34; i++) {
    const x = CX - 270 + hash(i, 821) * 540, y = CY - 260 + hash(i, 822) * 520; if (!free(x, y) || !free(x, y - 20) || put.some(([a, b]) => Math.hypot(a - x, b - y) < 34) || NODES.some(([a, b]) => Math.hypot(a - x, b - y) < 40)) continue
    put.push([x, y]); const X = Math.round(x), Y = Math.round(y); n++
    if (n % 3 === 0) p.r(X - 9, Y - 22, 19, 23, '#15151c').r(X - 8, Y - 21, 17, 4, '#c8a058').r(X - 7, Y - 15, 15, 14, '#3a3448').disc(X, Y - 8, 4, '#15151c')
    else if (n % 3 === 1) p.r(X - 1, Y - 16, 2, 17, '#15151c').disc(X, Y - 18, 4, '#8a8494').r(X - 5, Y, 11, 2, '#15151c')
    else p.disc(X, Y - 8, 8, '#15151c').disc(X, Y - 8, 3, '#ffd98a').disc(X, Y - 8, 1, '#15151c')
  }
  for (const [a, b] of ROADS) { const [x0, y0] = NODES[a], [x1, y1] = NODES[b], m = Math.floor(Math.hypot(x1 - x0, y1 - y0) / 8); for (let i = 2; i < m - 1; i++) { const x = x0 + (x1 - x0) * i / m, y = y0 + (y1 - y0) * i / m; p.r(x - 2, y - 1, 4, 3, letters.some(l => inside(l, x, y)) ? '#c8bcc4' : '#ffd0c8') } }
  const [kx, ky] = NODES[CLOCK]; p.disc(kx, ky, 26, '#2c1f2c').disc(kx, ky, 23, '#f4ecd6'); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; p.r(kx - 1 + Math.cos(a) * 19, ky - 1 + Math.sin(a) * 19, 3, 3, '#23202c') }
  s.textures.addCanvas('h-map', p.cv)
}
/** A round window on the stage's own scenery. */
function medal(s: Phaser.Scene, d: StageData) {
  const key = 'h-medal-' + d.id; if (s.textures.exists(key)) return key
  const p = new Pen(36, 36), src = (k: string) => s.textures.get(k).getSourceImage() as HTMLCanvasElement; p.g.imageSmoothingEnabled = false
  p.g.save(); p.g.beginPath(); p.g.arc(18, 18, 15, 0, 7); p.g.clip(); p.g.drawImage(src(d.skin.sky), 120, 20, 230, 230, 2, 2, 32, 32); p.g.drawImage(src(d.skin.far), 180, 96, 150, 160, 2, 6, 32, 29); p.g.restore()
  s.textures.addCanvas(key, p.cv); return key
}

/** The shortest way from one point to another, in steps. */
function way(start: number, goal: number) {
  const prev = new Map<number, number>([[start, -1]]), q = [start]; for (const a of q) for (const b of NEXT[a]) if (!prev.has(b)) { prev.set(b, a); q.push(b) }
  const out: number[] = []; for (let k = goal; k !== start; k = prev.get(k)!) out.unshift(k); return out
}

export class HubScene extends Phaser.Scene {
  p!: Phaser.GameObjects.Sprite; beat = new audio.Beat(); clock = 0; near = -1; leaving = false; face = 1
  node = 0; to = -1; route: number[] = []; wide = false; enterAt = -1
  crew: Phaser.GameObjects.Sprite[] = []; ring!: Phaser.GameObjects.Graphics; ui!: Phaser.GameObjects.Layer
  card!: Phaser.GameObjects.Container; who!: Phaser.GameObjects.Text; what!: Phaser.GameObjects.Text; how!: Phaser.GameObjects.Text; shelf!: Phaser.GameObjects.Container; touch = false
  constructor() { super('hub') }

  /** from: the stage the player just left. Without it they start at the first one still unfinished. */
  create({ from }: { from?: string } = {}) {
    console.info('rk:hub') // test/device.sh waits for this
    Object.assign(this, { clock: 0, near: -1, leaving: false, face: 1, to: -1, route: [], wide: false, enterAt: -1, crew: [] })
    this.touch = isTouch(); clearPresses(); audio.setMood('hub'); this.beat.reset(); STAGES.forEach(d => ready(this, d)); paint(this)
    const pad = document.getElementById('pad'), name = (k: string, t: string) => { const b = pad?.querySelector(`[data-k=${k}]`); if (b) b.textContent = t }
    pad?.classList.remove('helper'); pad?.classList.add('hub'); name('bass', 'ΜΠΕΣ'); name('jump', 'ΧΑΡΤΗΣ')
    this.events.once('shutdown', () => name('jump', 'ΑΛΜΑ'))
    const save = progress(), n = STAGES.length, cleared = STAGES.filter(d => save[d.id]?.cleared).length, total = STAGES.reduce((a, d) => a + d.records.length, 0), got = STAGES.flatMap(d => d.records.map((r, i) => save[d.id]?.records.includes(i) ? r.cover : ''))
    const world = this.add.layer(); this.ui = this.add.layer()

    world.add(this.add.image(0, 0, 'h-map').setOrigin(0))
    this.ring = this.add.graphics(); const pins = this.add.graphics(); world.add([pins, this.ring])
    NODES.slice(0, CLOCK).forEach(([x, y], i) => {
      const d = STAGES[i]
      if (!d) { pins.fillStyle(0x2c1f2c).fillCircle(x, y + 2, 10).fillStyle(0x8a8494).fillCircle(x, y, 10).fillStyle(0xc8c0d0).fillCircle(x, y, 7); world.add(label(this, x + .5, y - 3, '?', 8, '#5a5468').setOrigin(.5, 0)); return }
      const s = save[d.id]; pins.fillStyle(0x2c1f2c).fillCircle(x, y + 3, 19).fillStyle(s?.cleared ? 0xffc03a : 0x2a3448).fillCircle(x, y, 18)
      world.add(this.add.image(x, y, medal(this, d)))
      d.records.forEach((_, k) => pins.fillStyle(0x0d1620).fillRect(x - 15 + k * 6, y + 20, 6, 6).fillStyle(s?.records.includes(k) ? 0xffd98a : 0x6a6478).fillRect(x - 14 + k * 6, y + 21, 4, 4))
      if (s?.cleared) { const o = { l: [-40, 2], r: [40, 2], u: [0, -38], d: [0, 46] }[SPOTS[i][2]], c = this.add.sprite(x + o[0], y + o[1], d.skin.npc, 0); this.crew.push(c); world.add(c) }
    })
    // An hour to midnight; every editor who comes back moves the hand.
    const [kx, ky] = NODES[CLOCK], hand = this.add.graphics(), min = -Math.PI / 2 + cleared / n * Math.PI * 2, hour = -Math.PI / 2 - (1 - cleared / n) * Math.PI / 6
    hand.lineStyle(3, 0x23202c).lineBetween(kx, ky, kx + Math.cos(hour) * 10, ky + Math.sin(hour) * 10).lineStyle(2, 0xc23030).lineBetween(kx, ky, kx + Math.cos(min) * 16, ky + Math.sin(min) * 16); world.add(hand)

    const last = STAGES.findIndex(d => d.id === from), next = STAGES.findIndex(d => !save[d.id]?.cleared); this.node = last >= 0 ? last : next >= 0 ? next : 0
    this.p = this.add.sprite(NODES[this.node][0], NODES[this.node][1] - 12, 'hero', 0); world.add(this.p)

    // What the map says sits on a camera of its own, so zooming out leaves it alone.
    const bg = this.add.rectangle(0, 0, 330, 46, 0x0d1620, .94).setStrokeStyle(1, 0xffd98a)
    this.who = label(this, 0, -17, '', 8, '#ffe2a0').setOrigin(.5, 0); this.what = label(this, 0, -4, '', 8, '#f3e9d2').setOrigin(.5, 0); this.how = label(this, 0, 9, '', 8, '#7fd6c4').setOrigin(.5, 0)
    this.card = this.add.container(240, 243, [bg, this.who, this.what, this.how]).setVisible(false); this.ui.add(this.card)
    const text = label(this, 8, 8, `Συντάκτες ${cleared}/${n}\nΔίσκοι ${got.filter(Boolean).length}/${total}`, 8, '#ffe2a0'); this.ui.add([this.add.rectangle(4, 3, text.width + 8, 30, 0x0d1620, .85).setOrigin(0), text])
    const cols = 20, rows = Math.ceil(total / cols); this.shelf = this.add.container(240, 214 - rows * 15, [this.add.rectangle(0, rows * 7.5 - 8, cols * 15 + 12, rows * 15 + 10, 0x0d1620, .94).setStrokeStyle(1, 0xffd98a), ...got.map((c, i) => this.add.image((i % cols - cols / 2 + .5) * 15, Math.floor(i / cols) * 15, 'cover-' + (c || 'none')).setScale(.72).setAlpha(c ? 1 : .5))]).setVisible(false); this.ui.add(this.shelf)
    if (cleared === n) { // Everyone is back: it strikes midnight.
      this.ui.add(label(this, 240, 32, 'ΚΑΛΗ ΧΡΟΝΙΑ!', 16, '#ffe2a0').setOrigin(.5, 0).setShadow(2, 2, '#a83a3a', 0))
      this.ui.add(this.add.particles(0, 0, 'dot', { x: { min: 0, max: 480 }, y: -6, lifespan: 5200, speedY: { min: 35, max: 70 }, speedX: { min: -14, max: 14 }, tint: [0xe24a8a, 0x7fd6c4, 0xffd98a, 0x4a9ad0], frequency: 90 }))
    }
    const cam = this.cameras.main, top = this.cameras.add(0, 0, 480, 270); top.ignore(world); cam.ignore(this.ui)
    cam.setBounds(0, 0, W, H).setRoundPixels(true).startFollow(this.p, true, .16, .16).fadeIn(350, 11, 18, 24)
    // Coming from the title, the whole record shows first.
    cam.setZoom(from ? 1 : 270 / H); cam.centerOn(this.p.x, this.p.y)
    // Tapping a point walks there, and in if it is a stage. The short wait keeps the tap that opened the map from counting twice.
    this.input.on('pointerdown', (e: Phaser.Input.Pointer) => {
      if (this.clock < .6 || this.leaving) return
      if (this.card.visible && Math.abs(e.x - 240) < 165 && e.y > 220) { if (STAGES[this.node]) this.enter(this.node); return }
      const q = cam.getWorldPoint(e.x, e.y), far = 30 / Math.min(1, cam.zoom * 1.6), hit = NODES.map(([x, y], i) => ({ i, d: Math.hypot(q.x - x, q.y - y) })).sort((a, b) => a.d - b.d)[0]
      if (hit.d < far) this.walkTo(hit.i)
    })
  }

  walkTo(goal: number) {
    this.wide = false; this.route = way(this.to >= 0 ? this.to : this.node, goal); this.enterAt = goal; if (this.to < 0 && !this.route.length) this.arrive()
  }
  spot(i: number) { return NODES[i] }
  stepTo(from: number, goal: number) { return way(from, goal)[0] ?? goal }
  arrive() { const i = this.node; if (this.enterAt === i) { this.enterAt = -1; if (STAGES[i]) this.enter(i) } }

  update(_t: number, ms: number) {
    const dt = Math.min(ms / 1000, .05), p = this.p, cam = this.cameras.main; this.clock += dt; this.beat.update(ms / 1000)
    if (pressed('mute')) audio.toggleMute()
    const tapped = { up: pressed('up'), down: pressed('down'), left: pressed('left'), right: pressed('right') }, go = pressed('enter') || pressed('bass') || pressed('throw'), jump = pressed('jump') && !tapped.up; pressed('assist')
    if (this.leaving) return
    if (pressed('pause')) return this.back()
    if (jump) { this.wide = !this.wide; audio.sfx.check() }
    const zoom = this.wide || this.clock < .7 && cam.zoom < 1 ? 270 / H : 1, z = Phaser.Math.Linear(cam.zoom, zoom, 1 - Math.exp(-dt * 7)); cam.setZoom(Math.abs(z - zoom) < .004 ? zoom : z)

    const dx = Number(held.right || tapped.right || 0) - Number(held.left || tapped.left || 0), dy = Number(held.down || tapped.down || 0) - Number(held.up || tapped.up || 0)
    if (this.to < 0) {
      if (dx || dy) {
        this.route = []; this.enterAt = -1; this.wide = false; const [x, y] = NODES[this.node], m = Math.hypot(dx, dy)
        const best = NEXT[this.node].map(k => { const [a, b] = NODES[k], d = Math.hypot(a - x, b - y); return { k, dot: ((a - x) * dx + (b - y) * dy) / d / m } }).sort((a, b) => b.dot - a.dot)[0]; if (best.dot > .38) this.to = best.k
      } else if (this.route.length) this.to = this.route.shift()!
    }
    if (this.to >= 0) {
      const [x, y] = NODES[this.to], ox = x - p.x, oy = y - 12 - p.y, d = Math.hypot(ox, oy), v = (this.route.length ? 260 : 165) * dt; if (Math.abs(ox) > 4) this.face = Math.sign(ox)
      if (d <= v) { p.setPosition(x, y - 12); this.node = this.to; this.to = -1; this.arrive(); if (this.leaving) return } else p.setPosition(p.x + ox / d * v, p.y + oy / d * v)
    }
    p.setFlipX(this.face < 0).setFrame(this.to >= 0 ? 2 + Math.floor(this.clock * 11) % 4 : Math.floor(this.clock * 1.8) % 2)
    const here = this.to >= 0 ? -1 : this.node
    if (here !== this.near) { this.near = here; if (here >= 0) { console.info('rk:near ' + here); this.describe(here) } }
    this.card.setVisible(here >= 0 && cam.zoom > .9); this.shelf.setVisible(here === CLOCK && cam.zoom > .9)
    if (go && here >= 0) { if (STAGES[here]) return this.enter(here); audio.sfx.clink() }
    this.crew.forEach((s, i) => { s.setFrame(Math.floor(this.clock * 2 + i * .5) % 2) })
    const g = this.ring.clear(), next = STAGES.findIndex(d => !progressed(d))
    if (here >= 0) g.lineStyle(3, 0x0d1620, .8).strokeCircle(...NODES[here], (STAGES[here] ? 22 : here === CLOCK ? 29 : 14) + Math.sin(this.clock * 5) * 1.5)
    if (next >= 0 && next !== here) { const t = this.clock * .8 % 1; g.lineStyle(3, 0xff3a2a, 1 - t).strokeCircle(...NODES[next], 20 + t * 16) }
  }

  describe(i: number) {
    const d = STAGES[i], how = this.touch ? 'ΜΠΕΣ' : 'C ή Enter: μπες'
    if (!d) { this.who.setText(i === CLOCK ? 'Το ρολόι της σύνταξης' : SOON[i - STAGES.length] ?? ''); this.what.setText(i === CLOCK ? 'Κάθε συντάκτης που γυρίζει το πάει' : 'Λείπει, και κανείς δεν ξέρει πού'); this.how.setText(i === CLOCK ? 'πιο κοντά στα μεσάνυχτα.' : 'Η πίστα δεν έχει φτιαχτεί ακόμα'); return }
    const s = progress()[d.id]; this.who.setText(d.editor); this.what.setText(d.title)
    this.how.setText(`${!s?.cleared ? 'Λείπει ακόμα' : complete(d) ? 'Βοηθός έτοιμος' : `Δίσκοι ${s.records.length}/${d.records.length}`}  ·  ${how}`)
  }
  enter(i: number) {
    if (this.leaving) return
    this.leaving = true; this.card.setVisible(false); audio.sfx.door(); const [x, y] = NODES[i]; this.cameras.main.fadeOut(300, 11, 18, 24)
    this.tweens.add({ targets: this.p, x, y, scale: .2, alpha: 0, duration: 260 }); this.time.delayedCall(330, () => this.scene.start('stage', STAGES[i]))
  }
  back() { this.leaving = true; this.scene.start('title') }
}
const progressed = (d: StageData) => !!progress()[d.id]?.cleared
