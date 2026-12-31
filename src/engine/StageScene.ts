import Phaser from 'phaser'
import type { StageData } from '../stages/types'
import { T, hash as hash2, makeTerrain } from './art'
import * as audio from './audio'
import { isTouch, held, pressed, clearPresses } from './input'
import type { Rules } from './mod'
import { label } from './ui'
import { STAGES, complete, saveStage } from '../stages'

export type Spr = Phaser.Types.Physics.Arcade.SpriteWithDynamicBody
export interface Foe { s: Spr; type: string; hp: number; x0: number; y0: number; dir: number; st: string; t: number; hurt: number; blind: number; mirror?: string }
interface River { d: StageData['rivers'][0]; head: Spr; col: Phaser.GameObjects.TileSprite; st: 'rest' | 'go' | 'hold' | 'back'; t: number; line: number }
interface Die { s: Spr; x: number; y: number; st: 'rest' | 'crumble' | 'gone'; t: number; on: boolean }

const RUN = 132, JUMP = -335, MAXHP = 5, RING = 84

/** The parts of a stage that the map and other stages show as well. */
export function ready(s: Phaser.Scene, d: StageData) { if (d.mod && !s.textures.exists(d.skin.npc)) d.mod.badge(s) }

export class StageScene extends Phaser.Scene {
  d!: StageData; p!: Spr; solids!: Phaser.Physics.Arcade.StaticGroup; slabs!: Phaser.Physics.Arcade.StaticGroup; breaks!: Phaser.Physics.Arcade.StaticGroup
  shots!: Phaser.Physics.Arcade.Group; foes: Foe[] = []; rivers: River[] = []; dice: Die[] = []; hazards: { s: Spr; kind: string; t: number }[] = []
  hp = MAXHP; got = new Set<number>(); hasBass = false; deaths = 0; time0 = 0; clock = 0
  coyote = 0; buffer = 0; rising = false; shotCd = 0; bassCd = 0; inv = 0; pose = 0; poseT = 0; face = 1; safe = { x: 0, y: 0 }; ckpt = { x: 0, y: 0 }; stun = 0
  flags: { s: Phaser.GameObjects.Sprite; on: boolean }[] = []; pickups: { s: Phaser.GameObjects.Sprite; kind: string; i: number; y: number }[] = []
  skies: { o: Phaser.GameObjects.Image; x0: number; x1: number }[] = []; toast?: Phaser.GameObjects.Container; panel?: Phaser.GameObjects.Container; panelNow = -1
  talkers: { x: number; y: number; w: number; h?: number; text: () => string }[] = []
  bubble!: Phaser.GameObjects.Container; bubbleText!: Phaser.GameObjects.Text; bubbleBox!: Phaser.GameObjects.Graphics; bubbleNow = ''
  hud: Phaser.GameObjects.Sprite[] = []; hudRec: Phaser.GameObjects.Sprite[] = []; hudBass!: Phaser.GameObjects.Graphics; hudIcon!: Phaser.GameObjects.Image
  layers: { o: Phaser.GameObjects.TileSprite; k: number; drift: number }[] = []; sea!: Phaser.GameObjects.TileSprite
  beat = new audio.Beat((s, b) => this.onStep(s, b)); mood: audio.Mood = 'shore'
  boss: null | { s: Spr; arm: Phaser.GameObjects.Image; hp: number; max: number; phase: number; stun: number; guard: number; air: boolean; hurt: number; side: number } = null
  bossState: 'none' | 'fight' | 'won' = 'none'; gate?: Phaser.GameObjects.Rectangle; bar!: Phaser.GameObjects.Graphics; barName!: Phaser.GameObjects.Text
  fader!: Phaser.GameObjects.Rectangle; paused = false; pauseBox!: Phaser.GameObjects.Container; busy = false; done = false; npc?: Phaser.GameObjects.Sprite; msg?: Phaser.GameObjects.Text
  bits!: Phaser.GameObjects.Particles.ParticleEmitter; grid!: Phaser.GameObjects.Graphics
  wantPause = false
  /** 0 grey, 1 dream. Only stages whose power is 'light' ever switch. */
  world: 0 | 1 = 0; duo: { s: Phaser.GameObjects.Sprite; w: 0 | 1; wall: boolean }[] = []; gusts: { o: Phaser.GameObjects.TileSprite; x: number; y: number; w: number; h: number }[] = []
  pans: { L: Spr; R: Spr; d: NonNullable<StageData['scales']>[0]; weight: number; rest: number }[] = []; ropes!: Phaser.GameObjects.Graphics; tone?: Phaser.FX.ColorMatrix; toneNow = 0
  plates: { s: Spr; i: number; y?: number; c: NonNullable<StageData['curves']>[0] }[] = []; kegs: { s: Spr; n: number; t: number }[] = []; turn = 0
  leafGroup!: Phaser.Physics.Arcade.Group; leaves: { s: Spr; t: number }[] = []; pagesLeft = 2; windows: { s: Spr; y: number; t: number; st: 'open' | 'closing' | 'gone' }[] = []; beams: { x: number; t: number; hot: boolean }[] = []
  board?: Spr; boardV = 0; boardY = 0; loud = 0; souls = 0; trail: { t: number; x: number; y: number; f: number; l: boolean }[] = []; shades: Phaser.GameObjects.Sprite[] = []; seaG!: Phaser.GameObjects.Graphics; ferry?: Phaser.GameObjects.Image; ram = 0
  told = 0; toldX = 0
  /** The stage's own rules, and what they may change about how the player moves. */
  rules?: Rules; run = RUN
  hook?: { i: number; len: number }; socks: { s: Phaser.GameObjects.Sprite; x: number; y: number; vx: number; len: number; sway: number }[] = []; near = -1; last = -1; lastT = 0; flung = false; kick = 0; encore = false; raven?: { s: Phaser.GameObjects.Sprite; i: number; t: number; from: [number, number] }; hop = { t: -1, from: 0, to: 0 }
  dashT = 0; dashes = 1; hitBoss = false; heat = 0; lit = false; tunes = 0; spokes: { s: Spr; w: NonNullable<StageData['wheels']>[0]; i: number; x: number; y: number }[] = []; tick = 0; slam = { st: 'track', n: 0 }; glow!: Phaser.GameObjects.Graphics
  foldG!: Phaser.GameObjects.Graphics; foldTop!: Phaser.GameObjects.Graphics; foldT = 0; ghosts: { x: number; y: number; w: number; a: number; gone: boolean }[] = []; foot = { a: 0, b: 0, y: 0, dir: 1, t: -1, from: 0, to: 0 }
  keysDown = new Set<number>(); keyNow = -1; doorT = 0; keyDraw!: Phaser.GameObjects.Graphics
  helpers: StageData[] = []; hudHelp!: Phaser.GameObjects.Text; swapT = 0
  constructor() { super('stage') }

  create(d: StageData) {
    console.info('rk:stage ' + d.id) // test/device.sh waits for this
    Object.assign(this, { d, foes: [], rivers: [], dice: [], hazards: [], flags: [], pickups: [], skies: [], toast: undefined, panel: undefined, panelNow: -1, talkers: [], hud: [], hudRec: [], layers: [], hp: MAXHP, got: new Set(), wantPause: false, world: 0, duo: [], gusts: [], pans: [], plates: [], kegs: [], leaves: [], pagesLeft: 2, windows: [], beams: [], keysDown: new Set(), keyNow: -1, doorT: 0, told: 0, hook: undefined, socks: [], near: -1, last: -1, lastT: 0, flung: false, kick: 0, encore: false, raven: undefined, hop: { t: -1, from: 0, to: 0 }, board: undefined, boardV: 0, loud: 0, souls: 0, trail: [], shades: [], ferry: undefined, ram: 0, dashT: 0, dashes: 1, heat: 0, lit: false, tunes: 0, spokes: [], tick: 0, slam: { st: 'track', n: 0 }, foldT: 0, ghosts: [], turn: 0, tone: undefined, toneNow: 0, swapT: 0, helpers: STAGES.filter(o => o.id !== d.id && complete(o)), hasBass: false, deaths: 0, clock: 0, boss: null, bossState: 'none', gate: undefined, paused: false, busy: false, done: false, npc: undefined, msg: undefined, inv: 0, bassCd: 0, shotCd: 0, stun: 0, face: 1, bubbleNow: '', mood: d.power.kind === 'light' ? 'grey' : d.power.kind === 'voice' ? 'melody' : d.power.kind === 'paste' ? 'data' : d.power.kind === 'fold' ? 'map' : d.power.kind === 'dash' ? 'plant' : d.power.kind === 'raft' ? 'tide' : d.power.kind === 'cable' ? 'gig' : 'shore' })
    this.rules = undefined; this.up = 1; this.run = RUN; this.boss = null
    for (const k of this.textures.getTextureKeys()) if (k.startsWith('terrain-') && !k.startsWith(`terrain-${d.id}-`)) this.textures.remove(k) // One stage's ground at a time.
    if (d.mod) { ready(this, d); if (!this.textures.exists(d.skin.power)) d.mod.art(this); audio.addSongs(d.mod.songs); this.mood = Object.keys(d.mod.songs)[0] }
    clearPresses(); audio.setMood(this.mood); this.beat.reset()
    const W = d.width * T, H = d.height * T
    this.physics.world.setBounds(0, -200, W, H + 400); this.cameras.main.setBounds(0, 0, W, H).setRoundPixels(true)

    // Backdrop
    this.add.image(0, 0, d.skin.sky).setOrigin(0).setScrollFactor(0).setDepth(-50)
    for (const k of d.skies) this.skies.push({ o: this.add.image(0, 0, 'sky-' + k.kind).setOrigin(0).setScrollFactor(0).setDepth(-49.5).setAlpha(0), x0: k.x0 * T, x1: k.x1 * T })
    const layer = (key: string, y: number, h: number, k: number, drift: number, z: number) => { const o = this.add.tileSprite(0, y, 480, h, key).setOrigin(0).setScrollFactor(0).setDepth(z); this.layers.push({ o, k, drift }); return o }
    layer(d.skin.clouds ?? 'clouds', 4, 128, .06, .006, -49).setTint(d.skin.cloudTint); layer(d.skin.far, 32, 256, .15, 0, -48); layer(d.skin.mid, 62, 256, .32, 0, -46)
    this.sea = this.add.tileSprite(0, 0, 480, 64, d.skin.sea).setOrigin(0).setDepth(6); this.sea.y = (d.sea - .4) * T
    makeTerrain(this, d).forEach((k, i) => this.add.image(i * 512, 0, k).setOrigin(0).setDepth(0))
    for (const c of d.carvings) label(this, c.x * T, c.y * T, c.text, 8, '#5fa99b').setAlpha(.5).setDepth(1)

    // Collision
    this.solids = this.physics.add.staticGroup(); this.slabs = this.physics.add.staticGroup(); this.breaks = this.physics.add.staticGroup()
    const zone = (g: Phaser.Physics.Arcade.StaticGroup, x: number, y: number, w: number, h: number) => { const z = this.add.zone(x * T + w * T / 2, y * T + h * T / 2, w * T, h * T); g.add(z); const b = z.body as Phaser.Physics.Arcade.StaticBody; b.setSize(w * T, h * T); b.updateFromGameObject(); return b }
    // Ceilings extend upward so nobody walks on top of the cave.
    for (const [x, y, w, h] of d.solids) y === 0 ? zone(this.solids, x, -20, w, h + 20) : zone(this.solids, x, y, w, h)
    for (const [x, y, w] of d.slabs) { const b = zone(this.slabs, x, y, w, .5); b.checkCollision.down = b.checkCollision.left = b.checkCollision.right = false }
    for (const [x, y, w, h] of d.breaks) for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) { const s = this.breaks.create((x + i) * T + 8, (y + j) * T + 8, d.skin.block ?? 'block') as Phaser.GameObjects.Sprite; s.setDepth(1) }

    // Pieces that exist in one world only
    const planks = this.physics.add.staticGroup(), walls = this.physics.add.staticGroup()
    for (const [x, y, w, k] of d.planks ?? []) for (let i = 0; i < w; i++) {
      const s = planks.create((x + i) * T + 8, y * T + 6, 'plank', k * 2) as Spr; s.setDepth(1); const b = s.body as unknown as Phaser.Physics.Arcade.StaticBody
      b.setSize(16, 8); b.position.set((x + i) * T, y * T); b.checkCollision.down = b.checkCollision.left = b.checkCollision.right = false; this.duo.push({ s, w: k, wall: false })
    }
    for (const [x, y, w, h, k] of d.walls ?? []) for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) this.duo.push({ s: (walls.create((x + i) * T + 8, (y + j) * T + 8, d.skin.wall ?? 'pwall', k * 2) as Spr).setDepth(1), w: k, wall: true })
    for (const [x, y, w, h] of d.winds ?? []) this.gusts.push({ o: this.add.tileSprite(x * T, y * T, w * T, h * T, 'wind').setOrigin(0).setDepth(2), x: x * T, y: y * T, w: w * T, h: h * T })
    this.ropes = this.add.graphics().setDepth(.8)

    // Player
    this.p = this.physics.add.sprite(d.start[0] * T, d.start[1] * T, 'hero', 0).setDepth(5); this.p.body.setSize(11, 25).setOffset(7, 3); this.p.body.setMaxVelocityY(420)
    this.p.setCollideWorldBounds(true); this.safe = { x: this.p.x, y: this.p.y }; this.ckpt = { ...this.safe }
    this.physics.add.collider(this.p, this.solids, () => { if (this.p.body.blocked.down && this.stun <= 0) this.markSafe() })
    this.physics.add.collider(this.p, this.slabs); this.physics.add.collider(this.p, this.breaks); this.physics.add.collider(this.p, planks); this.physics.add.collider(this.p, walls)
    this.shots = this.physics.add.group({ allowGravity: false })
    const pop = (a: unknown) => this.killShot(a as Spr)
    this.physics.add.collider(this.shots, this.solids, pop); this.physics.add.collider(this.shots, this.breaks, a => { audio.sfx.clink(); this.killShot((a as Spr).texture.key === 'vinyl' ? a as Spr : null) })

    // Set pieces
    this.physics.add.collider(this.shots, walls, pop)
    for (const k of d.scales ?? []) {
      const pan = (x: number) => { const s = this.physics.add.sprite(x * T, k.y * T + 6, 'pan').setDepth(4); s.body.setSize(48, 8).setOffset(1, 2); this.platform(s); this.physics.add.collider(this.p, s); return s }
      this.pans.push({ L: pan(k.left), R: pan(k.right), d: k, weight: 0, rest: 0 })
    }
    for (const r of d.rivers) {
      const col = this.add.tileSprite(0, 0, 40, 200, 'water').setOrigin(.5, 0).setDepth(2).setAlpha(.92).setVisible(!r.skin)
      this.add.tileSprite((r.x + r.w / 2) * T, r.water * T, r.w * T, (d.height - r.water) * T, 'water').setOrigin(.5, 0).setDepth(3).setAlpha(.85).setData('flow', 1).setName('river').setVisible(!r.skin)
      const head = this.physics.add.sprite((r.head[0] + 1.5) * T, r.head[1] * T + 8, r.skin ?? 'river', 0).setDepth(4); head.body.setSize(48, 14).setOffset(1, 3); this.platform(head)
      const rv: River = { d: r, head, col, st: 'rest', t: 0, line: 0 }; this.rivers.push(rv); this.physics.add.collider(this.p, head)
      this.talkers.push({ x: r.x * T - 20, y: 0, w: 90, text: () => r.lines[0] })
    }
    for (const c of d.curves ?? []) for (let i = 0; i < c.n; i++) {
      const s = this.physics.add.sprite((c.x + i * c.gap) * T, c.y * T, 'plate', 0).setDepth(3); s.body.setSize(32, 8).setOffset(1, 1); s.body.reset(s.x, (c.y - this.graph(c, i)) * T + 5); this.platform(s); this.physics.add.collider(this.p, s); this.plates.push({ s, i, c })
    }
    this.leafGroup = this.physics.add.group({ allowGravity: false, immovable: true }); this.physics.add.collider(this.p, this.leafGroup); this.keyDraw = this.add.graphics().setDepth(.9)
    for (const [x, y, len, sway] of d.sockets ?? []) this.socks.push({ s: this.add.sprite(x * T, y * T, 'socket', 0).setDepth(2.5), x: x * T, y: y * T, vx: 0, len: len * T, sway: sway * T })
    if (d.raven) { const [x, y] = d.raven.at[0]; this.raven = { s: this.add.sprite(x * T, y * T - 12, 'raven', 0).setDepth(4), i: 0, t: 1, from: [x * T, y * T - 12] } }
    this.seaG = this.add.graphics().setDepth(6); this.sea.setVisible(!d.swell)
    d.souls?.at.forEach((x, i) => this.pickups.push({ s: this.add.sprite(x * T, 0, 'castaway', 0).setDepth(4), kind: 'soul', i, y: 0 }))
    if (d.shades) for (const a of [.62, .36]) this.shades.push(this.add.sprite(0, 0, 'hero', 0).setDepth(4.8).setTintFill(0x0a1018).setAlpha(a).setVisible(false))
    this.glow = this.add.graphics().setDepth(20).setScrollFactor(0).setBlendMode(Phaser.BlendModes.ADD)
    for (const w of d.wheels ?? []) for (let i = 0; i < w.n; i++) { const s = this.physics.add.sprite(w.x * T, w.y * T, d.skin.cog ?? 'cog', 0).setDepth(3); s.body.setSize(50, 8).setOffset(1, 2); this.platform(s); this.physics.add.collider(this.p, s); this.spokes.push({ s, w, i, x: NaN, y: 0 }) }
    this.foldG = this.add.graphics().setDepth(.85); this.foldTop = this.add.graphics().setDepth(30).setScrollFactor(0); this.ghosts = (d.fakes ?? []).map(([x, y, w]) => ({ x: x * T, y: y * T, w: w * T, a: 1, gone: false }))
    d.folds?.forEach((f, i) => { for (const [x, y] of [f.a, f.b]) label(this, x * T, (y - 5.6) * T - 12, 'ΑΒΓΔΕΖΗΘ'[i], 8, '#c23030').setOrigin(.5, 0).setDepth(.86) })
    for (const [x, y] of d.popups ?? []) {
      const s = this.physics.add.sprite(x * T, y * T + 12, d.skin.popup ?? 'popup', 0).setDepth(3); s.body.setSize(50, 10).setOffset(1, 1); this.platform(s); const k: StageScene['windows'][0] = { s, y: s.y, t: 0, st: 'open' }; this.windows.push(k)
      this.physics.add.collider(this.p, s, () => { if (this.p.body.touching.down && k.st === 'open') { k.st = 'closing'; k.t = .95; s.setFrame(1); audio.sfx.ok() } })
    }
    for (const o of d.doors ?? []) { this.add.image(o.x * T + (o.to ? 3 : 0), o.y * T + 1, o.to ? 'prop-dooropen' : 'prop-door').setOrigin(.5, 1).setDepth(.6); this.talkers.push({ x: o.x * T, y: o.y * T, w: 20, h: 54, text: () => o.to ? 'Η ανοιχτή πόρτα.' : 'Κλειστή.' }) }
    d.drums?.forEach(([x, y], n) => {
      const s = this.physics.add.sprite(x * T, y * T + 13, 'keg', 0).setDepth(3); s.body.setSize(38, 20).setOffset(1, 2); this.platform(s); label(this, x * T, y * T + 15, String(n), 8, '#ffe2a0').setOrigin(.5).setDepth(3.1)
      const k = { s, n, t: 0 }; this.kegs.push(k); this.physics.add.collider(this.p, s, () => { if (!this.p.body.touching.down || k.t > 0) return; k.t = .18; this.rising = false; this.coyote = 0; this.p.setVelocityY(-420); audio.sfx.drum(n); this.burst(s.x, s.y - 12, 0xe9dfc7, 6) })
    })
    for (const [x, y] of d.dice) {
      const s = this.physics.add.sprite((x + 1.5) * T, y * T + 8, 'dice', Phaser.Math.Between(0, 5)).setDepth(3); this.platform(s)
      const die: Die = { s, x: s.x, y: s.y, st: 'rest', t: 0, on: false }; this.dice.push(die); this.physics.add.collider(this.p, s, () => { if (this.p.body.touching.down) this.landDie(die) })
    }
    for (const e of d.enemies) this.spawn(e.type, e.x * T + 8, e.y * T, e.mirror)
    for (const [x, y] of d.checkpoints) this.flags.push({ s: this.add.sprite(x * T, y * T + 1, 'flag', 0).setOrigin(.2, 1).setDepth(1), on: false })
    for (const s of d.signs) { this.add.image(s.x * T, s.y * T + 1, 'sign').setOrigin(.5, 1).setDepth(1); this.talkers.push({ x: s.x * T, y: s.y * T, w: 44, text: () => s.text }) }
    for (const o of d.posters) { this.add.image(o.x * T, o.y * T + 1, 'poster-' + o.art).setOrigin(.5, 1).setDepth(1) }
    for (const o of d.props) {
      const im = this.add.image(o.x * T, o.y * T + 1, 'prop-' + o.kind).setOrigin(.5, 1).setDepth(.5)
      if (o.kind === 'lane') label(this, o.x * T + 1, o.y * T - 32, 'REMEDY\nLANE', 8, '#eef6ea').setAlign('center').setLineSpacing(2).setOrigin(.5).setDepth(.6)
      if (o.label) label(this, o.x * T, o.y * T - (o.dy ?? 40), o.label, 8, '#ffe2a0').setAlign('center').setOrigin(.5, 0).setDepth(.6)
      if (o.kind === 'lamp') this.add.circle(o.x * T, o.y * T - 42, 26, 0xffd98a, .13).setDepth(.4)
      if (o.text) this.talkers.push({ x: o.x * T, y: o.y * T, w: Math.min(40, im.width / 2 + 16), h: im.height + 6, text: () => o.text! })
    }
    d.records.forEach((r, i) => this.pickups.push({ s: this.add.sprite(r.x * T, r.y * T, 'cover-' + r.cover).setDepth(4), kind: 'record', i, y: r.y * T }))
    d.hearts.forEach(([x, y], i) => this.pickups.push({ s: this.add.sprite(x * T, y * T, d.skin.heal ?? 'heart', 0).setDepth(4), kind: 'heart', i, y: y * T }))
    this.pickups.push({ s: this.add.sprite(d.bass[0] * T, d.bass[1] * T, d.skin.power).setDepth(4), kind: 'bass', i: 0, y: d.bass[1] * T })

    // Weather and debris
    if (d.skin.rain) this.add.particles(0, 0, 'rain', { x: { min: -40, max: 520 }, y: -10, lifespan: 1400, speedY: { min: 230, max: 300 }, speedX: -46, alpha: { start: .4, end: .15 }, frequency: 45, quantity: 1 }).setScrollFactor(0).setDepth(-20)
    this.bits = this.add.particles(0, 0, 'dot', { lifespan: 620, speed: { min: 40, max: 170 }, angle: { min: 200, max: 340 }, gravityY: 420, scale: { start: 1, end: .3 }, emitting: false }).setDepth(9)
    this.grid = this.add.graphics().setScrollFactor(0).setDepth(-30)

    this.buildHud()
    // The grey world drains colour from the whole picture. Without WebGL the ghosts alone tell the worlds apart.
    this.cameras.main.postFX?.clear()
    if (d.power.kind === 'light' && this.game.renderer.type === Phaser.WEBGL) { this.tone = this.cameras.main.postFX.addColorMatrix(); this.tone.saturate(-.8) }
    const pad = document.getElementById('pad'), btn = pad?.querySelector('[data-k=bass]'); if (btn) btn.textContent = d.power.button
    pad?.classList.remove('hub'); pad?.classList.toggle('helper', this.helpers.length > 0)
    this.rules = d.mod?.rules(this); this.setWorld(0, true)
    this.cameras.main.startFollow(this.p, true, .14, .1, -30, 26); this.cameras.main.setDeadzone(24, 40)
    this.cameras.main.fadeIn(500, 11, 18, 24)
    const t = label(this, 240, 92, d.title, 16, '#ffe2a0').setOrigin(.5).setScrollFactor(0).setDepth(40).setShadow(2, 2, '#0d1620', 0)
    const t2 = label(this, 240, 114, d.editor, 8).setOrigin(.5).setScrollFactor(0).setDepth(40).setShadow(1, 1, '#0d1620', 0)
    this.tweens.add({ targets: [t, t2], alpha: 0, delay: 1900, duration: 600, onComplete: () => { t.destroy(); t2.destroy() } })
  }

  platform(s: Spr) { s.body.setAllowGravity(false).setImmovable(true); s.body.checkCollision.down = s.body.checkCollision.left = s.body.checkCollision.right = false }
  markSafe() {
    const x = this.p.x, foot = this.p.body.bottom
    for (const [sx, sy, sw] of this.d.solids) if (sy && Math.abs(sy * T - foot) < 3 && x > sx * T - 8 && x < (sx + sw) * T + 8) { this.safe = { x: Phaser.Math.Clamp(x, sx * T + 18, (sx + sw) * T - 18), y: sy * T - 16 }; return }
  }
  spawn(type: string, x: number, y: number, mirror?: string) {
    const s = this.physics.add.sprite(x, y, mirror ? this.d.skin.heavy : this.d.skin[type as 'walker' | 'gull' | 'quant'], 0).setDepth(4) as Spr
    if (type === 'walker') { s.setY(y - 14); s.body.setSize(16, 24).setOffset(5, 3); this.physics.add.collider(s, this.solids); this.physics.add.collider(s, this.breaks) }
    else { s.body.setAllowGravity(false); if (type === 'gull') s.body.setSize(20, 12).setOffset(5, 5); else { s.setY(y + 16); s.body.setSize(28, 28) } }
    this.foes.push({ s, type, hp: type === 'walker' ? 2 : type === 'gull' ? 1 : 3, x0: x, y0: s.y, dir: -1, st: 'idle', t: Math.random() * 3, hurt: 0, blind: 0, mirror })
  }

  buildHud() {
    const fix = <G extends Phaser.GameObjects.Components.ScrollFactor & Phaser.GameObjects.Components.Depth>(o: G) => { o.setScrollFactor(0); o.setDepth(30); return o }
    for (let i = 0; i < MAXHP; i++) this.hud.push(fix(this.add.sprite(14 + i * 13, 13, 'heart', 0)))
    this.d.records.forEach((_, i) => this.hudRec.push(fix(this.add.sprite(384 + i * 20, 14, 'cover-none'))))
    this.hudBass = fix(this.add.graphics()); this.hudIcon = fix(this.add.image(28, 31, this.d.skin.power)).setVisible(false)
    this.hudHelp = fix(label(this, 14, 44, this.helpers.length ? 'V: ' + this.helpers[0].assist : '', 8, '#7fd6c4')).setShadow(1, 1, '#0d1620', 0).setVisible(this.helpers.length > 0)
    this.bar = fix(this.add.graphics()); this.barName = fix(label(this, 240, 240, this.d.boss.name)).setOrigin(.5).setVisible(false).setShadow(1, 1, '#0d1620', 0)
    this.bubbleBox = this.add.graphics(); this.bubbleText = label(this, 0, 0, '', 8, '#10202a', 190); this.bubble = this.add.container(0, 0, [this.bubbleBox, this.bubbleText]).setDepth(20).setVisible(false)
    const bg = this.add.rectangle(0, 0, 480, 270, 0x0b1218, .75).setOrigin(0)
    this.pauseBox = fix(this.add.container(0, 0, [bg, label(this, 240, 110, 'ΠΑΥΣΗ', 16, '#ffe2a0').setOrigin(.5), label(this, 240, 145, isTouch() ? 'II: συνέχεια\n\nΔΙΣΚΟΣ: πίσω στη σύνταξη' : 'P: συνέχεια     M: ήχος\n\nX: πίσω στη σύνταξη').setOrigin(.5, 0).setAlign('center')])).setDepth(60).setVisible(false)
    for (const c of this.pauseBox.list as Phaser.GameObjects.Text[]) c.setScrollFactor(0)
  }

  // ---- main loop ----
  update(_t: number, ms: number) {
    if (pressed('mute')) audio.toggleMute()
    if ((pressed('pause') || this.wantPause && !this.paused) && !this.done) { this.paused = !this.paused; clearPresses(); this.pauseBox.setVisible(this.paused); this.paused ? this.physics.world.pause() : this.physics.world.resume(); this.paused ? this.tweens.pauseAll() : this.tweens.resumeAll(); this.time.paused = this.paused }
    this.wantPause = false
    if (this.paused) { if (pressed('throw')) { this.time.paused = false; this.tweens.resumeAll(); this.scene.start('hub', { from: this.d.id }) } return }
    // For test/device.sh: the stage is drawn and running, and then the player has walked.
    if (this.told === 0 && this.clock > .5) { this.told = 1; this.toldX = this.p.x; console.info('rk:playing') } else if (this.told === 1 && Math.abs(this.p.x - this.toldX) > 40) { this.told = 2; console.info('rk:ran') }
    // Must run before player(), which consumes the jump press.
    if (this.done && pressed('jump')) { this.scene.start('hub', { from: this.d.id }); return }
    const dt = Math.min(ms, 50) / 1000; if (!this.done) this.clock += dt
    this.beat.update(dt); this.player(dt); this.updateRivers(dt); this.updateDice(dt); this.updateWorlds(dt); this.updateFoes(dt); this.updateHazards(dt); this.updateShots(); this.updateBoss(dt); this.touchThings(); this.scenery()
  }

  /** 1, or -1 while the ceiling is the floor. */
  up = 1
  invert(up: number) { this.up = up; this.p.body.setGravityY(up < 0 ? -1800 : 0); this.p.setFlipY(up < 0); this.rising = false; this.coyote = 0 }
  player(dt: number) {
    const p = this.p, b = p.body, up = this.up, ground = up > 0 ? b.blocked.down || b.touching.down : b.blocked.up || b.touching.up
    this.coyote = ground ? .1 : this.coyote - dt; this.buffer = pressed('jump') ? .12 : this.buffer - dt
    this.shotCd -= dt; this.bassCd -= dt; this.inv -= dt; this.stun -= dt; this.poseT -= dt
    const wantThrow = pressed('throw') || !!held.throw, wantBass = pressed('bass'), wantHelp = pressed('assist')
    if (this.hook && (this.busy || this.done)) this.unhook()
    if (this.busy) { b.setVelocityX(0); p.setFrame(ground ? 0 : 7); return }
    const dir = this.stun > 0 ? 0 : (held.right ? 1 : 0) - (held.left ? 1 : 0)
    if (ground && this.dashT <= 0) this.dashes = 1
    if (this.dashT > 0) { this.dashing(dt); if (this.dashT > 0) { p.setFlipX(this.face < 0); p.setFrame(6); p.setAlpha(1); if (p.y > this.d.sea * T + 6) this.fall(); return } }
    if (this.hook) { this.swing(dt, dir); if (wantBass || this.buffer > 0) { this.unhook(this.buffer > 0); this.buffer = 0 } if (wantThrow && this.shotCd <= 0) this.throwDisc(); if (dir) this.face = dir; p.setFlipX(this.face < 0); p.setFrame(this.poseT > 0 ? this.pose : 6); p.setAlpha(this.inv > 0 && Math.floor(this.clock * 18) % 2 ? .35 : 1); if (wantHelp && this.helpers.length) this.callHelper(); return }
    if (ground) this.flung = false
    const ride = this.riding()
    if (ride) b.setVelocityX(0); else if (this.stun <= 0) b.setVelocityX(Phaser.Math.Linear(b.velocity.x, dir * this.run, ground ? .32 : !this.flung ? .2 : dir * b.velocity.x < 0 ? .07 : Math.abs(b.velocity.x) > RUN || !dir ? .008 : .1))
    if (!dir && Math.abs(b.velocity.x) < 6) b.setVelocityX(0)
    if (dir) this.face = dir
    if (this.buffer > 0 && this.coyote > 0) { b.setVelocityY(JUMP * up); if (ride) b.setVelocityX(this.boardV); this.buffer = this.coyote = 0; this.rising = true; audio.sfx.jump() }
    if (b.velocity.y * up >= 0) this.rising = false
    // Only a real jump is cut short on release; bounces keep their full height.
    if (this.rising && !held.jump && b.velocity.y * up < -120) b.setVelocityY(b.velocity.y * .82)
    if (wantThrow && this.shotCd <= 0) this.throwDisc()
    if (wantBass && this.hasBass && this.bassCd <= 0) this.rules ? this.rules.use() : this.d.power.kind === 'light' ? this.switchLight() : this.d.power.kind === 'voice' ? this.sing() : this.d.power.kind === 'paste' ? this.paste() : this.d.power.kind === 'fold' ? this.fold() : this.d.power.kind === 'dash' ? this.dash() : this.d.power.kind === 'raft' ? this.raft() : this.d.power.kind === 'cable' ? this.plug() : this.playBass()
    if (wantHelp && this.helpers.length) this.callHelper()
    p.setFlipX(this.face < 0); b.setOffset(this.face < 0 ? 8 : 7, up > 0 ? 3 : p.height - 28)
    p.setFrame(this.poseT > 0 ? this.pose : !ground ? (b.velocity.y * up < 0 ? 6 : 7) : Math.abs(b.velocity.x) > 24 && dir ? 2 + Math.floor(this.clock * 10) % 4 : Math.floor(this.clock * 1.8) % 2)
    p.setAlpha(this.inv > 0 && Math.floor(this.clock * 18) % 2 ? .35 : 1)
    if (this.d.swell && !ground && b.bottom > this.surface(p.x) + 14 || p.y > this.d.sea * T + 6 || p.y < -40 && up < 0 || this.rivers.some(r => !r.d.skin && p.x > r.d.x * T && p.x < (r.d.x + r.d.w) * T && b.bottom > r.d.water * T + 10)) this.fall()
  }
  throwDisc() {
    this.shotCd = .27; this.pose = 8; this.poseT = .14; audio.sfx.throw()
    const s = this.shots.create(this.p.x + this.face * 12, this.p.y - 2, 'vinyl') as Spr; s.setDepth(6).setVelocityX(this.face * 290); s.body.setSize(9, 9); s.setData('x', s.x)
  }
  killShot(s: Spr | null) { if (s?.active) { this.burst(s.x, s.y, 0x5a5470, 4); s.destroy() } }
  updateShots() { for (const s of this.shots.getChildren().slice() as Spr[]) { s.setFrame(Math.floor(this.clock * 20) % 2); if (Math.abs(s.x - s.getData('x')) > 270) s.destroy() } }
  burst(x: number, y: number, tint: number, n = 10) { this.bits.setParticleTint(tint); this.bits.emitParticleAt(x, y, n) }
  hurtPlayer(from: number, dmg = 1) {
    if (this.inv > 0 || this.busy || this.done) return
    this.hp -= dmg; audio.sfx.hurt(); this.cameras.main.shake(120, .006); this.inv = 1.3
    if (this.hp <= 0) return this.die()
    if (this.riding()) return // Being knocked into the sea would cost a second heart.
    if (this.hook) return
    this.stun = .22; this.p.setVelocity(this.p.x < from ? -150 : 150, -170 * this.up)
  }
  fall() {
    if (this.busy) return
    audio.sfx.splash(); this.burst(this.p.x, Math.min(this.p.y, this.d.swell ? this.surface(this.p.x) : this.d.sea * T), 0xc9f3ea, 22); this.hp--
    if (this.hp <= 0) return this.die()
    this.busy = true; this.p.setVisible(false); this.p.body.enable = false
    this.time.delayedCall(380, () => { this.placePlayer(this.safe); this.inv = 1.5; this.busy = false })
  }
  placePlayer(at: { x: number; y: number }) { this.p.body.enable = true; this.p.body.reset(at.x, at.y); this.p.setVisible(true); this.stun = 0; clearPresses(); this.rules?.placed?.() }
  die() {
    if (this.encore) {
      this.encore = false; this.hp = MAXHP; this.busy = true; this.p.setVisible(false); this.p.body.enable = false; audio.sfx.record(); this.cameras.main.flash(400, 255, 226, 160)
      this.time.delayedCall(420, () => { this.placePlayer(this.safe); this.inv = 3; this.busy = false; this.pop(this.p.x, this.p.y - 34, 'ENCORE!', '#ffe2a0') }); return
    }
    this.busy = true; this.deaths++; this.p.setVisible(false); this.p.body.enable = false; this.burst(this.p.x, this.p.y, 0xe2a12f, 24)
    this.cameras.main.fadeOut(450, 11, 18, 24)
    this.time.delayedCall(700, () => { this.hp = MAXHP; if (this.bossState === 'fight') this.resetBoss(); this.placePlayer(this.ckpt); this.inv = 1.5; this.busy = false; this.cameras.main.fadeIn(350, 11, 18, 24) })
  }

  playBass() {
    this.bassCd = 1.1; this.pose = 9; this.poseT = .45; audio.sfx.bass(); const { x, y } = this.p; this.cameras.main.shake(160, .004)
    for (const [i, c] of [0xffd98a, 0x7fd6c4, 0xe2653a].entries()) { const r = this.add.circle(x, y, 8).setStrokeStyle(3 - i, c).setDepth(8); this.tweens.add({ targets: r, radius: RING - i * 10, alpha: 0, delay: i * 70, duration: 420, ease: 'Cubic.out', onComplete: () => r.destroy() }) }
    const near = (o: { x: number; y: number }, r: number) => Phaser.Math.Distance.Between(x, y, o.x, o.y) < r
    const broken = (this.breaks.getChildren().slice() as Phaser.GameObjects.Sprite[]).filter(k => near(k, RING + 14))
    // One struck block brings down the whole connected wall.
    for (let i = 0; i < broken.length; i++) for (const k of this.breaks.getChildren() as Phaser.GameObjects.Sprite[]) if (!broken.includes(k) && Math.abs(k.x - broken[i].x) + Math.abs(k.y - broken[i].y) <= T) broken.push(k)
    if (broken.length) audio.sfx.crack()
    for (const k of broken) { this.burst(k.x, k.y, 0x9db4c2, 5); k.destroy() }
    for (const e of this.foes.slice()) if (near(e.s, RING + 6)) this.chaos(e)
    for (const r of this.rivers) if (r.st === 'rest' && near(r.head, 120)) { r.st = 'go'; r.t = .25; r.head.setFrame(1); this.burst(r.head.x, r.head.y, 0xc9f3ea, 16) }
    for (const k of this.dice) if (k.st !== 'gone' && k.on) this.bounceDie(k)
    for (const h of this.hazards.slice()) if (near(h.s, RING)) this.dropHazard(h)
    const bo = this.boss
    if (bo && near({ x: bo.s.x, y: Math.max(bo.s.y, Math.min(bo.s.y + 40, y)) }, RING + 44)) {
      if (bo.stun <= 0 && bo.guard <= 0) { bo.stun = 3.1; bo.s.setFrame(1); audio.sfx.crack(); this.pop(bo.s.x, bo.s.y - 66, 'ΕΚΤΟΣ ΡΥΘΜΟΥ!', '#ffd98a') }
      else if (bo.stun <= 0) this.pop(bo.s.x, bo.s.y - 66, 'ΚΡΑΤΑΕΙ ΡΥΘΜΟ', '#c9dcd8')
    }
  }
  // ---- two worlds ----
  setWorld(w: 0 | 1, quiet = false) {
    this.world = w
    for (const k of this.duo) { const on = k.w === w; k.s.setFrame(k.w * 2 + (on ? 0 : 1)).setAlpha(on ? 1 : .7); if (!on || !k.wall) (k.s.body as Phaser.Physics.Arcade.StaticBody).enable = on }
    if (!quiet) audio.sfx.light(w === 1)
  }
  switchLight() {
    this.bassCd = .28; this.pose = 9; this.poseT = .2; this.setWorld(this.world ? 0 : 1); const { x, y } = this.p
    const r = this.add.circle(x, y, 10).setStrokeStyle(2, this.world ? 0xffd98a : 0xc3ccd1).setDepth(8); this.tweens.add({ targets: r, radius: 260, alpha: 0, duration: 420, ease: 'Cubic.out', onComplete: () => r.destroy() })
    // The flash blinds whoever stands close.
    for (const e of this.foes) if (e.type !== 'quant' && Phaser.Math.Distance.Between(x, y, e.s.x, e.s.y) < RING) this.blind(e, 1.4)
    for (const q of this.rivers) if (q.st === 'rest' && Phaser.Math.Distance.Between(x, y, q.head.x, q.head.y) < 70) { q.st = 'go'; q.t = .3; q.head.setFrame(1); this.burst(q.head.x, q.head.y, 0xffd98a, 16) }
  }
  /** Off key on purpose: every graph turns over, tuners nearby lose it, notes in flight go back. */
  sing() {
    this.bassCd = .75; this.pose = 9; this.poseT = .3; this.setWorld(this.world ? 0 : 1, true); audio.sfx.voice(); const { x, y } = this.p
    for (let i = 0; i < 3; i++) { const r = this.add.circle(x, y - 6, 6).setStrokeStyle(2, [0xffb36b, 0x8fd6c4, 0xffd98a][i]).setDepth(8); this.tweens.add({ targets: r, radius: RING, scaleY: .7 + i * .2, alpha: 0, delay: i * 60, duration: 400, onComplete: () => r.destroy() }) }
    const near = (o: { x: number; y: number }, r: number) => Phaser.Math.Distance.Between(x, y, o.x, o.y) < r
    for (const e of this.foes.slice()) if (near(e.s, RING - 14)) this.chaos(e)
    for (const h of this.hazards.slice()) if (near(h.s, RING + 6)) { if (h.kind !== 'tone' || !this.boss) { if (h.kind !== 'back') this.dropHazard(h); continue } h.kind = 'back'; h.t = 2.5; h.s.setFrame(1) }
  }
  // ---- the cable ----
  plug() {
    if (this.near < 0) { this.bassCd = .2; audio.sfx.clink(); this.pop(this.p.x, this.p.y - 26, 'ΠΟΥΘΕΝΑ ΠΡΙΖΑ', '#c9b8dc'); return }
    const k = this.socks[this.near], p = this.p; this.hook = { i: this.near, len: Math.hypot(p.x - k.x, p.y - k.y) }; this.bassCd = .12; this.rising = false; this.buffer = 0; p.body.setAllowGravity(false); k.s.setFrame(1); audio.sfx.plug(); this.burst(k.x, k.y + 8, 0x7fff9a, 6)
  }
  unhook(jump = false) {
    const h = this.hook; if (!h) return
    this.hook = undefined; this.last = h.i; this.lastT = .5; this.socks[h.i].s.setFrame(0); const b = this.p.body; b.setAllowGravity(true); this.flung = true; this.coyote = 0; this.bassCd = .08; audio.sfx.unplug()
    if (jump) b.setVelocity(b.velocity.x, Math.max(-390, Math.min(b.velocity.y, 40) - 165))
  }
  /** A pendulum: gravity along the arc, left and right to pump, and the rope reeling to the socket's own length. */
  swing(dt: number, dir: number) {
    const h = this.hook!, k = this.socks[h.i], b = this.p.body, dx = this.p.x - k.x, dy = this.p.y - k.y, d = Math.max(8, Math.hypot(dx, dy)), ux = dx / d, uy = dy / d, tx = uy, ty = -ux
    let v = (b.velocity.x - k.vx) * tx + b.velocity.y * ty; v += (900 * ty + dir * 260 * Math.max(0, uy)) * dt; v *= 1 - .22 * dt
    if (uy < .12 && v * ux > 0) v *= .8 // Not over the top.
    v = Phaser.Math.Clamp(v, -310, 310); h.len += Phaser.Math.Clamp(k.len - h.len, -210 * dt, 120 * dt); const pull = Phaser.Math.Clamp((h.len - d) * 14, -260, 260)
    b.setVelocity(tx * v + ux * pull + k.vx, ty * v + uy * pull)
  }
  updateCables(dt: number) {
    const p = this.p, r = this.ropes; this.lastT -= dt; this.kick -= dt; this.near = -1; let best = 1e9
    this.socks.forEach((k, i) => {
      if (k.sway) { const x = this.d.sockets![i][0] * T + Math.sin(this.clock * 1.1 + i) * k.sway; k.vx = dt > 0 ? (x - k.x) / dt : 0; k.x = x; k.s.x = x }
      if (Math.abs(k.x - p.x) > 520) return
      r.lineStyle(1, 0x6a6478, .7).lineBetween(k.x, k.y - 12, k.x, k.y - 150)
      if (this.hook || !this.hasBass || i === this.last && this.lastT > 0) return
      const d = Math.hypot(k.x - p.x, k.y - p.y), side = (k.x - p.x) * this.face; if (d > 146 || k.y > p.y - 14) return
      const score = d + (side < -8 ? 70 : 0); if (score < best) { best = score; this.near = i }
    })
    if (this.near >= 0 && !this.busy) { const k = this.socks[this.near], a = .5 + .4 * Math.sin(this.clock * 9); r.lineStyle(2, 0x7fff9a, a).strokeCircle(k.x, k.y + 1, 17).lineStyle(1, 0x7fff9a, .25).lineBetween(p.x, p.y - 8, k.x, k.y + 8) }
    if (this.hook) { const k = this.socks[this.hook.i], x = p.x + this.face * 3, y = p.y - 12; r.lineStyle(3, 0x2a1018).lineBetween(k.x, k.y + 8, x, y).lineStyle(2, 0xe24a5a).lineBetween(k.x, k.y + 8, x, y) }
    const v = this.raven, q = this.d.raven?.at
    if (v && q) {
      const [gx, gy] = [q[v.i][0] * T, q[v.i][1] * T - 12]; v.t = Math.min(1, v.t + dt / 1.1)
      v.s.setPosition(Phaser.Math.Linear(v.from[0], gx, v.t), Phaser.Math.Linear(v.from[1], gy, v.t) - Math.sin(v.t * Math.PI) * 46).setFlipX(v.t < 1 ? gx < v.from[0] : p.x < v.s.x).setFrame(v.t < 1 ? Math.floor(this.clock * 9) % 2 : this.lit && this.clock % 1.4 < .4 ? 2 : 0)
      if (v.t === 1 && !this.lit && !this.busy && Math.hypot(p.x - gx, p.y - gy) < 46) { if (v.i < q.length - 1) { audio.sfx.caw(); v.from = [gx, gy]; v.i++; v.t = 0 } else { this.lit = true; audio.sfx.voice(); this.pop(gx, gy - 24, 'ΕΝΤΑΞΕΙ, ΤΡΑΓΟΥΔΑΩ', '#ffe2a0'); this.burst(gx, gy, 0xffe2a0, 18) } }
    }
  }
  // ---- the sea ----
  /** Where the water is at x, now. */
  surface(x: number) {
    const w = this.d.swell!, L = this.loud * this.loud * (3 - 2 * this.loud), amp = (.12 + .5 * L) * T
    return Phaser.Math.Linear(w.calm, w.loud, L) * T + (Math.sin(x / 62 - this.clock * 1.9) * .7 + Math.sin(x / 27 + this.clock * 2.6) * .3) * amp
  }
  riding() { const s = this.board, b = this.p.body; return !!s?.active && (b.touching.down || b.blocked.down) && Math.abs(b.bottom - s.body.top) < 8 && Math.abs(s.x - this.p.x) < 32 }
  /** Rock in the way of a rider at x: land, or a roof too low to pass under. */
  shoal(x: number) { const y = this.surface(x); return x < 8 || this.d.solids.some(([sx, sy, sw, sh]) => x > sx * T && x < (sx + sw) * T && y > sy * T - 4 && y - 32 < (sy + sh) * T) }
  raft() {
    const p = this.p, dry = p.body.blocked.down && !this.riding(), x0 = p.x + (dry ? this.face * 30 : p.body.velocity.x * .12)
    let x = NaN; for (let k = 0; k <= 80 && isNaN(x); k += 8) for (const q of [x0 + this.face * k, ...dry ? [] : [x0 - this.face * k]]) if (isNaN(x) && !this.shoal(q - 25) && !this.shoal(q + 25) && !this.shoal(q)) x = q
    if (isNaN(x)) { this.bassCd = .3; audio.sfx.clink(); this.pop(p.x, p.y - 26, 'ΟΥΤΕ ΣΤΑΓΟΝΑ', '#c9dcd8'); return }
    this.bassCd = .6; this.pose = 9; this.poseT = .2; audio.sfx.raft(); this.sink()
    const y = this.surface(x), s = this.physics.add.sprite(x, y + 4, 'board', 0).setDepth(5.5) as Spr; s.body.setSize(48, 8).setOffset(1, 2); this.platform(s); this.physics.add.collider(p, s); this.board = s; this.boardV = 0; this.boardY = y; this.burst(x, y, 0xc9f3ea, 12)
  }
  sink() { const s = this.board; if (!s) return; this.board = undefined; this.burst(s.x, s.y, 0xa8743e, 8); s.destroy() }
  updateSea(dt: number) {
    const p = this.p, cam = this.cameras.main, sx = cam.scrollX, over = this.bossState === 'won' || this.done, want = over ? .1 : audio.isLoud(this.beat.bar) ? 1 : 0, was = this.loud
    this.loud = Phaser.Math.Clamp(this.loud + Math.sign(want - this.loud) * Math.min(Math.abs(want - this.loud), dt / 1.4), 0, 1); if (was === 0 && this.loud > 0 && !over) cam.flash(320, 120, 140, 150)
    const s = this.board
    if (s) {
      const ride = this.riding(), dir = ride && !this.busy && this.stun <= 0 ? (held.right ? 1 : 0) - (held.left ? 1 : 0) : 0, step = Math.max(this.game.loop.delta / 1000, dt, 1 / 60), pull = Math.min(7, .25 / step)
      this.boardV = Phaser.Math.Linear(this.boardV, dir * 172, Math.min(1, dt * (dir ? 5 : 2.4))); const way = Math.sign(this.boardV); if (way && this.shoal(s.x + this.boardV * dt * 2 + way * 25)) this.boardV = 0
      const y = this.surface(s.x) + 1; s.body.setVelocity(this.boardV, Phaser.Math.Clamp((y - this.boardY) / step + (y - s.y) * pull, -300, 300)); this.boardY = y; s.setAngle(Phaser.Math.Clamp((this.surface(s.x + 20) - this.surface(s.x - 20)) * .7, -9, 9))
      if (Math.abs(this.boardV) > 60) this.burst(s.x - way * 24, s.y, 0xc9f3ea, 1)
      if (this.shoal(s.x)) { this.pop(s.x, s.y - 30, 'ΕΚΛΕΙΣΕ!', '#e2653a'); this.sink() } else if (Math.abs(s.x - p.x) > 700) this.sink()
    }
    for (const k of this.pickups) if (k.kind === 'soul') { k.y = this.surface(k.s.x) - 10; k.s.setFrame(Math.floor(this.clock * 4 + k.i) % 2) }
    if (this.npc?.active && !this.d.solids.some(([x, , w]) => this.npc!.x > x * T && this.npc!.x < (x + w) * T)) { this.ferry ??= this.add.image(0, 0, 'board').setDepth(3.9); const y = this.surface(this.npc.x); this.ferry.setPosition(this.npc.x, y).setAlpha(this.npc.alpha); this.npc.y = y - 24 }

    // The water itself, with static on the crests when it is loud.
    const g = this.seaG.clear(), bottom = cam.scrollY + 274, L = this.loud, deep = Phaser.Display.Color.GetColor(18 + 8 * L, 44 + 6 * L, 58 - 2 * L)
    for (let x = Math.floor(sx / 4) * 4; x < sx + 484; x += 4) { const y = Math.round(this.surface(x)); if (y > bottom) continue; g.fillStyle(deep, .9).fillRect(x, y, 4, bottom - y).fillStyle(0x3c6a76, .8).fillRect(x, y + 2, 4, 5).fillStyle(0xc9e6e2, 1).fillRect(x, y, 4, 2); if (hash2(x + Math.floor(this.clock * 14) * 7) < L * .34) g.fillStyle(0xffffff, .85).fillRect(x + 1, y - 3 - hash2(x) * 9, 3, 1); if ((x / 4 + Math.floor(this.clock * 5)) % 9 === 0) g.fillStyle(0x5a8a94, .5).fillRect(x, y + 16 + hash2(x) * 40, 10, 1) }
    const r = this.ropes
    for (const [x, y0, y1, ph] of this.d.tears ?? []) {
      const X = x * T; if (X < sx - 20 || X > sx + 500) continue
      const t = (this.clock / 1.9 + ph) % 1, k = Phaser.Math.Clamp((t - .25) / .5, 0, 1), y = (y0 + (y1 - y0) * k * k) * T, size = t < .25 ? 2 + t * 16 : 6
      if (t < .75) { r.fillStyle(0x6aa8d8).fillCircle(X, y, size).fillTriangle(X - size + 1, y - 2, X + size - 1, y - 2, X, y - size * 2.2).fillStyle(0xd8ecff).fillRect(X - 2, y - 2, 2, 3) } else r.lineStyle(2, 0x6aa8d8, 1 - (t - .75) * 4).strokeEllipse(X, y1 * T, (t - .75) * 130, 6)
      if (k > 0 && t < .75 && Math.abs(p.x - X) < 11 && Math.abs(p.y - y) < 18) this.hurtPlayer(X)
    }
    if (this.d.shades) {
      const z = this.d.shades, here = p.x > z.x0 * T && p.x < z.x1 * T; if (!here || this.busy) this.trail = []; else this.trail.push({ t: this.clock, x: p.x, y: p.y, f: Number(p.frame.name), l: p.flipX })
      this.shades.forEach((o, i) => { const at = this.trail.filter(q => q.t <= this.clock - .9 * (i + 1)).pop(); o.setVisible(!!at); if (!at) return; o.setPosition(at.x, at.y).setFrame(at.f).setFlipX(at.l); if (Math.abs(p.body.velocity.x) > 40 && Math.abs(at.x - p.x) < 11 && Math.abs(at.y - p.y) < 20) this.hurtPlayer(at.x) })
      this.trail = this.trail.filter(q => q.t > this.clock - 2.4)
    }
  }
  // ---- dance ----
  /** Seconds to the nearest quarter note as it is heard. */
  offBeat() { const q = audio.EIGHTH * 2, t = ((this.beat.step % 2) * audio.EIGHTH + this.beat.acc - .06 + q) % q; return Math.min(t, q - t) }
  dash() {
    const on = this.offBeat() < .11; if (this.dashes <= 0) return
    this.dashes = on ? 1 : 0; this.bassCd = on ? .24 : .45; this.dashT = .2; this.hitBoss = false; this.rising = false; this.inv = Math.max(this.inv, .3); this.stun = 0; audio.sfx.dash(on)
    this.p.body.setAllowGravity(false).setVelocity(this.face * 370, 0); this.heat = Math.min(1, this.heat + (on ? .24 : .07))
    if (on) { this.tunes++; if (this.tunes <= 97) this.pop(this.p.x, this.p.y - 26, '#' + this.tunes + (this.tunes % 4 === 1 ? ' ΤΟ ΚΑΛΥΤΕΡΟ ΟΛΩΝ!' : ''), ['#ff8ad0', '#ffd98a', '#7fe8e0'][this.tunes % 3]) }
    if (this.heat >= 1 && !this.lit) { this.lit = true; if (this.d.heat) { audio.sfx.record(); this.pop(this.p.x, this.p.y - 44, 'ΑΝΑΨΕ ΤΟ ΕΡΓΟΣΤΑΣΙΟ!', '#ffe2a0') } }
  }
  dashing(dt: number) {
    const p = this.p, b = p.body, boss = this.boss; this.dashT -= dt; b.setVelocity(this.face * 370, 0); this.burst(p.x - this.face * 8, p.y + Phaser.Math.Between(-8, 8), [0xff8ad0, 0xffd98a, 0x7fe8e0][Math.floor(this.clock * 30) % 3], 1)
    const near = (this.breaks.getChildren().slice() as Phaser.GameObjects.Sprite[]).filter(k => Math.abs(k.x - p.x) < 30 && Math.abs(k.y - p.y) < 30)
    for (let i = 0; i < near.length; i++) for (const k of this.breaks.getChildren() as Phaser.GameObjects.Sprite[]) if (!near.includes(k) && Math.abs(k.x - near[i].x) + Math.abs(k.y - near[i].y) <= T) near.push(k)
    if (near.length) audio.sfx.crack(); for (const k of near) { this.burst(k.x, k.y, 0xc8bcc8, 5); k.destroy() }
    for (const e of this.foes.slice()) if (Math.abs(e.s.x - p.x) < 22 && Math.abs(e.s.y - p.y) < 24) this.chaos(e)
    if (boss && this.d.boss.kind === 'press' && this.slam.st === 'down' && !this.hitBoss && this.physics.overlap(p, boss.s)) { this.hitBoss = true; const n = this.dashes ? 4 : 2; boss.hp = Math.max(0, boss.hp - n); boss.hurt = .14; audio.sfx.crack(); this.pop(boss.s.x, boss.s.y - 50, n > 2 ? 'ΣΤΟ BEAT!' : 'ΧΟΡΕΨΕ!', '#ff8ad0'); this.nextAct() }
    if (this.dashT <= 0) { b.setAllowGravity(true); b.setVelocityX(this.face * 150) }
  }
  /** How far a piston is out, 0 to 1. */
  piston(beat: number) { const t = ((this.beat.step - beat + 8) % 8) + this.beat.acc / audio.EIGHTH; return t < .35 ? t / .35 : t < 1.8 ? 1 : t < 3.6 ? 1 - (t - 1.8) / 1.8 : 0 }
  updatePlant(dt: number) {
    const g = this.ropes, p = this.p, b = p.body, cam = this.cameras.main, sx = cam.scrollX, on = (x: number) => x > sx - 60 && x < sx + 540, ground = b.blocked.down || b.touching.down
    this.foldG.clear(); this.heat = Math.max(0, this.heat - dt * .03); if (this.dashT <= 0 && !b.allowGravity && b.enable) b.setAllowGravity(true)
    for (const k of this.d.presses ?? []) {
      const x = k.x * T; if (!on(x)) continue
      const e = this.piston(k.beat), y0 = k.y0 * T, tip = y0 + 18 + (k.y1 * T - y0 - 18) * e, t = ((this.beat.step - k.beat + 8) % 8) + this.beat.acc / audio.EIGHTH, sh = t > 6.6 ? Math.sin(this.clock * 70) * 1.5 : 0
      g.fillStyle(0x3a3440).fillRect(x - 26, cam.scrollY - 4, 52, Math.max(0, y0 - cam.scrollY + 4)).fillStyle(0x6a5e6c).fillRect(x - 26, y0 - 8, 52, 8).fillStyle(0x9a90a0).fillRect(x - 6, y0, 12, tip - y0 - 16).fillStyle(0xc8bcc8).fillRect(x - 6, y0, 3, tip - y0 - 16)
      g.fillStyle(0x54485a).fillRect(x - 20 + sh, tip - 18, 40, 18).fillStyle(0x8a7e90).fillRect(x - 20 + sh, tip - 18, 40, 3).fillStyle(0xffc03a); for (let i = 0; i < 4; i++) g.fillRect(x - 18 + i * 10 + sh, tip - 5, 5, 5)
      if (t < dt / audio.EIGHTH + .01 && Math.abs(x - p.x) < 260) audio.sfx.slam()
      if (e > .25 && t < 2 && b.enable && b.right > x - 18 && b.left < x + 18 && b.top < tip - 2 && b.bottom > tip - 16) this.hurtPlayer(x)
    }
    for (const k of this.d.belts ?? []) {
      const x0 = k.x * T, w = k.w * T, y = k.y * T; if (ground && this.dashT <= 0 && !this.busy && Math.abs(b.bottom - y) < 4 && p.x > x0 && p.x < x0 + w) p.x += k.v * dt
      if (x0 > sx + 480 || x0 + w < sx) continue
      if (k.crowd) { for (let i = 0; i < w / 14; i++) { const x = x0 + 7 + i * 14, u = Math.sin(this.clock * 7 + i * 1.7) * 2, c = [0xe24a8a, 0x4a9ad0, 0xffd98a, 0x7fd6c4, 0xe2653a][i % 5]; g.fillStyle(c).fillRect(x - 5, y + 20, 11, 34).fillStyle([0xc8906a, 0x6a4230, 0xe8c0a0][i % 3]).fillCircle(x, y + 15 + u, 5).fillRect(x - 6, y + 2 + u, 3, 17).fillRect(x + 4, y + 2 - u, 3, 17) } continue }
      g.fillStyle(0x2a2230).fillRect(x0, y, w, 6); for (let v = ((this.clock * k.v) % 16 + 16) % 16; v < w; v += 16) g.fillStyle(0xc8bcc8).fillRect(x0 + v, y + 1, 6, 2); for (let v = 8; v < w; v += 24) g.fillStyle(0x8a7e90).fillCircle(x0 + v, y + 9, 4).fillStyle(0x2a2230).fillCircle(x0 + v, y + 9, 1.5)
    }
    const step = Math.max(this.game.loop.delta / 1000, dt, 1 / 60), pull = Math.min(7, .25 / step), q = (this.beat.bar * 8 + Math.max(0, this.beat.step)) / 2, tick = Math.floor(q), fr = Math.min(1, ((q - tick) * 2 + this.beat.acc / audio.EIGHTH) / 1.2), ease = tick - 1 + fr * fr * (3 - 2 * fr)
    for (const k of this.spokes) {
      const a = ease * Math.PI / 8 + k.i * Math.PI * 2 / k.w.n, x = (k.w.x + Math.cos(a) * k.w.r) * T, y = (k.w.y + Math.sin(a) * k.w.r) * T + 5
      if (isNaN(k.x)) { k.s.body.reset(x, y) } else k.s.body.setVelocity(Phaser.Math.Clamp((x - k.x) / step + (x - k.s.x) * pull, -300, 300), Phaser.Math.Clamp((y - k.y) / step + (y - k.s.y) * pull, -300, 300)); k.x = x; k.y = y
      if (on(x)) g.lineStyle(4, 0x7a5a2a).lineBetween(k.w.x * T, k.w.y * T, k.s.x, k.s.y)
    }
    // Lights: the floor answers the beat, and the beams grow with the heat.
    const h = this.heat, G = this.glow.clear(), pulse = 1 - Math.min(1, ((this.beat.step % 2) + this.beat.acc / audio.EIGHTH) / 2); if (h < .12) return
    const C = [0xff3aa0, 0x3ad0ff, 0xffc03a, 0x8a5aff]
    for (let i = 0; i < 4; i++) { const x = 60 + i * 120, a = Math.sin(this.clock * .9 + i * 1.6) * 110; G.fillStyle(C[(i + this.beat.bar) % 4], h * (.05 + .07 * pulse)).fillTriangle(x, -10, x + a - 34, 270, x + a + 34, 270) }
    for (const [x, y, w] of this.d.solids) for (let i = 0; i < w; i += 2) { const X = (x + i) * T - sx, Y = y * T - cam.scrollY; if (X > -32 && X < 480) G.fillStyle(C[(i / 2 + this.beat.step) & 3], h * (.18 + .5 * pulse)).fillRect(X + 1, Y, Math.min(30, (w - i) * T - 2), 5) }
  }
  // ---- folds ----
  /** The crease within reach, and where it leads. */
  crease() {
    const x = this.p.x / T, y = this.p.body.bottom / T; let best: { from: [number, number]; to: [number, number] } | undefined, d = 1.4
    for (const f of this.d.folds ?? []) for (const [from, to] of [[f.a, f.b], [f.b, f.a]]) { const k = Math.abs(from[0] - x); if (k < d && y > from[1] - 5.6 && y < from[1] + 5) { d = k; best = { from, to } } }
    return best
  }
  /** Joins two creases: same height above the floor, same speed. Elsewhere it only startles whoever is close. */
  fold() {
    this.pose = 9; this.poseT = .2; audio.sfx.fold(); const c = this.crease(), b = this.p.body
    if (!c) { this.bassCd = .6; for (const e of this.foes) if (Math.hypot(e.s.x - this.p.x, e.s.y - this.p.y) < 60) this.blind(e, 2); return }
    this.bassCd = .3; const vx = b.velocity.x, vy = b.velocity.y, up = Math.min(0, b.bottom - c.from[1] * T), half = b.bottom - this.p.y; this.crushFoot(c)
    b.reset(c.to[0] * T, c.to[1] * T + up - half - .5); this.p.setVelocity(vx, vy); this.foldT = .26; this.inv = Math.max(this.inv, .35); this.cameras.main.centerOn(this.p.x, this.p.y)
  }
  updateFolds(dt: number) {
    const g = this.foldG.clear(), cam = this.cameras.main.worldView, near = this.hasBass ? this.crease() : undefined, on = (x: number) => x > cam.x - 30 && x < cam.right + 30
    for (const f of this.d.folds ?? []) for (const [x, y] of [f.a, f.b]) {
      if (!on(x * T)) continue; const lit = !!near && (near.from === f.a || near.from === f.b), land = this.d.solids.concat(this.d.slabs.map(o => [o[0], o[1], o[2], 1] as [number, number, number, number])).some(o => o[1] === y && x >= o[0] && x < o[0] + o[2]), y1 = (land ? y : y + 4.5) * T
      for (let v = (y - 5.6) * T; v < y1; v += 10) g.fillStyle(lit ? 0xff5a3a : 0xc23030, lit ? .7 + .3 * Math.sin(this.clock * 14) : .75).fillRect(x * T - 1, v, lit ? 3 : 2, 6)
      g.fillStyle(0xfff4d0, lit ? .22 : .1).fillRect(x * T - 9, (y - 5.6) * T, 9, y1 - (y - 5.6) * T)
    }
    for (const o of this.ghosts) {
      const dx = Math.max(o.x - this.p.x, this.p.x - o.x - o.w, 0), dy = Math.abs(o.y - this.p.body.bottom)
      if (!o.gone && dx < 26 && dy < 44) { o.gone = true; audio.sfx.rub(); this.pop(o.x + o.w / 2, o.y - 14, 'ΜΟΝΟ ΣΤΟΝ ΧΑΡΤΗ', '#c23030') } else if (o.gone && dx > 420) o.gone = false
      o.a = Phaser.Math.Clamp(o.a + (o.gone ? -dt * 4 : dt * 2), 0, 1); if (o.a <= 0 || !on(o.x) && !on(o.x + o.w)) continue
      for (let v = 0; v < o.w; v += 8) g.fillStyle(0x5a3a4a, o.a).fillRect(o.x + v, o.y, 5, 1).fillRect(o.x + v, o.y + 8, 5, 1); g.fillRect(o.x, o.y, 1, 3).fillRect(o.x, o.y + 6, 1, 3).fillRect(o.x + o.w, o.y, 1, 3).fillRect(o.x + o.w, o.y + 6, 1, 3)
    }
    this.foldTop.clear(); if (this.foldT <= 0) return
    this.foldT -= dt; const w = 240 * Math.max(0, this.foldT / .26); this.foldTop.fillStyle(0xf4e4b8).fillRect(0, 0, w, 270).fillStyle(0xe4cc94).fillRect(480 - w, 0, w, 270).fillStyle(0xc23030).fillRect(w - 2, 0, 2, 270).fillRect(480 - w, 0, 2, 270)
  }
  // ---- pages ----
  onLeaf() { const b = this.p.body; return this.leaves.some(l => Math.abs(b.bottom - l.s.body.top) < 5 && Math.abs(l.s.x - b.center.x) < 32) }
  /** In the air the page lands underfoot; on the ground it becomes a step ahead. */
  paste() {
    const b = this.p.body, ground = b.blocked.down || b.touching.down; if (this.pagesLeft <= 0) { this.bassCd = .2; audio.sfx.clink(); return }
    this.pagesLeft--; this.bassCd = .22; this.pose = 9; this.poseT = .2; audio.sfx.paste()
    this.addLeaf(ground ? this.p.x + this.face * 36 : this.p.x, ground ? b.bottom - 30 : b.bottom + 3, 6)
  }
  addLeaf(x: number, top: number, t: number) {
    while (this.leaves.length >= 2) this.dropLeaf(this.leaves[0])
    const s = this.leafGroup.create(x, top + 5, 'leaf', 0) as Spr; s.setDepth(3); s.body.setSize(50, 7).setOffset(1, 2); this.platform(s); s.setScale(.3, 1); this.tweens.add({ targets: s, scaleX: 1, duration: 80 }); this.leaves.push({ s, t })
    // A page dropped on a bug fixes it.
    for (const e of this.foes.slice()) if (Math.abs(e.s.x - x) < 34 && Math.abs(e.s.y - top) < 20) this.chaos(e)
  }
  dropLeaf(l: { s: Spr; t: number }) { this.burst(l.s.x, l.s.y, 0xfffaf0, 6); l.s.destroy(); this.leaves = this.leaves.filter(o => o !== l) }
  /** Draws one vertical beam down to the first page in its way, and burns the player inside it. */
  beam(x: number, y0: number, y1: number, hot: boolean) {
    const g = this.ropes, b = this.p.body; for (const l of this.leaves) if (Math.abs(l.s.x - x) < 26 && l.s.body.top > y0) y1 = Math.min(y1, l.s.body.top)
    if (!hot) { g.lineStyle(1, 0xff5a8a, .35 + .25 * Math.sin(this.clock * 30)).lineBetween(x, y0, x, y1); return }
    g.fillStyle(0xff5a8a, .35).fillRect(x - 4, y0, 8, y1 - y0).fillStyle(0xffe0ea).fillRect(x - 1, y0, 2, y1 - y0).fillStyle(0xff5a8a).fillRect(x - 6, y1 - 2, 12, 2)
    if (b.enable && b.right > x - 3 && b.left < x + 3 && b.bottom > y0 && b.top < y1 - 1) { if (this.inv <= 0 && !this.busy) audio.sfx.zap(); this.hurtPlayer(x) }
  }
  updatePages(dt: number) {
    const p = this.p, b = p.body, ground = b.blocked.down || b.touching.down
    for (const l of this.leaves.slice()) { l.t -= dt; if (l.t < 1.2) l.s.setFrame(1).setAlpha(.6 + .4 * Math.sin(this.clock * 26)); if (l.t <= 0) this.dropLeaf(l) }
    if (ground && this.bassCd < .1 && !this.onLeaf()) this.pagesLeft = 2
    for (const k of this.windows) {
      k.t -= dt; if (k.st === 'closing') { k.s.x += Math.sin(this.clock * 60) * .4; if (k.t <= 0) { k.st = 'gone'; k.t = 1.7; k.s.setVisible(false); k.s.body.enable = false; this.burst(k.s.x, k.s.y, 0xe8eef2, 10) } }
      else if (k.st === 'gone' && k.t <= 0) { k.st = 'open'; k.s.setFrame(0).setVisible(true); k.s.body.enable = true }
    }
    for (const l of this.d.lasers ?? []) { const c = this.clock / 1.15, on = l.beat === undefined || Math.floor(c) % 2 === l.beat; if (Math.abs(l.x * T - p.x) < 520) this.beam(l.x * T, l.y0 * T, l.y1 * T, on) }
    this.doorT -= dt; for (const o of this.d.doors ?? []) if (o.to && ground && this.doorT <= 0 && Math.abs(p.x - o.x * T) < 12 && Math.abs(b.bottom - o.y * T) < 6) { this.doorT = 1; audio.sfx.check(); this.cameras.main.flash(260, 232, 246, 255); b.reset(o.to[0] * T, o.to[1] * T - 16) }
    const q = this.d.piano; if (!q) return
    const i = ground && Math.abs(b.bottom - q.y * T) < 5 ? Math.floor((b.center.x / T - q.x) / (q.step ?? 1)) : -1
    if (i !== this.keyNow && i >= 0 && i < q.n) { audio.sfx.key(i); const n = this.keysDown.size; this.keysDown.add(i); if (n < q.n && this.keysDown.size === q.n) { audio.sfx.record(); this.pop(p.x, p.y - 30, q.step ? 'ΚΑΙ ΤΑ ΕΠΤΑ!' : 'ΘΥΜΗΘΗΚΕ!', '#ffe2a0') } }
    this.keyNow = i; this.keyDraw.clear(); const auto = Math.floor(this.clock * 3.2)
    if (q.step) { for (let k = 0; k < q.n; k++) { const x = (q.x + (k + .5) * q.step) * T, y = q.y * T, h = k === q.n - 1 ? 26 : 18, d = this.keysDown.has(k), z = Math.sin(this.clock * 9 + k) > 0 ? 1 : 0; this.keyDraw.fillStyle(0xf8f0dc).fillRect(x - 3, y - h, 6, h).fillStyle(0xd8c8a8).fillRect(x + 1, y - h, 2, h).fillStyle(0x5a3a4a).fillRect(x, y - h - 3, 1, 3); if (d) this.keyDraw.fillStyle(0xffd98a, .25).fillCircle(x, y - h - 6, 11).fillStyle(0xff9a4a).fillRect(x - 2, y - h - 8 - z, 5, 6 + z).fillStyle(0xfff0c0).fillRect(x - 1, y - h - 6, 3, 4) } return }
    for (let k = 0; k < q.n; k++) { const x = (q.x + k) * T, y = q.y * T, d = this.keysDown.has(k); this.keyDraw.fillStyle(k === i ? 0xffb36b : d ? 0xffe2a0 : (auto * 5) % q.n === k ? 0xcfe6f0 : 0xfffaf0).fillRect(x, y, T - 1, 14).fillStyle(0x15151c).fillRect(x + T - 1, y, 1, 14); if (k % 7 !== 2 && k % 7 !== 6) this.keyDraw.fillRect(x + 12, y, 6, 8) }
  }
  /** Height of platform i on its graph, in tiles above the axis, before the voice turns it. */
  graph(c: NonNullable<StageData['curves']>[0], i: number) {
    const t = this.clock * (c.speed ?? 0)
    switch (c.kind) {
      case 'line': return -c.amp * i / (c.n - 1)
      case 'sine': return c.amp * Math.sin((c.k ?? 1) * i + t)
      case 'beat': return c.amp * Math.max(0, Math.sin(t + i * .5)) ** 2
      case 'flat': return -c.amp
      case 'steps': return -c.amp * [0, 1, 0, -1][i % 4]
    }
  }
  updateCurves(dt: number) {
    this.turn = Phaser.Math.Clamp(this.turn + (this.world ? dt : -dt) / .8, 0, 1); const m = Math.cos(this.turn * Math.PI), step = Math.max(this.game.loop.delta / 1000, dt, 1 / 60), pull = Math.min(7, .25 / step)
    for (const k of this.plates) { const y = (k.c.y - this.graph(k.c, k.i) * m) * T + 5; k.s.body.setVelocity(0, Phaser.Math.Clamp((y - (k.y ?? y)) / step + (y - k.s.y) * pull, -330, 330)); k.y = y; k.s.setFrame(this.world) }
    for (const k of this.kegs) { k.t -= dt; k.s.setFrame(k.t > 0 ? 1 : 0) }
    for (const c of this.d.curves ?? []) {
      const x0 = (c.x - 1.6) * T, x1 = (c.x + (c.n - 1) * c.gap + 1.6) * T, sx = this.cameras.main.scrollX; if (x1 < sx || x0 > sx + 480) continue
      this.ropes.lineStyle(1, 0xd8efe2, .3).lineBetween(x0, c.y * T + 5, x1, c.y * T + 5)
      if (c.kind === 'flat') { this.ropes.lineBetween(c.x * T, (c.y - c.amp) * T, c.x * T, (c.y + c.amp) * T); continue }
      for (let x = x0; x < x1; x += 6) { const at = (v: number) => (c.kind === 'steps' ? c.y + c.amp * Math.sin((v / T - c.x) / c.gap * Math.PI / 2) * m : c.y - this.graph(c, (v / T - c.x) / c.gap) * m) * T + 5; this.ropes.lineStyle(1, this.world ? 0xffb36b : 0x8fd6c4, .8).lineBetween(x, at(x), x + 4, at(x + 4)) }
    }
  }
  blind(e: Foe, t: number) { e.blind = t; e.s.setVelocity(0, 0); this.pop(e.s.x, e.s.y - 18, '?!', '#fff6d0') }
  updateWorlds(dt: number) {
    // A wall never closes on the player: it turns solid once they have stepped out of it.
    const b = this.p.body
    for (const k of this.duo) if (k.wall && k.w === this.world) { const w = k.s.body as Phaser.Physics.Arcade.StaticBody; if (!w.enable && !(b.right > w.left && b.left < w.right && b.bottom > w.top && b.top < w.bottom)) w.enable = true }
    for (const g of this.gusts) {
      g.o.tilePositionY += dt * (this.world ? 240 : 20); g.o.setAlpha(this.world ? .55 : .1)
      if (this.world && !this.busy && b.center.x > g.x && b.center.x < g.x + g.w && b.bottom > g.y && b.top < g.y + g.h) { b.setVelocityY(Phaser.Math.Linear(b.velocity.y, -215, .13)); this.rising = false }
    }
    this.ropes.clear(); this.rules?.update(dt); this.updateCurves(dt); if (this.d.folds) this.updateFolds(dt); if (this.d.power.kind === 'dash') this.updatePlant(dt); if (this.d.swell) this.updateSea(dt); if (this.d.sockets) this.updateCables(dt); if (this.d.power.kind === 'paste' || this.leaves.length || this.windows.length) this.updatePages(dt)
    for (const k of this.pans) {
      // Discs that reach the left rope slide down onto the pan.
      for (const s of this.shots.getChildren().slice() as Spr[]) if (Math.abs(s.x - k.L.x) < 16 && s.y < k.L.y + 4 && s.y > k.L.y - 130 && Math.abs(this.p.x - k.L.x) > 30) { this.killShot(s); k.weight = Math.min(4, k.weight + 1); k.rest = 3.5; audio.sfx.clink() }
      if ((k.rest -= dt) < 0) k.weight = Math.max(0, k.weight - dt * 1.2)
      const goal = k.weight / 4 * k.d.range * T, y0 = k.d.y * T + 6
      for (const [s, y] of [[k.L, y0 + goal], [k.R, y0 - goal]] as const) { const gap = y - s.y; s.body.setVelocity(0, Math.abs(gap) < 1 ? 0 : Phaser.Math.Clamp(gap * 5, -70, 70)) }
      const top = (k.d.y - k.d.range - 3.4) * T, tilt = goal * .25, mx = (k.L.x + k.R.x) / 2
      this.ropes.lineStyle(3, 0xd5a84a).lineBetween(k.L.x, top + tilt, mx, top).lineBetween(mx, top, k.R.x, top - tilt).lineStyle(1, 0x8a94a0)
      for (const [s, t] of [[k.L, top + tilt], [k.R, top - tilt]] as const) this.ropes.lineBetween(s.x, t, s.x - 22, s.y).lineBetween(s.x, t, s.x + 22, s.y)
      for (let i = 0; i < Math.round(k.weight); i++) this.ropes.fillStyle(0x15151c).fillRect(k.L.x - 6, k.L.y - 8 - i * 3, 12, 2)
    }
    for (const r of this.rivers) if (r.d.skin === 'lift') this.ropes.lineStyle(2, 0x6a6076).lineBetween(r.head.x - 20, -40, r.head.x - 20, r.head.y).lineBetween(r.head.x + 20, -40, r.head.x + 20, r.head.y)
    if (this.tone) { const goal = this.world ? .15 : -.8; if (Math.abs(goal - this.toneNow) > .01) { this.toneNow = Phaser.Math.Linear(this.toneNow, goal, Math.min(1, dt * 9)); this.tone.reset(); this.tone.saturate(this.toneNow) } }
  }

  // ---- helpers from finished stages ----
  callHelper() {
    const h = this.helpers.shift()!, cam = this.cameras.main, seen = this.foes.filter(e => cam.worldView.contains(e.s.x, e.s.y))
    this.hudHelp.setVisible(this.helpers.length > 0).setText(this.helpers.length ? 'V: ' + this.helpers[0].assist : ''); if (!this.helpers.length) document.getElementById('pad')?.classList.remove('helper')
    ready(this, h); const g = this.add.sprite(this.p.x - this.face * 26, this.p.y - 6, h.skin.npc, 0).setDepth(7).setAlpha(0).setFlipX(this.face < 0); this.tweens.add({ targets: g, alpha: 1, duration: 200, hold: 900, yoyo: true, onComplete: () => g.destroy() })
    cam.flash(260, 255, 226, 160); this.pop(this.p.x, this.p.y - 34, h.assist, '#ffe2a0'); this.inv = 4; for (const o of this.hazards.slice()) this.dropHazard(o)
    if (h.mod) h.mod.help(this, seen)
    else if (h.power.kind === 'cable') { audio.sfx.plug(); this.encore = true; this.hp = Math.min(MAXHP, this.hp + 1); for (const e of seen) this.blind(e, 3) }
    else if (h.power.kind === 'raft') { audio.sfx.heart(); this.hp = MAXHP; this.inv = 6; for (const e of seen) this.blind(e, 3) }
    else if (h.power.kind === 'dash') { audio.sfx.dash(true); this.inv = 7; for (const e of seen) this.chaos(e); if (this.boss && this.bossState === 'fight') { this.boss.hp = Math.max(1, this.boss.hp - 4); this.boss.hurt = .12; this.nextAct() } }
    else if (h.power.kind === 'fold') {
      // The next checkpoint, once the stage's own power is in hand; in a boss fight, a crease through the boss.
      audio.sfx.fold(); this.foldT = .26; const next = this.hasBass ? this.d.checkpoints.find(k => k[0] * T > this.p.x + 60) : undefined
      if (this.boss && this.bossState === 'fight') { this.boss.hp = Math.max(1, this.boss.hp - 5); this.boss.hurt = .12; this.nextAct() } else if (next) { this.p.body.reset(next[0] * T, next[1] * T - 16); this.cameras.main.centerOn(this.p.x, this.p.y) } else for (const e of seen) this.blind(e, 4)
    } else if (h.power.kind === 'paste') { audio.sfx.paste(); for (const i of [-1, 1]) this.addLeaf(this.p.x + i * 25, this.p.body.bottom + 3, 12); for (const e of seen) this.blind(e, 3) }
    else if (h.power.kind === 'voice') { audio.sfx.voice(); this.hp = MAXHP; for (const e of seen) this.blind(e, 3) }
    else if (h.power.kind === 'light') { audio.sfx.light(true); for (const e of seen) this.blind(e, 6) }
    else { audio.sfx.bass(); cam.shake(260, .008); for (const e of seen) { this.burst(e.s.x, e.s.y, 0xffd98a, 16); this.remove(e) } }
  }
  /** Chance decides what a low note does to an agent of Order. */
  chaos(e: Foe) {
    const { x, y } = e.s, n = Phaser.Math.Between(0, 2)
    if (n === 0) { this.pop(x, y - 18, this.d.chaos[0], '#ffd98a'); this.burst(x, y, 0xffd98a, 16); this.remove(e); if (this.hp < MAXHP) this.dropHeart(x, y) }
    else if (n === 1) { this.pop(x, y - 18, this.d.chaos[1], '#7fd6c4'); this.remove(e, true); const g = this.add.sprite(x, y, e.s.texture.key, 0).setDepth(8); this.tweens.add({ targets: g, y: y - 320, x: x + Phaser.Math.Between(-80, 80), angle: 900, duration: 1100, ease: 'Quad.in', onComplete: () => g.destroy() }) }
    else { this.pop(x, y - 18, this.d.chaos[2], '#e2653a'); this.remove(e, true); for (let i = 0; i < 7; i++) { const g = this.add.sprite(x, y, 'vinyl', 0).setDepth(8), a = i / 7 * 6.28; this.tweens.add({ targets: g, x: x + Math.cos(a) * 60, y: y + Math.sin(a) * 60, alpha: 0, angle: 400, duration: 600, onComplete: () => g.destroy() }) } }
  }
  dropHeart(x: number, y: number) { this.pickups.push({ s: this.add.sprite(x, y, 'heart', 0).setDepth(4), kind: 'heart', i: -1, y }) }
  pop(x: number, y: number, text: string, color: string) { const t = label(this, x, y, text, 8, color).setOrigin(.5).setDepth(21).setShadow(1, 1, '#0d1620', 0); this.tweens.add({ targets: t, y: y - 18, alpha: 0, delay: 350, duration: 600, onComplete: () => t.destroy() }) }

  /** Names the real record the moment its disc is found. */
  showRecord(i: number) {
    this.toast?.destroy(); this.toast = undefined; this.panel?.destroy(); this.panel = undefined; const r = this.d.records[i], [artist, album] = r.real.split(' · ')
    const a = label(this, 30, -6, artist, 8, '#ffe2a0'), b = label(this, 30, 7, album), w = Math.max(a.width, b.width) + 42
    const c = this.add.container(Math.round(240 - w / 2), 236, [this.add.rectangle(0, -14, w, 34, 0x0d1620, .92).setOrigin(0).setStrokeStyle(1, 0xffe2a0), this.add.sprite(15, 3, 'cover-' + r.cover), a, b]).setScrollFactor(0).setDepth(32)
    for (const o of c.list as Phaser.GameObjects.Text[]) o.setScrollFactor(0)
    this.toast = c; this.tweens.add({ targets: c, alpha: 0, delay: 3200, duration: 500, onComplete: () => { c.destroy(); if (this.toast === c) this.toast = undefined } })
  }
  /** Poster text sits over the rock at the bottom, so it never hides the action. */
  showPoster() {
    const p = this.p, i = this.done || this.toast || this.bossState !== 'none' ? -1 : this.d.posters.findIndex(o => Math.abs(o.x * T - p.x) < 40 && Math.abs(o.y * T - p.y) < 60)
    if (i === this.panelNow) return
    this.panelNow = i; this.panel?.destroy(); this.panel = undefined; if (i < 0) return
    const o = this.d.posters[i], a = label(this, 32, 6, `${o.artist} · ${o.album}`, 8, '#ffe2a0', 300), q = label(this, 32, 10 + a.height, `«${o.quote}»`, 8, '#f3e9d2', 300), h = a.height + q.height + 14
    const w = Math.ceil(Math.max(a.width, q.width)) + 42
    this.panel = this.add.container(Math.round(240 - w / 2), 264 - h, [this.add.rectangle(0, 0, w, h, 0x0d1620, .92).setOrigin(0).setStrokeStyle(1, 0x7fd6c4), this.add.image(16, h / 2, 'poster-' + o.art), a, q]).setScrollFactor(0).setDepth(31)
    for (const c of this.panel.list as Phaser.GameObjects.Text[]) c.setScrollFactor(0)
  }

  // ---- rivers and dice ----
  updateRivers(dt: number) {
    for (const r of this.rivers) {
      const hx = (r.d.head[0] + 1.5) * T, hy = r.d.head[1] * T + 8, tx = (r.d.to[0] + 1.5) * T, ty = r.d.to[1] * T + 8, b = r.head.body
      const toward = (x: number, y: number, v: number) => { const dx = x - r.head.x, dy = y - r.head.y, len = Math.hypot(dx, dy); if (len < v / 45) { b.setVelocity(0, 0); return true } b.setVelocity(dx / len * v, dy / len * v); return false }
      r.t -= dt
      if (r.st === 'go' && r.t <= 0 && toward(tx, ty, 78)) { r.st = 'hold'; r.t = 2.8 }
      else if (r.st === 'hold' && r.t <= 0) r.st = 'back'
      else if (r.st === 'back' && toward(hx, hy, 60)) { r.st = 'rest'; r.head.setFrame(0) }
      const y = r.head.y + 8; r.col.setPosition(r.head.x, y); r.col.setSize(40, Math.max(8, this.d.height * T - y)); r.col.tilePositionY -= dt * (r.st === 'go' ? 190 : 70); r.col.tilePositionX = 6
    }
    for (const o of this.children.list) if (o.name === 'river') (o as Phaser.GameObjects.TileSprite).tilePositionY -= dt * 60
  }
  landDie(k: Die) {
    if (k.on || k.st !== 'rest') return
    k.on = true; const n = Phaser.Math.Between(1, 6); k.s.setFrame(n - 1); audio.sfx.dice()
    if (n >= 5) this.bounceDie(k); else if (n <= 2) { k.st = 'crumble'; k.t = .75 }
  }
  bounceDie(k: Die) { k.s.setFrame(5); this.rising = false; this.p.setVelocityY(-470); this.p.y -= 2; this.coyote = 0; this.burst(k.x, k.y, 0xffd98a, 12); audio.sfx.jump() }
  updateDice(dt: number) {
    for (const k of this.dice) {
      k.t -= dt
      if (k.on && (this.p.body.bottom < k.y - 12 || Math.abs(this.p.x - k.x) > 32)) k.on = false
      if (k.st === 'crumble') { k.s.x = k.x + Math.sin(this.clock * 70); if (k.t <= 0) { k.st = 'gone'; k.t = 1.6; k.s.setVisible(false); k.s.body.enable = false; this.burst(k.x, k.y, 0xe9dfc7, 16) } }
      else if (k.st === 'gone' && k.t <= 0) { k.st = 'rest'; k.s.body.enable = true; k.s.body.reset(k.x, k.y); k.s.setVisible(true) }
    }
  }

  // ---- enemies ----
  onStep(step: number, bar: number) {
    if (!this.p || this.paused) return
    if (step === 0 || step === 3 || step === 5) for (const e of this.foes) if (e.type === 'walker' && !(e.blind > 0) && e.s.body.blocked.down) {
      const ahead = e.s.x + e.dir * 18, foot = e.s.body.bottom + 6
      const floor = this.d.solids.some(([x, y, w, h]) => ahead > x * T && ahead < (x + w) * T && foot > y * T && foot < (y + h) * T)
      if (!floor || e.s.body.blocked.left || e.s.body.blocked.right || Math.abs(ahead - e.x0) > 76) e.dir *= -1
      e.s.setVelocity(e.dir * 72, -70); e.t = .17; e.st = e.st === 'a' ? 'b' : 'a'; e.s.setFrame(e.st === 'a' ? 0 : 1)
    }
    if (this.boss && this.bossState === 'fight') this.bossStep(step, bar)
  }
  updateFoes(dt: number) {
    const p = this.p
    for (const e of this.foes.slice()) {
      const s = e.s; e.t -= dt; e.hurt -= dt; e.hurt > 0 ? s.setTintFill(0xffffff) : e.blind > 0 ? s.setTint(0x9a9ac0) : s.clearTint()
      e.blind -= dt; const near = Math.abs(s.x - p.x)
      if (e.blind > 0 && e.type !== 'quant') s.setVelocityX(0)
      else if (e.type === 'walker') { if (e.t <= 0 && s.body.blocked.down) s.setVelocityX(0); s.setFlipX(e.dir < 0) }
      else if (e.type === 'gull') {
        s.setFrame(Math.floor(this.clock * 7) % 2); s.setFlipX(e.dir < 0)
        if (e.st === 'dive') { s.setVelocity(e.dir * 125, Math.cos((1.5 - e.t) / 1.5 * Math.PI) * 135); if (e.t <= 0) { e.st = 'back'; e.t = 1.6 } }
        else if (e.st === 'back') { e.dir = e.x0 > s.x ? 1 : -1; s.setVelocity((e.x0 - s.x) * 1.4, (e.y0 - s.y) * 1.4); if (e.t <= 0) e.st = 'idle' }
        else { s.setVelocity(Math.cos(this.clock * 1.4 + e.x0) * 26, Math.sin(this.clock * 3 + e.x0) * 18); e.dir = p.x > s.x ? 1 : -1; if (near < 115 && p.y > s.y && !this.busy && e.t <= 0) { e.st = 'dive'; e.t = 1.5 } }
      } else {
        if (e.st === 'idle' && near < 24 && p.y > s.y) { e.st = 'shake'; e.t = .34; s.setFrame(1); audio.sfx.clink() }
        else if (e.st === 'shake') { s.x = e.x0 + Math.sin(this.clock * 80) * 1.5; if (e.t <= 0) { e.st = 'fall'; s.x = e.x0 } }
        else if (e.st === 'fall') {
          s.setVelocityY(330)
          const f = this.d.solids.filter(([x, y, w]) => y && s.x > x * T && s.x < (x + w) * T).map(v => v[1] * T)[0] ?? 999
          if (s.y > f - 16) { s.body.reset(e.x0, f - 16); e.st = 'land'; e.t = .8; audio.sfx.boom(); this.cameras.main.shake(e.mirror ? 260 : 100, e.mirror ? .012 : .005); this.burst(s.x, f, 0x5d7488, e.mirror ? 26 : 10); if (e.mirror) this.pop(s.x, f - 46, e.mirror, '#ffd98a') }
        } else if (e.st === 'land') { if (e.t <= 0) { e.st = 'rise'; s.setFrame(0) } }
        else if (e.st === 'rise') { s.setVelocityY(-55); if (s.y <= e.y0) { s.body.reset(e.x0, e.y0); e.st = 'idle' } }
      }
      if (this.physics.overlap(s, this.shots, (_a, b) => this.killShot(b as Spr))) this.hitFoe(e)
      if (e.s.active && !this.busy && this.physics.overlap(p, s)) {
        if (this.rules?.touch?.(e)) continue
        if (this.hook && e.type !== 'quant') { this.hitFoe(e); this.pop(s.x, s.y - 14, 'STAGE DIVE!', '#ffd98a'); continue }
        if (e.type !== 'quant' && p.body.velocity.y > 40 && p.body.bottom < s.body.top + 13) { this.rising = false; this.p.setVelocityY(held.jump ? -320 : -220); this.hitFoe(e) }
        else if (e.type !== 'quant' ? !(e.blind > 0) : e.st === 'fall') this.hurtPlayer(s.x)
      }
    }
  }
  hitFoe(e: Foe) {
    if (e.type === 'quant') { audio.sfx.clink(); return }
    audio.sfx.hit(); e.hurt = .09; this.burst(e.s.x, e.s.y, 0xffe2a0, 6); if (--e.hp <= 0) { this.burst(e.s.x, e.s.y, e.type === 'gull' ? 0xeef2f0 : 0xb97443, 16); this.remove(e) }
  }
  remove(e: Foe, _silent = false) { e.s.destroy(); this.foes = this.foes.filter(o => o !== e) }

  powerSound() { if (this.rules) return this.rules.sound(); const k = this.d.power.kind; k === 'light' ? audio.sfx.light(true) : k === 'voice' ? audio.sfx.voice() : k === 'paste' ? audio.sfx.paste() : k === 'fold' ? audio.sfx.fold() : k === 'dash' ? audio.sfx.dash(true) : k === 'raft' ? audio.sfx.raft() : k === 'cable' ? audio.sfx.plug() : audio.sfx.bass() }
  // ---- pickups, signs, triggers ----
  touchThings() {
    const p = this.p
    for (const k of this.pickups.slice()) {
      k.s.y = k.y + Math.sin(this.clock * 3 + k.i) * 2
      if (k.kind === 'record' && k.i === this.d.piano?.record) k.s.setAlpha(this.keysDown.size < this.d.piano.n ? .18 : 1)
      if (k.kind === 'record' && (k.i === this.d.souls?.record || k.i === this.d.raven?.record)) k.s.setAlpha(this.lit ? 1 : .2)
      if (k.kind === 'record' && k.i === this.d.heat?.record) k.s.setAlpha(this.lit ? 1 : .15 + .3 * this.heat)
      const shut = k.kind === 'record' && !!this.rules?.locked?.(k.i); if (k.kind === 'record' && this.rules?.locked) k.s.setAlpha(shut ? .2 : 1)
      if (shut || this.busy || Math.abs(k.s.x - p.x) > 18 || Math.abs(k.s.y - p.y) > 22) continue
      if (k.kind === 'record' && k.i === this.d.piano?.record && this.keysDown.size < this.d.piano.n) continue
      if (k.kind === 'record' && (k.i === this.d.heat?.record || k.i === this.d.souls?.record || k.i === this.d.raven?.record) && !this.lit) continue
      if (k.kind === 'heart' && this.hp >= MAXHP) continue
      this.pickups = this.pickups.filter(o => o !== k)
      if (k.kind === 'record') { this.got.add(k.i); this.hudRec[k.i].setTexture('cover-' + this.d.records[k.i].cover); audio.sfx.record(); this.burst(k.s.x, k.s.y, 0xffe2a0, 14); this.pop(k.s.x, k.s.y - 14, `${this.got.size}/${this.d.records.length}`, '#ffe2a0'); this.showRecord(k.i) }
      else if (k.kind === 'heart') { this.hp++; audio.sfx.heart() }
      else if (k.kind === 'soul') { const n = this.d.souls!.at.length; this.souls++; audio.sfx.heart(); this.burst(k.s.x, k.s.y, 0xffd98a, 14); this.pop(k.s.x, k.s.y - 24, `ΣΩΘΗΚΕ ${this.souls}/${n}`, '#ffe2a0'); if (this.souls === n) { this.lit = true; audio.sfx.record() } }
      else { this.hasBass = true; this.hudIcon.setVisible(true); this.powerSound(); this.pop(k.s.x, k.s.y - 20, this.d.power.found, '#7fd6c4') }
      k.s.destroy()
    }
    this.flags.forEach((f, i) => { if (!f.on && p.x > f.s.x) { f.on = true; f.s.setFrame(1); const [x, y] = this.d.checkpoints[i]; this.ckpt = { x: x * T + 4, y: y * T - 16 }; if (this.hp < MAXHP) this.hp++; audio.sfx.check() } })
    let say = '', at = { x: 0, y: 0 }
    for (const t of this.talkers) if (Math.abs(t.x - p.x) < t.w && !t.y === false && Math.abs(t.y - p.y) < 60) { say = t.text(); at = { x: t.x, y: t.y - (t.h ?? 26) } }
    for (const r of this.rivers) {
      const riding = Math.abs(p.x - r.head.x) < 30 && Math.abs(p.body.bottom - r.head.body.top) < 8, bank = p.x > r.d.x * T - 60 && p.x < (r.d.x + 1) * T
      if (r.st === 'rest' && (riding || bank)) { say = r.d.lines[riding ? 1 : 0]; at = { x: r.head.x, y: r.head.y - (riding ? 44 : 14) } }
    }
    this.showPoster()
    if (this.done || this.clock < 2.7) say = ''
    if (say !== this.bubbleNow) {
      this.bubbleNow = say; this.bubble.setVisible(!!say)
      if (say) { this.bubbleText.setText(say); const w = Math.ceil(this.bubbleText.width) + 14, h = Math.ceil(this.bubbleText.height) + 10; this.bubbleText.setPosition(-w / 2 + 7, -h + 7); this.bubbleBox.clear().fillStyle(0x0d1620).fillRect(-w / 2 - 1, -h - 1, w + 2, h + 2).fillStyle(0xf3e9d2).fillRect(-w / 2, -h, w, h).fillTriangle(-5, 0, 5, 0, 0, 6) }
    }
    if (say) { const cam = this.cameras.main, hw = this.bubbleText.width / 2 + 10; this.bubble.setPosition(Math.round(Phaser.Math.Clamp(at.x, cam.scrollX + hw, cam.scrollX + 480 - hw)), Math.round(Math.max(at.y, cam.scrollY + this.bubbleText.height + 44))) }
    // Music follows the terrain.
    const [c0, c1] = this.d.cave, light = this.d.power.kind === 'light', m: audio.Mood = this.done || this.bossState === 'won' ? 'calm' : this.rules ? this.rules.song() : light ? this.bossState === 'fight' ? (['act1', 'act2', 'act3'] as const)[this.boss?.phase ?? 0] : this.world ? 'dream' : 'grey' : this.d.power.kind === 'voice' ? this.bossState === 'fight' ? (['tune1', 'tune2', 'tune3'] as const)[this.boss?.phase ?? 0] : this.world ? 'mirror' : 'melody' : this.d.power.kind === 'cable' ? this.bossState === 'fight' ? (['blast1', 'blast2', 'blast3'] as const)[this.boss?.phase ?? 0] : 'gig' : this.d.power.kind === 'raft' ? this.bossState === 'fight' ? (['storm1', 'storm2', 'storm3'] as const)[this.boss?.phase ?? 0] : 'tide' : this.d.power.kind === 'dash' ? this.bossState === 'fight' ? (['shift1', 'shift2', 'shift3'] as const)[this.boss?.phase ?? 0] : this.heat > (this.mood === 'disco' ? .3 : .5) ? 'disco' : 'plant' : this.d.power.kind === 'fold' ? this.bossState === 'fight' ? (['carto1', 'carto2', 'carto3'] as const)[this.boss?.phase ?? 0] : p.x > c0 * T && p.x < c1 * T && p.y > 15 * T ? 'under' : 'map' : this.d.power.kind === 'paste' ? this.bossState === 'fight' ? (['algo1', 'algo2', 'algo3'] as const)[this.boss?.phase ?? 0] : p.x > c0 * T && p.x < c1 * T ? 'server' : 'data' : this.bossState === 'fight' ? (['boss1', 'boss2', 'boss3'] as const)[this.boss?.phase ?? 0] : p.x > c0 * T && p.x < c1 * T ? 'cave' : this.hasBass ? 'river' : 'shore'
    if (m !== this.mood) { this.mood = m; audio.setMood(m) }
    if (this.bossState === 'none' && p.x > (this.d.boss.x0 + 5) * T) this.startBoss()
  }

  // ---- boss ----
  startBoss() {
    const { x0, x1, floor } = this.d.boss, cam = this.cameras.main
    this.bossState = 'fight'; this.ckpt = { x: (x0 + 4) * T, y: floor * T - 16 }
    cam.stopFollow(); cam.pan((x0 + x1) / 2 * T, this.d.swell ? this.d.swell.loud * T : floor * T - 80, 500, 'Sine.easeInOut')
    this.gate = this.add.rectangle((x0 + .4) * T, (floor - 6) * T, 14, 12 * T, 0x5d7488).setStrokeStyle(1, 0x9db4c2).setDepth(3); this.physics.add.existing(this.gate, true); this.physics.add.collider(this.p, this.gate)
    if (this.d.boss.kind === 'prompter') return this.startPrompter()
    if (this.d.boss.kind === 'tuner') return this.startTuner()
    if (this.d.boss.kind === 'algorithm') return this.startAlgo()
    if (this.d.boss.kind === 'dividers') return this.startDividers()
    if (this.d.boss.kind === 'press') return this.startPress()
    if (this.d.boss.kind === 'noise') return this.startNoise()
    if (this.rules) { this.barName.setVisible(true); return this.rules.startBoss() }
    if (this.d.boss.kind === 'kit') return this.startKit()
    const s = this.physics.add.sprite((x1 - 5) * T, floor * T - 260, 'boss', 0).setDepth(3) as Spr; s.body.setSize(50, 100).setOffset(15, 7); this.physics.add.collider(s, this.solids)
    const arm = this.add.image(s.x, s.y, 'arm').setOrigin(.5, .97).setDepth(3.5)
    this.boss = { s, arm, hp: 30, max: 30, phase: 0, stun: 0, guard: 1, air: true, hurt: 0, side: 1 }
    this.barName.setVisible(true); this.beat.len = 8
  }
  resetBoss() {
    const { x1, floor } = this.d.boss, b = this.boss!
    for (const h of this.hazards.slice()) this.dropHazard(h, true)
    Object.assign(b, { hp: b.max, phase: 0, stun: 0, guard: 1.5, side: 1, air: true }); b.s.setFrame(0); this.mask = 0; this.hits = this.swapT = this.flight = 0; this.beams = []; this.slot = 1; this.fromX = (x1 - 5) * T; b.s.body.reset((x1 - 5) * T, floor * T - 120)
    this.rules?.resetBoss?.()
  }
  // The prompter wears one mask per world. Only the light that matches the mask makes the prompter solid.
  startPrompter() {
    const { x1, floor } = this.d.boss, s = this.physics.add.sprite((x1 - 5) * T, floor * T - 190, 'prompter', 0).setDepth(3) as Spr
    s.body.setAllowGravity(false).setSize(46, 88).setOffset(19, 8); const arm = this.add.image(s.x, s.y, 'arm').setVisible(false)
    this.boss = { s, arm, hp: 54, max: 54, phase: 0, stun: 0, guard: 1, air: true, hurt: 0, side: 1 }; this.swapT = 0; this.mask = 0; this.fromX = s.x
    this.barName.setVisible(true)
  }
  // The tuner rides a sine wave through the hall. Singing turns the wave over, and sends its notes back.
  startTuner() {
    const { x1, floor } = this.d.boss, s = this.physics.add.sprite((x1 - 4) * T, (floor - 13) * T, 'bigtuner', 0).setDepth(4) as Spr
    s.body.setAllowGravity(false).setSize(66, 50).setOffset(11, 9)
    this.boss = { s, arm: this.add.image(0, 0, 'arm').setVisible(false), hp: 54, max: 54, phase: 0, stun: 0, guard: 1.2, air: false, hurt: 0, side: 1 }; this.flight = 0; this.barName.setVisible(true)
  }
  tunerPath(x: number) { const { x0, floor } = this.d.boss; return (floor - 5.1) * T + 3 * T * Math.sin((x / T - x0) / 30 * Math.PI * 4) * Math.cos(this.turn * Math.PI) }
  tunerStep(step: number, bar: number) {
    const b = this.boss!, { x0, x1, floor } = this.d.boss; if (this.busy || b.guard > 0) return
    if (step === 0 || b.phase > 0 && step === 6) for (let i = -b.phase; i <= b.phase; i += 2) {
      const h = this.physics.add.sprite(b.s.x, b.s.y + 8, 'tone', 0).setDepth(4.5) as Spr, a = Math.atan2(this.p.y - b.s.y, this.p.x - b.s.x) + i * .17; h.body.setAllowGravity(false).setSize(9, 11); h.setVelocity(Math.cos(a) * 128, Math.sin(a) * 128); this.hazards.push({ s: h, kind: 'tone', t: 4 }); audio.sfx.clink()
    }
    if (b.phase === 2 && step === 3 && bar % 2) { const q = this.physics.add.sprite(Phaser.Math.Clamp(this.p.x, (x0 + 2) * T, (x1 - 1) * T), (floor - 11) * T, this.d.skin.quant, 1).setDepth(4) as Spr; q.body.setAllowGravity(false).setSize(26, 28); this.hazards.push({ s: q, kind: 'quant', t: .75 }); audio.sfx.clink() }
  }
  updateTuner(dt: number) {
    const b = this.boss!, s = b.s, { x0, x1 } = this.d.boss; if (b.guard <= 0) this.flight += dt * (.42 + b.phase * .1)
    const x = ((x0 + x1) / 2 + ((x1 - x0) / 2 - 4.5) * Math.cos(this.flight)) * T, y = this.tunerPath(x); s.setPosition(x, b.guard > 0 ? Phaser.Math.Linear(s.y, y, .08) : y); s.setFrame(this.world); s.setAngle(b.phase * Math.sin(this.clock * 5) * 4)
    b.hurt > 0 ? s.setTintFill(0xffffff) : s.clearTint()
    for (let v = (x0 + 1) * T; v < x1 * T; v += 8) this.ropes.lineStyle(1, this.world ? 0xffb36b : 0x8fd6c4, .6).lineBetween(v, this.tunerPath(v), v + 5, this.tunerPath(v + 5))
    this.physics.overlap(s, this.shots, (_a, o) => { const shot = o as Spr; if (!shot.active) return; this.killShot(shot); b.hp--; b.hurt = .07; audio.sfx.hit(); this.nextAct() })
    for (const h of this.hazards.slice()) if (h.kind === 'back') { const a = Math.atan2(s.y - h.s.y, s.x - h.s.x); h.s.setVelocity(Math.cos(a) * 260, Math.sin(a) * 260); if (this.physics.overlap(h.s, s)) { this.dropHazard(h); b.hp = Math.max(0, b.hp - 4); b.hurt = .12; audio.sfx.crack(); this.pop(s.x, s.y - 44, 'ΦΑΛΤΣΟ!', '#ffb36b'); this.nextAct() } }
    if (b.hp <= 0) return this.win()
    if (this.physics.overlap(this.p, s)) this.hurtPlayer(s.x)
    this.drawBar(true)
  }
  // The algorithm hangs out of reach, shuffles between three slots and burns the column it recommends.
  slot = 1; ax = 0
  slotX(i: number) { const { x0, x1 } = this.d.boss; return [x0 + 8, (x0 + x1) / 2 + .5, x1 - 7][i] * T }
  startAlgo() {
    this.slot = 1; const { floor } = this.d.boss, s = this.physics.add.sprite(this.slotX(1), (floor - 14) * T, 'algo', 0).setDepth(4) as Spr; s.body.setAllowGravity(false).setSize(84, 54).setOffset(6, 8)
    this.boss = { s, arm: this.add.image(0, 0, 'arm').setVisible(false), hp: 30, max: 30, phase: 0, stun: 0, guard: 1.2, air: false, hurt: 0, side: 1 }; this.beams = []; this.barName.setVisible(true)
  }
  algoStep(step: number, bar: number) {
    const b = this.boss!, { x0, x1, floor } = this.d.boss; if (this.busy || b.guard > 0) return
    if (step === 0 && bar % 3 === 2) { this.slot = (this.slot + Phaser.Math.Between(1, 2)) % 3; audio.sfx.ok() }
    if (step === 0) { const c = Phaser.Math.Clamp(this.p.x, (x0 + 1.5) * T, (x1 - .5) * T); for (const o of [[0], [0, -64], [0, -72, 72]][b.phase]) this.beams.push({ x: c + o, t: 1, hot: false }) }
    if (b.phase > 0 && step === 4 && bar % 2) { const h = this.physics.add.sprite(b.s.x, b.s.y + 26, 'cursor', 0).setDepth(4.5) as Spr, a = Math.atan2(this.p.y - b.s.y, this.p.x - b.s.x); h.body.setAllowGravity(false).setSize(14, 12); h.setVelocity(Math.cos(a) * 110, Math.sin(a) * 110).setFlipX(this.p.x > b.s.x); this.hazards.push({ s: h, kind: 'tone', t: 4 }); audio.sfx.clink() }
    void floor
  }
  updateAlgo(dt: number) {
    const b = this.boss!, s = b.s, { floor } = this.d.boss, y = (floor - 6.3) * T + Math.sin(this.clock * 2) * 4
    s.setPosition(Phaser.Math.Linear(s.x, this.slotX(this.slot), Math.min(1, dt * 3.2)), Phaser.Math.Linear(s.y, y, Math.min(1, dt * 4))); s.setFrame(this.beams.length ? 1 : 0); b.hurt > 0 ? s.setTintFill(0xffffff) : s.clearTint()
    for (const k of this.beams.slice()) { k.t -= dt; if (k.t <= 0 && !k.hot) { k.hot = true; audio.sfx.zap() } this.beam(k.x, 0, floor * T, k.hot); if (k.t < -.45) this.beams = this.beams.filter(o => o !== k) }
    this.physics.overlap(s, this.shots, (_a, o) => { const shot = o as Spr; if (!shot.active) return; this.killShot(shot); b.hp--; b.hurt = .07; audio.sfx.hit(); this.nextAct() })
    if (b.hp <= 0) { this.beams = []; return this.win() }
    // See-through while it shuffles, so it never sweeps into someone in mid-air.
    const moving = Math.abs(s.x - this.slotX(this.slot)) > 20; s.setAlpha(moving ? .45 : 1)
    if (!moving && this.physics.overlap(this.p, s)) this.hurtPlayer(s.x)
    this.drawBar(true)
  }
  // A drum kit that should have been nailed down. Three bars of blast beats, one to breathe. A swing into it from above always counts.
  startKit() {
    const { x0, x1, floor } = this.d.boss, s = this.physics.add.sprite((x0 + x1) / 2 * T, floor * T - 48, 'kit', 0).setDepth(3.5) as Spr; s.body.setAllowGravity(false).setSize(84, 70).setOffset(20, 26)
    this.hop = { t: -1, from: s.x, to: s.x }; this.boss = { s, arm: this.add.image(0, 0, 'arm').setVisible(false), hp: 70, max: 70, phase: 0, stun: 0, guard: 1.4, air: false, hurt: 0, side: 1 }; this.barName.setVisible(true)
  }
  kitWaves() { const s = this.boss!.s, F = this.d.boss.floor * T; this.cameras.main.shake(110, .005); audio.sfx.boom(); for (const d of [-1, 1]) { const w = this.physics.add.sprite(s.x + d * 48, F - 9, 'spark', 0).setDepth(4) as Spr; w.body.setAllowGravity(false).setSize(12, 12); w.setVelocityX(d * 122); this.hazards.push({ s: w, kind: 'wave', t: 2.6 }) } }
  kitStep(step: number, bar: number) {
    const b = this.boss!, s = b.s; if (b.guard > 0 || this.busy || audio.isBreath(bar)) return
    if (step === 0) { if (b.phase === 0 || bar % 4 === 1) this.kitWaves(); else { const { x0, x1 } = this.d.boss; this.hop = { t: 0, from: s.x, to: Phaser.Math.Clamp(s.x + Phaser.Math.Clamp(this.p.x - s.x, -110, 110), (x0 + 7) * T, (x1 - 7) * T) } } }
    if (b.phase === 2 && step === 4) { const a = Math.atan2(this.p.y - s.y + 34, this.p.x - s.x), h = this.physics.add.sprite(s.x, s.y - 34, 'cymbal', 0).setDepth(4) as Spr; h.body.setAllowGravity(false).setSize(18, 10); h.setVelocity(Math.cos(a) * 128, Math.sin(a) * 128); this.hazards.push({ s: h, kind: 'scream', t: 3 }); audio.sfx.clink() }
  }
  updateKit(dt: number) {
    const b = this.boss!, s = b.s, p = this.p, F = this.d.boss.floor * T - 48, open = audio.isBreath(this.beat.bar) && this.hop.t < 0 && b.guard <= 0, h = this.hop
    if (h.t >= 0) { h.t += dt / .75; const t = Math.min(1, h.t); s.setPosition(Phaser.Math.Linear(h.from, h.to, t), F - Math.sin(t * Math.PI) * 74).setAngle(Math.sin(t * Math.PI * 2) * 7); if (t === 1) { h.t = -1; s.setAngle(0); this.kitWaves() } }
    else s.setPosition(s.x, F + (open ? 0 : -Math.abs(Math.sin(this.clock * 29)) * 2))
    s.setFrame(open ? 1 : b.phase === 0 ? 0 : 2); b.hurt > 0 ? s.setTintFill(0xffffff) : s.clearTint()
    this.physics.overlap(s, this.shots, (_a, o) => { const shot = o as Spr; if (!shot.active) return; this.killShot(shot); if (!open) { audio.sfx.clink(); return } b.hp--; b.hurt = .07; audio.sfx.hit(); this.nextAct() })
    if (b.hp > 0 && !this.busy && this.physics.overlap(p, s)) {
      const above = p.body.velocity.y > 30 && p.body.bottom < s.body.top + 24
      if (this.hook || above) { const d = p.x < s.x ? -1 : 1; if (this.kick <= 0) { this.kick = .9; b.hp = Math.max(0, b.hp - 5); b.hurt = .16; audio.sfx.crack(); this.cameras.main.shake(150, .007); this.pop(s.x, s.y - 58, 'ΑΠΟ ΨΗΛΑ!', '#ffd98a'); this.nextAct() } this.unhook(); this.inv = Math.max(this.inv, .7); p.setVelocity(d * 190, -250); this.rising = false; this.flung = true }
      else if (this.kick <= 0) this.hurtPlayer(s.x)
    }
    if (b.hp <= 0) { s.setAngle(0); return this.win() }
    this.drawBar(open)
  }
  // Noise stands over the water and screams through the loud bars, where nothing touches it. In the quiet ones it sinks, spent, within reach of a plank.
  startNoise() {
    const s = this.physics.add.sprite(262 * T, (this.d.sea + 6) * T, 'howler', 0).setDepth(3.5) as Spr; s.setX((this.d.boss.x0 + this.d.boss.x1) / 2 * T); s.body.setAllowGravity(false).setSize(64, 62).setOffset(24, 26)
    this.boss = { s, arm: this.add.image(0, 0, 'arm').setVisible(false), hp: 44, max: 44, phase: 0, stun: 0, guard: 1.5, air: false, hurt: 0, side: 1 }; this.barName.setVisible(true)
  }
  noiseStep(step: number, bar: number) {
    const b = this.boss!, s = b.s, loud = audio.isLoud(bar); if (bar % 8 === 0 && step === 0) b.side = this.p.x < (this.d.boss.x0 + this.d.boss.x1) / 2 * T ? 1 : -1
    if (b.guard > 0 || this.busy || !(loud ? this.loud > .6 && (step === 0 || b.phase > 0 && step === 3) : b.phase > 0 && bar % 2 === 1 && step === 0)) return
    const a = Math.atan2(this.p.y - s.y - 14, this.p.x - s.x), v = loud ? 118 + b.phase * 12 : 84; audio.sfx.scream()
    for (const k of loud && b.phase === 2 && step === 0 ? [-.24, .24] : [0]) { const h = this.physics.add.sprite(s.x, s.y + 14, 'scream', 0).setDepth(4) as Spr; h.body.setAllowGravity(false).setSize(12, 12); h.setVelocity(Math.cos(a + k) * v, Math.sin(a + k) * v); this.hazards.push({ s: h, kind: 'scream', t: 3.4 }) }
  }
  updateNoise(_dt: number) {
    const b = this.boss!, s = b.s, dt = _dt, open = this.loud < .55 && b.guard <= 0, mid = (this.d.boss.x0 + this.d.boss.x1) / 2 * T, y = this.surface(s.x) - Phaser.Math.Linear(24, 62, this.loud); this.ram -= dt
    s.setPosition(Phaser.Math.Linear(s.x, mid + b.side * 42, Math.min(1, dt * 1.6)) + (open ? 0 : Math.sin(this.clock * 47) * 1.2), Phaser.Math.Linear(s.y, y, Math.min(1, dt * 5))); s.setFrame(open ? 1 : 0); b.hurt > 0 ? s.setTintFill(0xffffff) : s.clearTint()
    this.physics.overlap(s, this.shots, (_a, o) => { const shot = o as Spr; if (!shot.active) return; this.killShot(shot); if (!open) { audio.sfx.clink(); return } b.hp--; b.hurt = .07; audio.sfx.hit(); this.nextAct() })
    if (b.hp > 0 && this.physics.overlap(this.p, s)) {
      if (open && this.riding()) { if (this.ram <= 0) { this.ram = 1; b.hp = Math.max(0, b.hp - 5); b.hurt = .16; audio.sfx.crack(); this.cameras.main.shake(140, .006); this.pop(s.x, s.y - 50, 'ΜΕ ΤΗ ΣΑΝΙΔΑ!', '#ffd98a'); this.nextAct() } this.boardV = (this.p.x < s.x ? -1 : 1) * 230 }
      else if (this.ram <= 0) this.hurtPlayer(s.x)
    }
    if (b.hp <= 0) return this.win()
    this.drawBar(open)
  }
  // The press follows on its rail, locks, and slams on the beat. Only while it is down can it be hit, and danced through.
  startPress() {
    const { x1, floor } = this.d.boss, s = this.physics.add.sprite((x1 - 9) * T, floor * T - 260, 'bigpress', 0).setDepth(3.5) as Spr; s.body.setAllowGravity(false).setSize(84, 66).setOffset(8, 13)
    this.slam = { st: 'track', n: 0 }; this.boss = { s, arm: this.add.image(0, 0, 'arm').setVisible(false), hp: 38, max: 38, phase: 0, stun: 0, guard: 1, air: false, hurt: 0, side: 1 }; this.barName.setVisible(true)
  }
  pressStep() {
    const b = this.boss!, k = this.slam; if (b.guard > 0 || this.busy && k.st === 'track') return
    k.n++; const len = b.phase === 2 ? { track: 5, warn: 3, down: 8 } : { track: 8, warn: 4, down: 10 }
    if (k.st === 'track' && k.n >= len.track && this.beat.step % 4 === 0) { this.slam = { st: 'warn', n: 0 }; audio.sfx.clink() }
    else if (k.st === 'warn' && k.n >= len.warn && this.beat.step % 2 === 0) this.slam = { st: 'fall', n: 0 }
    else if (k.st === 'down' && k.n >= len.down) this.slam = { st: 'track', n: 0 }
  }
  updatePress(dt: number) {
    const b = this.boss!, s = b.s, k = this.slam, { x0, x1, floor } = this.d.boss, F = floor * T, up = F - 164, down = F - 38, g = this.foldG.clear()
    if (k.st === 'track') { const x = Phaser.Math.Clamp(this.p.x, (x0 + 4.2) * T, (x1 - 3.2) * T); s.setPosition(s.x + Phaser.Math.Clamp(x - s.x, -(95 + b.phase * 22) * dt, (95 + b.phase * 22) * dt), Phaser.Math.Linear(s.y, up, Math.min(1, dt * 5))) }
    else if (k.st === 'warn') { s.setPosition(s.x, up + Math.sin(this.clock * 60) * 2); g.fillStyle(0xff3a3a, .35 + .3 * Math.sin(this.clock * 24)).fillRect(s.x - 46, F - 4, 92, 4) }
    else if (k.st === 'fall') {
      s.setY(Math.min(down, s.y + 900 * dt)); if (Math.abs(this.p.x - s.x) < 50 && this.p.body.top < s.y + 42 && this.p.body.bottom > s.y) this.hurtPlayer(s.x)
      if (s.y >= down) { this.slam = { st: 'down', n: 0 }; this.cameras.main.shake(140, .007); audio.sfx.boom(); if (b.phase > 0) for (const d of [-1, 1]) { const w = this.physics.add.sprite(s.x + d * 54, F - 9, 'spark', 0).setDepth(4) as Spr; w.body.setAllowGravity(false).setSize(12, 12); w.setVelocityX(d * 125); this.hazards.push({ s: w, kind: 'wave', t: 1.7 }) } }
    }
    s.setFrame(b.phase); b.hurt > 0 ? s.setTintFill(0xffffff) : s.clearTint(); g.fillStyle(0x3a3440).fillRect((x0 + .8) * T, F - 226, (x1 - x0 - .4) * T, 8).fillStyle(0x6a5e6c).fillRect(s.x - 9, F - 220, 18, Math.max(0, s.y - 40 - F + 220)).fillStyle(0x9a90a0).fillRect(s.x - 9, F - 220, 4, Math.max(0, s.y - 40 - F + 220))
    if (b.phase > 0) this.heat = Math.max(this.heat, b.phase * .45)
    this.physics.overlap(s, this.shots, (_a, o) => { const shot = o as Spr; if (!shot.active) return; this.killShot(shot); if (k.st !== 'down') { audio.sfx.clink(); return } b.hp--; b.hurt = .07; audio.sfx.hit(); this.nextAct() })
    if (b.hp <= 0) { this.heat = 1; g.clear(); return this.win() }
    this.drawBar(k.st === 'down')
  }
  // The dividers stride after the player, one foot over the other. An X shows where the foot comes down; the arch itself is safe.
  startDividers() {
    const { x1, floor } = this.d.boss, s = this.physics.add.sprite((x1 - 6) * T, (floor - 13) * T, 'hinge', 0).setDepth(4) as Spr; s.body.setAllowGravity(false).setSize(34, 34).setOffset(5, 7)
    this.foot = { a: (x1 - 6) * T - 40, b: (x1 - 6) * T + 40, y: 0, dir: -1, t: -1, from: 0, to: 0 }
    this.boss = { s, arm: this.add.image(0, 0, 'arm').setVisible(false), hp: 34, max: 34, phase: 0, stun: 0, guard: 1.2, air: false, hurt: 0, side: 1 }; this.barName.setVisible(true)
  }
  dividersStep(step: number) {
    const b = this.boss!, k = this.foot, { x0, x1, floor } = this.d.boss; if (this.busy || b.guard > 0 || k.t >= 0 || step !== 0 && step !== 5) return
    // k.a stays put as the pivot, k.b swings over it.
    let dir = this.p.x > (k.a + k.b) / 2 ? 1 : -1; const lead = (d: number) => d > 0 ? Math.max(k.a, k.b) : Math.min(k.a, k.b)
    const to = lead(dir) + dir * 80; if (to < (x0 + 1.5) * T || to > (x1 - .5) * T) dir = -dir
    const pivot = lead(dir), other = pivot === k.a ? k.b : k.a; Object.assign(k, { a: pivot, b: other, from: other, to: pivot + dir * 80, dir, t: 0 }); audio.sfx.clink()
    if (b.phase === 2 && step === 0) { const q = this.physics.add.sprite(Phaser.Math.Clamp(this.p.x, (x0 + 2) * T, (x1 - 1) * T), (floor - 11) * T, this.d.skin.quant, 1).setDepth(4) as Spr; q.body.setAllowGravity(false).setSize(20, 28); this.hazards.push({ s: q, kind: 'quant', t: .9 }) }
  }
  updateDividers(dt: number) {
    const b = this.boss!, s = b.s, k = this.foot, { floor } = this.d.boss, y = floor * T, g = this.foldG, dur = [1, .85, .72][b.phase]
    if (k.t >= 0) {
      k.t += dt / dur; const v = Math.min(1, k.t), e = v * v * (3 - 2 * v); k.b = k.from + (k.to - k.from) * e; k.y = Math.sin(Math.PI * v) * 40
      g.lineStyle(3, 0xc23030, .6 + .4 * Math.sin(this.clock * 20)).lineBetween(k.to - 8, y - 9, k.to + 8, y - 1).lineBetween(k.to - 8, y - 1, k.to + 8, y - 9)
      const p = this.p.body; if (v > .84 && Math.abs(p.center.x - k.b) < 12 && p.bottom > y - k.y - 20 && p.top < y - k.y) this.hurtPlayer(k.b)
      if (k.t >= 1) { k.t = -1; k.y = 0; this.cameras.main.shake(90, .004); audio.sfx.boom(); if (b.phase > 0) for (const d of b.phase > 1 ? [-1, 1] : [k.dir]) { const w = this.physics.add.sprite(k.b + d * 12, y - 9, 'ink', 0).setDepth(4) as Spr; w.body.setAllowGravity(false).setSize(12, 12); w.setVelocityX(d * 112); this.hazards.push({ s: w, kind: 'wave', t: 1.5 }) } }
    }
    const mid = (k.a + k.b) / 2, half = Math.abs(k.a - k.b) / 2, drop = Math.max(0, b.guard) * 150; s.setPosition(mid, y - k.y / 2 - Math.sqrt(Math.max(0, 78 * 78 - half * half)) - drop); s.setFrame(this.p.x < mid ? 0 : 1); b.hurt > 0 ? s.setTintFill(0xffffff) : s.clearTint()
    for (const [x, fy, c] of [[k.a, y - drop, 0x9aa6b0], [k.b, y - k.y - drop, 0xc8d2d8]]) g.lineStyle(9, 0x2a1a2a).lineBetween(s.x, s.y, x, fy - 8).lineStyle(6, c).lineBetween(s.x, s.y, x, fy - 8).fillStyle(0x2a1a2a).fillTriangle(x - 4, fy - 10, x + 4, fy - 10, x, fy)
    this.physics.overlap(s, this.shots, (_a, o) => { const shot = o as Spr; if (!shot.active) return; this.killShot(shot); b.hp--; b.hurt = .07; audio.sfx.hit(); this.nextAct() })
    if (b.hp <= 0) return this.win()
    this.drawBar(true)
  }
  /** Folding while a foot stands on either crease crumples the boss. */
  crushFoot(c: { from: [number, number]; to: [number, number] }) {
    const b = this.boss, k = this.foot; if (!b || this.bossState !== 'fight' || this.d.boss.kind !== 'dividers' || c.from[0] < this.d.boss.x0) return
    if (![c.from[0], c.to[0]].some(x => [k.a, k.b].some(v => Math.abs(v - x * T) < 34))) return
    b.hp = Math.max(0, b.hp - 5); b.hurt = .2; audio.sfx.crack(); this.pop(b.s.x, b.s.y - 40, 'ΤΣΑΚΙΣΜΕΝΟΣ!', '#ffb36b'); this.nextAct()
  }
  mask: 0 | 1 = 0; hits = 0; fromX = 0; flight = 0
  swapMask() {
    const b = this.boss!; this.mask = this.mask ? 0 : 1; this.hits = 0; this.swapT = 0; b.s.setFrame(this.mask); audio.sfx.crack()
    this.pop(b.s.x, b.s.y - 62, this.mask ? 'ΚΩΜΩΔΙΑ' : 'ΤΡΑΓΩΔΙΑ', this.mask ? '#ffd98a' : '#dfe4e8')
  }
  prompterStep(step: number, bar: number) {
    const b = this.boss!, { x0, x1, floor } = this.d.boss; if (this.busy || b.air) return
    if (step === 0 && bar % 4 === 3) { b.side *= -1; b.air = true; this.fromX = b.s.x; this.flight = 0; return }
    if (step === 0 || b.phase === 2 && step === 6) {
      const n = b.phase + 1, d = this.p.x < b.s.x ? -1 : 1; audio.sfx.throw()
      for (let i = 0; i < n; i++) { const h = this.physics.add.sprite(b.s.x + d * 34, b.s.y - 4, 'page').setDepth(4) as Spr; h.body.setAllowGravity(false).setSize(11, 12); h.setVelocity(d * (118 + i * 14), -34 + i * 38); h.setAngularVelocity(d * 160); this.hazards.push({ s: h, kind: 'page', t: 4 }) }
    }
    if (b.phase >= 1 && step === 4 && bar % 2) {
      const gx = Phaser.Math.Clamp(Math.floor(this.p.x / 32) * 32 + 16, (x0 + 2) * T, (x1 - 1) * T), q = this.physics.add.sprite(gx, (floor - 11) * T, this.d.skin.quant, 1).setDepth(4) as Spr
      q.body.setAllowGravity(false).setSize(26, 28); this.hazards.push({ s: q, kind: 'quant', t: .7 }); audio.sfx.clink()
    }
  }
  updatePrompter(dt: number) {
    const b = this.boss!, s = b.s, { x0, x1, floor } = this.d.boss, rest = floor * T - 54, tx = b.side > 0 ? (x1 - 5) * T : (x0 + 5.5) * T
    if (b.air) { this.flight = Math.min(1, this.flight + dt / 1.15); const k = (1 - Math.cos(this.flight * Math.PI)) / 2, far = Math.abs(tx - this.fromX) > 20; s.setPosition(this.fromX + (tx - this.fromX) * k, far ? rest - Math.sin(this.flight * Math.PI) * 100 : rest - 136 * (1 - k)); if (this.flight >= 1) { b.air = false; this.flight = 0 } }
    else s.setPosition(tx, rest + Math.sin(this.clock * 2.4) * 5)
    this.swapT += dt; if (this.swapT > 7 || this.hits >= 6) this.swapMask()
    const solid = this.mask === this.world; s.setAlpha(solid ? 1 : .35 + Math.sin(this.clock * 9) * .08); s.setFlipX(this.p.x > s.x)
    b.hurt > 0 ? s.setTintFill(0xffffff) : s.clearTint()
    for (const x of [-26, 0, 26]) this.ropes.lineStyle(1, 0xd8cce0, solid ? .7 : .25).lineBetween(s.x + x * .5, -20, s.x + x, s.y - 30)
    if (solid) this.physics.overlap(s, this.shots, (_a, o) => {
      const shot = o as Spr; if (!shot.active) return
      this.killShot(shot); b.hp--; this.hits++; b.hurt = .07; audio.sfx.hit(); this.nextAct()
    })
    if (b.hp <= 0) return this.win()
    if (solid && this.physics.overlap(this.p, s)) this.hurtPlayer(s.x)
    this.drawBar(solid)
  }
  nextAct() {
    const b = this.boss!, ph = b.hp <= b.max / 3 ? 2 : b.hp <= b.max * 2 / 3 ? 1 : 0
    if (ph > b.phase) { b.phase = ph; b.stun = Math.min(b.stun, .5); this.pop(b.s.x, b.s.y - 66, this.d.boss.acts[ph - 1], '#e2653a'); this.dropHeart((this.d.boss.x0 + 15) * T, this.d.boss.floor * T - 14) }
  }
  drawBar(open: boolean) {
    const b = this.boss!, w = 240; this.bar.fillStyle(0x0d1620).fillRect(119, 249, w + 2, 9).fillStyle(0x3a4d5b).fillRect(120, 250, w, 7).fillStyle(open ? 0xffd98a : 0xe2653a).fillRect(120, 250, w * b.hp / b.max, 7).fillStyle(0x0d1620).fillRect(200, 250, 1, 7).fillRect(280, 250, 1, 7)
  }
  bossStep(step: number, bar: number) {
    if (this.rules) return this.rules.bossStep(step, bar)
    if (this.d.boss.kind === 'prompter') return this.prompterStep(step, bar)
    if (this.d.boss.kind === 'tuner') return this.tunerStep(step, bar)
    if (this.d.boss.kind === 'algorithm') return this.algoStep(step, bar)
    if (this.d.boss.kind === 'dividers') return this.dividersStep(step)
    if (this.d.boss.kind === 'press') return this.pressStep()
    if (this.d.boss.kind === 'noise') return this.noiseStep(step, bar)
    if (this.d.boss.kind === 'kit') return this.kitStep(step, bar)
    const b = this.boss!, { x0, x1, floor } = this.d.boss; if (b.stun > 0 || this.busy || b.air) return
    if (step === 0) {
      if (bar % 4 === 3) { b.side *= -1; const tx = b.side > 0 ? (x1 - 5) * T : (x0 + 5.5) * T; b.s.setVelocity((tx - b.s.x) / .9, -405); b.air = true; return }
      this.stomp(b.s.x, floor * T)
    }
    if (b.phase >= 1 && step === 4 || b.phase === 2 && step === 2) {
      const gx = Math.floor(this.p.x / 32) * 32 + 16, y = (floor - 11) * T
      const q = this.physics.add.sprite(gx, y, 'quant', 1).setDepth(4) as Spr; q.body.setAllowGravity(false).setSize(26, 28); this.hazards.push({ s: q, kind: 'quant', t: .5 }); audio.sfx.clink()
    }
  }
  stomp(x: number, y: number) {
    audio.sfx.boom(); this.cameras.main.shake(110, .005)
    for (const d of [-1, 1]) { const w = this.physics.add.sprite(x + d * 34, y - 9, 'wave', 0).setDepth(4).setFlipX(d < 0) as Spr; w.body.setAllowGravity(false).setSize(12, 11).setOffset(4, 8); w.setVelocityX(d * (125 + this.boss!.phase * 18)); this.hazards.push({ s: w, kind: 'wave', t: 3 }) }
  }
  dropHazard(h: { s: Spr; kind: string }, quiet = false) { if (!quiet) this.burst(h.s.x, h.s.y, h.kind === 'wave' ? 0xffd98a : 0x9db4c2, 8); h.s.destroy(); this.hazards = this.hazards.filter(o => o !== h) }
  updateHazards(dt: number) {
    const { x0, x1, floor } = this.d.boss
    for (const h of this.hazards.slice()) {
      h.t -= dt
      if (h.kind === 'wave') { h.s.setFrame(Math.floor(this.clock * 12) % 2); if (h.t <= 0 || h.s.x < (x0 + 1) * T || h.s.x > (x1 + .5) * T) { this.dropHazard(h); continue } }
      else if (h.kind === 'back') { if (h.t <= 0 || !this.boss) this.dropHazard(h); continue }
      else if (h.kind === 'scream') { const hit = (this.shots.getChildren() as Spr[]).find(o => o.active && Math.abs(o.x - h.s.x) < 14 && Math.abs(o.y - h.s.y) < 14); if (hit) { this.killShot(hit); audio.sfx.hit(); this.dropHazard(h); continue } h.s.setFrame(Math.floor(this.clock * 12) % 2); if (h.t <= 0) { this.dropHazard(h); continue } }
      else if (h.kind === 'page' || h.kind === 'tone') { if (h.t <= 0 || h.s.y > floor * T - 6 || h.s.x < (x0 + 1) * T || h.s.x > (x1 + .5) * T) { this.dropHazard(h); continue } }
      else { if (h.t <= 0) h.s.setVelocityY(300); else h.s.setAlpha(.5 + .5 * Math.sin(this.clock * 40)); if (h.s.y > floor * T - 16) { audio.sfx.boom(); this.dropHazard(h); continue } if (h.t > 0) continue; h.s.setAlpha(1) }
      if (this.physics.overlap(this.p, h.s)) this.hurtPlayer(h.s.x)
    }
  }
  updateBoss(dt: number) {
    const b = this.boss; this.bar.clear(); if (!b || this.bossState !== 'fight') return
    const s = b.s, floor = this.d.boss.floor * T; b.guard -= dt; b.hurt -= dt
    if (this.rules) return this.rules.updateBoss(dt)
    if (this.d.boss.kind === 'prompter') return this.updatePrompter(dt)
    if (this.d.boss.kind === 'tuner') return this.updateTuner(dt)
    if (this.d.boss.kind === 'algorithm') return this.updateAlgo(dt)
    if (this.d.boss.kind === 'dividers') return this.updateDividers(dt)
    if (this.d.boss.kind === 'press') return this.updatePress(dt)
    if (this.d.boss.kind === 'noise') return this.updateNoise(dt)
    if (this.d.boss.kind === 'kit') return this.updateKit(dt)
    if (b.air && s.body.blocked.down && s.body.velocity.y >= 0) { b.air = false; s.setVelocityX(0); this.stomp(s.x, floor) }
    if (b.stun > 0) { b.stun -= dt; if (b.stun <= 0) { b.guard = 2.2; s.setFrame(0) } }
    const swing = b.stun > 0 ? 58 + Math.sin(this.clock * 50) * 2 : Math.sin((this.beat.step + this.beat.acc / audio.EIGHTH) * Math.PI / 2) * (26 + b.phase * 7)
    b.arm.setPosition(s.x, s.y + 24).setAngle(swing)
    b.hurt > 0 ? s.setTintFill(0xffffff) : s.clearTint()
    this.physics.overlap(s, this.shots, (_a, o) => {
      const shot = o as Spr; if (!shot.active) return
      this.killShot(shot); if (b.stun <= 0) { audio.sfx.clink(); return }
      b.hp--; b.hurt = .07; audio.sfx.hit()
      this.nextAct()
    })
    if (b.hp <= 0) return this.win()
    if (b.stun <= 0 && this.physics.overlap(this.p, s)) this.hurtPlayer(s.x)
    this.drawBar(b.stun > 0)
  }
  win() {
    const b = this.boss!, { x0, x1, floor } = this.d.boss
    this.bossState = 'won'; this.bar.clear(); this.barName.setVisible(false); for (const h of this.hazards.slice()) this.dropHazard(h)
    for (let i = 0; i < 9; i++) this.time.delayedCall(i * 130, () => { this.burst(b.s.x + Phaser.Math.Between(-30, 30), b.s.y + Phaser.Math.Between(-45, 45), i % 2 ? 0xffd98a : 0x93552f, 18); audio.sfx.crack() })
    b.s.body.enable = false; this.tweens.add({ targets: [b.s, b.arm], alpha: 0, angle: 24, y: '+=30', delay: 500, duration: 800, onComplete: () => { b.s.destroy(); b.arm.destroy(); this.boss = null } })
    this.time.delayedCall(1700, () => {
      this.busy = true; clearPresses(); this.p.setVelocityX(0); const nx = this.p.x > (x0 + x1) / 2 * T ? this.p.x - 70 : this.p.x + 70
      this.npc = this.add.sprite(nx, floor * T - 20, this.d.skin.npc, 0).setDepth(4).setAlpha(0).setFlipX(nx > this.p.x); this.face = nx > this.p.x ? 1 : -1; this.p.setFlipX(this.face < 0)
      this.tweens.add({ targets: this.npc, alpha: 1, duration: 500 }); if (this.d.power.kind === 'light') this.setWorld(1); else this.powerSound(); this.talk(0)
    })
  }
  talk(i: number) {
    this.msg?.destroy(); if (i >= this.d.ending.length) return this.finish()
    this.msg = label(this, 240, 40, this.d.ending[i], 8, '#f3e9d2', 380).setOrigin(.5, 0).setScrollFactor(0).setDepth(35).setAlign('center').setShadow(1, 1, '#0d1620', 0)
    this.time.delayedCall(4200, () => this.talk(i + 1))
  }
  finish() {
    this.done = true; saveStage(this.d.id, this.got); const add = (o: Phaser.GameObjects.Components.ScrollFactor & Phaser.GameObjects.Components.Depth) => { o.setScrollFactor(0); o.setDepth(50) }
    add(this.add.rectangle(0, 0, 480, 270, 0x0b1218, .88).setOrigin(0))
    add(label(this, 240, 18, 'Η ΠΙΣΤΑ ΤΕΛΕΙΩΣΕ', 16, '#ffe2a0').setOrigin(.5, 0))
    const m = Math.floor(this.clock / 60), s = String(Math.floor(this.clock % 60)).padStart(2, '0')
    add(label(this, 240, 46, `Χρόνος ${m}:${s}     Ήττες ${this.deaths}     Δίσκοι ${this.got.size}/${this.d.records.length}`).setOrigin(.5, 0))
    add(label(this, 240, 70, this.d.five ?? '5 δίσκοι που τον καθόρισαν', 8, '#7fd6c4').setOrigin(.5, 0))
    this.d.records.forEach((r, i) => { const ok = this.got.has(i), y = 98 + i * 23; add(this.add.sprite(52, y, ok ? 'cover-' + r.cover : 'cover-none')); add(label(this, 72, y - 4, ok ? r.real : '. . . . . . .', 8, ok ? '#f3e9d2' : '#5d7488')) })
    add(label(this, 240, 218, this.got.size === this.d.records.length ? `Νέος βοηθός στις άλλες πίστες: ${this.d.assist}` : 'Βρες και τους πέντε για να γίνει βοηθός σου.', 8, '#ffd98a').setOrigin(.5, 0))
    add(label(this, 240, 244, 'ΑΛΜΑ για επιστροφή', 8, '#c9dcd8').setOrigin(.5, 0)); clearPresses()
  }

  scenery() {
    const sx = this.cameras.main.scrollX
    for (const l of this.layers) { l.o.tilePositionX = Math.round(sx * l.k + this.clock * 1000 * l.drift); }
    for (const k of this.skies) k.o.setAlpha(Phaser.Math.Clamp(Math.min(this.p.x - k.x0, k.x1 - this.p.x) / 90, 0, 1))
    this.sea.x = sx; this.sea.tilePositionX = sx + this.clock * 14; this.sea.y = (this.d.sea - .4) * T + Math.sin(this.clock * 1.3) * 2
    if (this.npc?.active) this.npc.setFrame(Math.floor(this.clock * 2) % 2)
    this.hud.forEach((h, i) => h.setFrame(i < this.hp ? 0 : 1))
    this.hudBass.clear(); if (this.hasBass && !this.d.swell) { const k = Phaser.Math.Clamp(1 - this.bassCd / 1.1, 0, 1); this.hudBass.fillStyle(0x0d1620).fillRect(54, 28, 32, 5).fillStyle(k >= 1 ? 0x7fd6c4 : 0x5d7488).fillRect(55, 29, 30 * k, 3) }
    if (this.hasBass && this.d.power.kind === 'paste') for (let i = 0; i < 2; i++) this.hudBass.fillStyle(0x0d1620).fillRect(53 + i * 17, 26, 15, 10).fillStyle(i < this.pagesLeft ? 0xfffaf0 : 0x5d7488).fillRect(54 + i * 17, 27, 13, 8)
    if (this.hasBass && this.d.power.kind === 'dash') { const w = 1 - this.offBeat() / audio.EIGHTH; this.hudBass.fillStyle(0x0d1620).fillRect(53, 26, 44, 10).fillStyle(0x3a4d5b).fillRect(54, 27, 28, 8).fillStyle(0xff5ab0).fillRect(54, 27, 28 * this.heat, 8).fillStyle(w > .49 ? 0xffe2a0 : 0x5d7488).fillCircle(90, 31, 1.5 + 3 * w) }
    // Eight bars of tide: four low, four high, and where the tune is now.
    if (this.d.swell && !this.done) for (let i = 0; i < 8; i++) { const now = this.beat.bar % 8 === i, h = i < 4 ? 3 : 8, x = (this.hasBass ? 54 : 14) + i * 6; this.hudBass.fillStyle(0x0d1620).fillRect(x - 1, 35 - h, 6, h + 2).fillStyle(now ? 0xffe2a0 : i < 4 ? 0x5d9aa0 : 0xb8583a).fillRect(x, 36 - h, 4, h) }
    // Order draws its grid across the sky; it frays as the boss loses the metre.
    this.grid.clear(); if (this.bossState === 'fight' && this.boss && this.d.boss.kind === 'metronome') { const a = [.3, .18, .08][this.boss.phase]; this.grid.lineStyle(1, 0xc9dcd8, a); const j = this.boss.phase * 5; for (let x = 0; x <= 480; x += 32) this.grid.lineBetween(x, 0, x + Math.sin(this.clock * 3 + x) * j, 270); for (let y = 0; y <= 270; y += 32) this.grid.lineBetween(0, y, 480, y + Math.sin(this.clock * 2 + y) * j) }
  }
}
