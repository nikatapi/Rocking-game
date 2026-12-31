import Phaser from 'phaser'
import type { StageData } from '../stages/types'
import { STAGES, complete, progress } from '../stages'
import { Pen, hash } from './art'
import * as audio from './audio'
import { clearPresses, held, pressed } from './input'
import { label } from './ui'

type Spr = Phaser.Types.Physics.Arcade.SpriteWithDynamicBody

/** The newsroom on New Year's Eve: a lobby, one bay per stage, and a shutter for the editors still to come. */
const FLOOR = 212, LOBBY = 216, BAY = 160, SHUT = 150, DOOR = 54, RUN = 160
const doorX = (i: number) => LOBBY + i * BAY + DOOR
const plate = (d: StageData) => d.editor.split(' ').pop()!.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase()

/** Wall, wainscot and floor for w pixels, then whatever the room holds. */
function room(s: Phaser.Scene, key: string, w: number, seed: number, draw: (p: Pen) => void) {
  if (s.textures.exists(key)) return key
  const p = new Pen(w, 270)
  p.r(0, 0, w, FLOOR, '#3a3152').r(0, 0, w, 14, '#1d1830').r(0, 14, w, 2, '#5c4a6e')
  for (let x = 0; x < w; x += 16) p.r(x, 16, 1, 150, '#352c4b')
  p.r(0, 166, w, FLOOR - 166, '#4e3440').r(0, 166, w, 3, '#8a5f52').r(0, FLOOR - 5, w, 5, '#2c1f2c'); for (let x = 4; x < w; x += 20) p.r(x, 173, 14, 30, '#452d39').r(x, 173, 14, 1, '#69454a')
  p.r(0, FLOOR, w, 58, '#6b4634').r(0, FLOOR, w, 2, '#b98a5c')
  for (let y = 0, k = 0; y < 58; y += 9, k++) { p.r(0, FLOOR + y + 8, w, 1, '#4c3028'); for (let x = Math.floor(hash(k, seed) * 40); x < w; x += 46) p.r(x, FLOOR + y + (k ? 0 : 2), 1, 8, '#4c3028') }
  draw(p); s.textures.addCanvas(key, p.cv); return key
}
const WIN = { x: 113, y: 52, w: 38, h: 64 }
function pane(p: Pen, x: number, y: number, w: number, h: number, seed: number) {
  p.r(x - 3, y - 3, w + 6, h + 6, '#8a5f52'); for (let j = 0; j < h; j++) p.r(x, y + j, w, 1, j < h * .5 ? '#141c3a' : '#1e2a50')
  for (let i = 0, a = x; a < x + w; i++) { const bw = Math.min(x + w - a, 7 + Math.floor(hash(i, seed) * 8)), bh = 10 + Math.floor(hash(i, seed + 1) * h * .4); p.r(a, y + h - bh, bw, bh, '#0e1428'); for (let b = 3; b < bh - 2; b += 5) for (let c = 2; c < bw - 2; c += 4) if (hash(a + c, b + seed) > .5) p.r(a + c, y + h - bh + b, 2, 2, '#ffcf7a'); a += bw }
  p.r(x + w / 2 - 1, y, 2, h, '#8a5f52').r(x, y + h / 2 - 1, w, 2, '#8a5f52').r(x - 5, y + h + 3, w + 10, 3, '#b98a5c').r(x - 3, y + h, w + 6, 3, '#e8f0ff')
}
/** What stands under each window, in turn. */
const DESKS: ((p: Pen) => void)[] = [
  p => { p.r(98, 182, 56, 4, '#b98a5c').r(101, 186, 4, 26, '#6b4634').r(147, 186, 4, 26, '#6b4634').r(116, 162, 24, 16, '#1d1830').r(118, 164, 20, 12, '#7fd6c4').r(120, 166, 12, 1, '#1d4a4a').r(120, 169, 15, 1, '#1d4a4a').r(120, 172, 8, 1, '#1d4a4a').r(126, 178, 4, 4, '#1d1830').r(103, 176, 6, 6, '#e2653a').r(109, 177, 2, 3, '#e2653a').r(143, 178, 9, 4, '#f4ecd6') },
  p => { for (const [x, y] of [[98, 192], [126, 192], [112, 172]]) { p.r(x, y, 26, 20, '#a8743e').r(x, y, 26, 3, '#d5a05a').r(x, y + 17, 26, 3, '#6b4634'); for (let i = 0; i < 7; i++) p.r(x + 3 + i * 3, y - 4 + i % 2, 2, 6, ['#e24a8a', '#7fd6c4', '#ffd98a', '#4a9ad0'][i % 4]) } },
  p => { p.r(98, 176, 34, 36, '#1d1a26').r(98, 176, 34, 7, '#4a4458').r(102, 178, 2, 2, '#ffd98a').r(107, 178, 2, 2, '#ffd98a').r(126, 178, 3, 3, '#e04a4a').r(101, 186, 28, 23, '#35303f'); for (let i = 0; i < 28; i += 3) p.r(101 + i, 186, 1, 23, '#24202c'); p.line(145, 206, 150, 160, '#8a5a34', 3).disc(143, 204, 7, '#c23a2a').disc(145, 195, 5, '#c23a2a').r(148, 155, 6, 7, '#2a2230') },
  p => { p.r(124, 202, 5, 10, '#6b4634'); for (let i = 0; i < 4; i++) for (let y = 0; y < 16; y++) p.r(126 - (4 + i * 3 + y * .75), 150 + i * 12 + y, 2 * (4 + i * 3 + y * .75), 1, y > 12 ? '#1f5a3a' : '#2f7a4a'); for (let i = 0; i < 13; i++) p.r(112 + hash(i, 5) * 27, 168 + hash(i, 6) * 32, 3, 3, ['#e04a4a', '#ffd98a', '#7fd6c4'][i % 3]); p.r(125, 144, 3, 9, '#ffe2a0').r(122, 147, 9, 3, '#ffe2a0').r(100, 202, 12, 10, '#c23a4a').r(105, 202, 2, 10, '#ffe2a0').r(140, 204, 12, 8, '#4a9ad0').r(145, 204, 2, 8, '#fff') },
]

export class HubScene extends Phaser.Scene {
  p!: Spr; beat = new audio.Beat(); clock = 0; near = -1; leaving = false; face = 1; coyote = 0; buffer = 0; rising = false
  fars: { far: Phaser.GameObjects.TileSprite; mid: Phaser.GameObjects.TileSprite }[] = []; crew: Phaser.GameObjects.Sprite[] = []
  bulbs!: Phaser.GameObjects.Graphics; card!: Phaser.GameObjects.Container; who!: Phaser.GameObjects.Text; what!: Phaser.GameObjects.Text; how!: Phaser.GameObjects.Text; touch = false
  constructor() { super('hub') }

  /** from: the stage the player just left. Without it they start at the first one still unfinished. */
  create({ from }: { from?: string } = {}) {
    console.info('rk:hub') // test/device.sh waits for this
    Object.assign(this, { clock: 0, near: -1, leaving: false, face: 1, coyote: 0, buffer: 0, rising: false, fars: [], crew: [] })
    this.touch = matchMedia('(pointer:coarse)').matches
    clearPresses(); audio.setMood('hub'); this.beat.reset()
    const save = progress(), n = STAGES.length, W = LOBBY + n * BAY + SHUT, cleared = STAGES.filter(d => save[d.id]?.cleared).length
    this.physics.world.setBounds(0, -100, W, 500); this.cameras.main.setBounds(0, 0, W, 270).setRoundPixels(true)
    const pad = document.getElementById('pad'), btn = pad?.querySelector('[data-k=bass]'); pad?.classList.remove('helper'); pad?.classList.add('hub'); if (btn) btn.textContent = 'ΜΠΕΣ'

    // Where the buttons really are, in screen pixels, for test/device.sh.
    for (const k of ['right', 'bass']) { const r = pad?.querySelector(`[data-k=${k}]`)?.getBoundingClientRect(), q = devicePixelRatio; if (r) console.info(`rk:btn-${k} ${Math.round((r.left + r.width / 2) * q)} ${Math.round((r.top + r.height / 2) * q)} view ${Math.round(innerWidth * q)}x${Math.round(innerHeight * q)}`) }
    this.lobby(save, cleared)
    STAGES.forEach((d, i) => this.bay(d, i, save[d.id]))
    this.add.image(LOBBY + n * BAY, 0, room(this, 'h-shut', SHUT, 9, p => {
      p.r(22, 122, 76, 90, '#1d1830').r(26, 126, 68, 86, '#6a6478'); for (let y = 128; y < FLOOR; y += 6) p.r(26, y, 68, 1, '#4a4458').r(26, y + 1, 68, 1, '#8a849a'); p.r(54, 204, 12, 4, '#ffd98a')
    })).setOrigin(0).setDepth(-10)
    label(this, LOBBY + n * BAY + 60, 72, 'Πίσω από το\nρολό ακούγονται\nκι άλλοι.', 8, '#c9b8d8').setOrigin(.5, 0).setAlign('center').setDepth(-9)

    this.bulbs = this.add.graphics().setDepth(-8)
    const ground = this.add.zone(W / 2, FLOOR + 30, W, 60); this.physics.add.existing(ground, true)
    const last = STAGES.findIndex(d => d.id === from), next = STAGES.findIndex(d => !save[d.id]?.cleared), at = last >= 0 ? last : next >= 0 ? next : 0
    this.p = this.physics.add.sprite(doorX(at), FLOOR - 15, 'hero', 0).setDepth(5); this.p.body.setSize(11, 25).setOffset(7, 3); this.p.setCollideWorldBounds(true); this.physics.add.collider(this.p, ground)
    this.cameras.main.startFollow(this.p, true, .16, .1, 0, 0).setDeadzone(16, 200).fadeIn(350, 11, 18, 24); this.cameras.main.centerOnX(this.p.x)

    const bg = this.add.rectangle(0, 0, 316, 46, 0x0d1620, .94).setStrokeStyle(1, 0xffd98a)
    this.who = label(this, 0, -17, '', 8, '#ffe2a0').setOrigin(.5, 0); this.what = label(this, 0, -4, '', 8, '#f3e9d2').setOrigin(.5, 0); this.how = label(this, 0, 9, '', 8, '#7fd6c4').setOrigin(.5, 0)
    this.card = this.add.container(240, 243, [bg, this.who, this.what, this.how]).setScrollFactor(0).setDepth(30).setVisible(false)
    // Tapping a door goes straight in. The short wait keeps the tap that opened this room from counting twice.
    this.input.on('pointerdown', (e: Phaser.Input.Pointer) => { if (this.clock < .6) return; const i = STAGES.findIndex((_, k) => Math.abs(e.worldX - doorX(k)) < 34); if (i >= 0 && e.worldY > 84 && e.worldY < FLOOR + 6) this.enter(i) })

    if (cleared === n) { // Everyone is back: it strikes midnight.
      label(this, 0, 28, 'ΚΑΛΗ ΧΡΟΝΙΑ!', 16, '#ffe2a0').setOrigin(.5, 0).setScrollFactor(0).setX(240).setDepth(20).setShadow(2, 2, '#a83a3a', 0)
      this.add.particles(0, 0, 'dot', { x: { min: 0, max: 480 }, y: -6, lifespan: 5200, speedY: { min: 35, max: 70 }, speedX: { min: -14, max: 14 }, tint: [0xe24a8a, 0x7fd6c4, 0xffd98a, 0x4a9ad0], frequency: 90 }).setScrollFactor(0).setDepth(6)
    }
  }

  lobby(save: ReturnType<typeof progress>, cleared: number) {
    const total = STAGES.reduce((a, d) => a + d.records.length, 0), got = STAGES.flatMap(d => d.records.map((r, i) => save[d.id]?.records.includes(i) ? r.cover : '')), found = got.filter(Boolean).length
    this.add.image(0, 0, room(this, 'h-lobby', LOBBY, 3, p => {
      p.r(16, 44, 134, 92, '#8a5f52').r(19, 47, 128, 86, '#c8a070').r(19, 47, 128, 2, '#e4c494') // cork board
      p.disc(182, 74, 21, '#8a5f52').disc(182, 74, 18, '#f4ecd6'); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; p.r(181 + Math.cos(a) * 15, 73 + Math.sin(a) * 15, 2, 2, '#23202c') }
      p.r(30, 186, 92, 18, '#a83a4a').r(30, 172, 92, 18, '#c24a58').r(24, 178, 10, 28, '#8a2c3c').r(118, 178, 10, 28, '#8a2c3c').r(75, 174, 1, 28, '#8a2c3c').r(32, 206, 4, 6, '#2c1f2c').r(116, 206, 4, 6, '#2c1f2c').r(40, 176, 14, 12, '#ffd98a')
      p.r(176, 190, 16, 22, '#a8743e').line(184, 190, 176, 164, '#2f7a4a', 3).line(184, 190, 184, 158, '#3a8a54', 3).line(184, 190, 193, 166, '#2f7a4a', 3).line(184, 190, 168, 174, '#3a8a54', 2).line(184, 190, 200, 176, '#3a8a54', 2)
    })).setOrigin(0).setDepth(-10)
    // An hour to midnight; every editor who comes back moves the hand.
    const hand = this.add.graphics().setDepth(-9), min = -Math.PI / 2 + cleared / STAGES.length * Math.PI * 2, hour = -Math.PI / 2 - (1 - cleared / STAGES.length) * Math.PI / 6
    hand.lineStyle(2, 0x23202c).lineBetween(182, 74, 182 + Math.cos(hour) * 8, 74 + Math.sin(hour) * 8).lineStyle(1, 0xc23030).lineBetween(182, 74, 182 + Math.cos(min) * 13, 74 + Math.sin(min) * 13)
    label(this, 83, 52, `Η ΛΙΣΤΑ ${found}/${total}`, 8, '#4c2a1c').setOrigin(.5, 0).setDepth(-9)
    const cols = Math.max(10, Math.ceil(Math.sqrt(total * 1.9))), k = Math.min(.62, 118 / cols / 18), step = 118 / cols
    got.forEach((c, i) => this.add.image(24 + step * (i % cols + .5), 72 + step * Math.floor(i / cols) + (total > 60 ? 0 : 2), 'cover-' + (c || 'none')).setScale(k).setDepth(-9).setAlpha(c ? 1 : .45))
    label(this, 83, 118, `Συντάκτες ${cleared}/${STAGES.length}`, 8, '#4c2a1c').setOrigin(.5, 0).setDepth(-9)
  }

  bay(d: StageData, i: number, saved?: { cleared: boolean; records: number[] }) {
    const x0 = LOBBY + i * BAY, x = doorX(i), v = i % DESKS.length
    this.add.image(x0, 0, room(this, 'h-bay' + v, BAY, 20 + v * 7, p => {
      pane(p, WIN.x, WIN.y, WIN.w, WIN.h, 60 + v * 11); DESKS[v](p)
      p.r(DOOR - 31, 128, 62, 84, '#2c1f2c').r(DOOR - 28, 131, 56, 81, '#a8743e').r(DOOR - 28, 131, 56, 2, '#d5a05a').r(DOOR - 24, 135, 48, 77, '#0b1218') // frame
      p.r(DOOR - 50, 88, 100, 13, '#1d1830').r(DOOR - 50, 88, 100, 1, '#8a849a').r(DOOR - 51, 123, 102, 3, '#b98a5c')
    })).setOrigin(0).setDepth(-10)
    // The doorway opens on the stage's own scenery.
    const L = x - 24, top = 135, sky = this.textures.get(d.skin.sky).getSourceImage() as HTMLCanvasElement, key = 'h-door-' + d.id
    if (!this.textures.exists(key)) { const p = new Pen(48, 77); p.g.imageSmoothingEnabled = false; p.g.drawImage(sky, 120, 0, 160, 256, 0, 0, 48, 77); this.textures.addCanvas(key, p.cv) }
    this.add.image(L, top, key).setOrigin(0).setDepth(-9.9)
    const strip = (tex: string, y: number, h: number, k: number, z: number) => { const o = this.add.tileSprite(L, y, 48, h, tex).setOrigin(0).setDepth(z).setTileScale(k); o.tilePositionY = 256 - h / k; return o }
    this.fars.push({ far: strip(d.skin.far, FLOOR - 66, 60, .4, -9.8), mid: strip(d.skin.mid, FLOOR - 46, 46, .4, -9.7) })
    const glow = this.add.graphics().setDepth(-9.6); glow.fillStyle(0xffe2a0, .16).fillTriangle(L, FLOOR, L + 48, FLOOR, x, FLOOR - 24); glow.fillStyle(0xffe2a0, .2).fillPoints([{ x: L, y: FLOOR + 2 }, { x: L + 48, y: FLOOR + 2 }, { x: L + 60, y: FLOOR + 20 }, { x: L - 12, y: FLOOR + 20 }] as Phaser.Math.Vector2[], true)
    label(this, x, 91, plate(d), 8, saved?.cleared ? '#ffe2a0' : '#c9b8d8').setOrigin(.5, 0).setDepth(-9)
    d.records.forEach((r, k) => this.add.image(x - 40 + k * 20, 113, saved?.records.includes(k) ? 'cover-' + r.cover : 'cover-none').setDepth(-9))
    if (saved?.cleared) {
      const s = this.add.sprite(x + 46, FLOOR - 20, d.skin.npc, 0).setDepth(3).setFlipX(true); this.crew.push(s)
      if (complete(d)) this.add.image(x + 46, FLOOR - 52, 'cover-' + d.records[0].cover).setScale(.6).setDepth(3).setName('ready')
    }
  }

  update(_t: number, ms: number) {
    const dt = Math.min(ms / 1000, .05), p = this.p, b = p.body, cam = this.cameras.main; this.clock += dt; this.beat.update(ms / 1000)
    if (pressed('mute')) audio.toggleMute()
    const go = pressed('enter') || pressed('bass') || pressed('throw'), jump = pressed('jump'); pressed('assist')
    if (this.leaving) { b.setVelocityX(0); return }
    if (pressed('pause')) return this.back()
    const ground = b.blocked.down || b.touching.down, dir = (held.right ? 1 : 0) - (held.left ? 1 : 0)
    this.coyote = ground ? .1 : this.coyote - dt; this.buffer = jump ? .12 : this.buffer - dt
    b.setVelocityX(Phaser.Math.Linear(b.velocity.x, dir * RUN, .3)); if (!dir && Math.abs(b.velocity.x) < 6) b.setVelocityX(0)
    if (dir) this.face = dir
    if (this.buffer > 0 && this.coyote > 0) { b.setVelocityY(-300); this.buffer = this.coyote = 0; this.rising = true; audio.sfx.jump() }
    if (b.velocity.y >= 0) this.rising = false
    if (this.rising && !held.jump && b.velocity.y < -120) b.setVelocityY(b.velocity.y * .82)
    p.setFlipX(this.face < 0); b.setOffset(this.face < 0 ? 8 : 7, 3)
    p.setFrame(!ground ? (b.velocity.y < 0 ? 6 : 7) : Math.abs(b.velocity.x) > 24 && dir ? 2 + Math.floor(this.clock * 11) % 4 : Math.floor(this.clock * 1.8) % 2)

    const at = STAGES.findIndex((_, i) => Math.abs(p.x - doorX(i)) < 34)
    if (at !== this.near) { this.near = at; if (at >= 0) console.info('rk:near ' + at); this.card.setVisible(at >= 0); if (at >= 0) this.describe(at) }
    if (go && at >= 0) return this.enter(at)
    for (const f of this.fars) { f.far.tilePositionX += dt * 9; f.mid.tilePositionX += dt * 22 }
    this.crew.forEach((s, i) => { s.setFrame(Math.floor(this.clock * 2 + i * .5) % 2); if (Math.abs(p.x - s.x) > 6) s.setFlipX(p.x < s.x) })

    // Fairy lights, snow behind the glass, and a lit frame round the nearest door.
    const g = this.bulbs.clear(), x0 = Math.floor(cam.scrollX / 20) * 20, C = [0xe24a4a, 0xffd98a, 0x7fd6c4, 0x4a9ad0]
    for (let x = x0; x < cam.scrollX + 500; x += 20) {
      const i = x / 20, sag = (k: number) => 20 + Math.sin((k % 4) / 4 * Math.PI) * 9; g.lineStyle(1, 0x1d1830).lineBetween(x, sag(i), x + 20, sag(i + 1))
      const on = (i + Math.max(0, this.beat.step >> 1)) % 4 !== 0; g.fillStyle(C[i % 4], on ? .22 : 0).fillCircle(x, sag(i) + 3, 5).fillStyle(C[i % 4], on ? 1 : .35).fillRect(x - 1, sag(i) + 1, 3, 4)
    }
    g.fillStyle(0xe8f0ff, .85)
    STAGES.forEach((_, i) => { const wx = LOBBY + i * BAY + WIN.x; if (wx > cam.scrollX + 480 || wx + WIN.w < cam.scrollX) return; for (let k = 0; k < 12; k++) { const y = (hash(k, i) * WIN.h + this.clock * (7 + hash(k, 3) * 8)) % (WIN.h - 2), x = (hash(k, i + 40) * WIN.w + Math.sin(this.clock + k) * 3 + WIN.w) % (WIN.w - 1); g.fillRect(Math.round(wx + x), Math.round(WIN.y + y), 1, 1) } })
    if (at >= 0) g.lineStyle(2, 0xffe2a0, .65 + .35 * Math.sin(this.clock * 5)).strokeRect(doorX(at) - 27, 132, 54, FLOOR - 132)
  }

  describe(i: number) {
    const d = STAGES[i], s = progress()[d.id]
    this.who.setText(d.editor); this.what.setText(d.title)
    this.how.setText(`${!s?.cleared ? 'Λείπει ακόμα' : complete(d) ? 'Βοηθός έτοιμος' : `Δίσκοι ${s.records.length}/${d.records.length}`}  ·  ${this.touch ? 'ΜΠΕΣ' : 'C ή Enter: μπες'}`)
  }
  enter(i: number) {
    if (this.leaving) return
    this.leaving = true; this.p.setVelocity(0, 0); audio.sfx.door(); this.cameras.main.fadeOut(260, 11, 18, 24)
    this.tweens.add({ targets: this.p, x: doorX(i), alpha: 0, duration: 240 }); this.time.delayedCall(300, () => this.scene.start('stage', STAGES[i]))
  }
  back() { this.leaving = true; this.scene.start('title') }
}
