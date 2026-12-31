import Phaser from 'phaser'
import '@fontsource/press-start-2p/greek.css'
import '@fontsource/press-start-2p/latin.css'
import { isTouch, bindInput, held, press, release, pressed, clearPresses } from './engine/input'
import * as audio from './engine/audio'
import { makeBackdrops, makeSprites } from './engine/art'
import { StageScene } from './engine/StageScene'
import { HubScene } from './engine/HubScene'
import { STAGES, progress } from './stages'
import { label, watchButtons } from './engine/ui'

class Boot extends Phaser.Scene {
  constructor() { super('boot') }
  create() {
    makeSprites(this); makeBackdrops(this)
    const go = () => this.scene.start('title')
    Promise.all([document.fonts.load("8px 'Press Start 2P'", 'ΑΒΓάέ'), document.fonts.load("8px 'Press Start 2P'", 'ABC')]).then(go, go)
  }
}

class Title extends Phaser.Scene {
  beat = new audio.Beat(); clouds!: Phaser.GameObjects.TileSprite; sea!: Phaser.GameObjects.TileSprite
  constructor() { super('title') }
  create() {
    console.info('rk:title')
    clearPresses(); audio.setMood('title')
    this.add.image(0, 0, 'sky').setOrigin(0)
    this.clouds = this.add.tileSprite(0, 10, 480, 128, 'clouds').setOrigin(0)
    this.add.tileSprite(0, 30, 480, 256, 'far').setOrigin(0)
    this.sea = this.add.tileSprite(0, 214, 480, 64, 'sea').setOrigin(0)
    this.add.rectangle(0, 0, 480, 270, 0x0b1218, .42).setOrigin(0)
    label(this, 240, 34, 'Η ΚΛΕΜΜΕΝΗ ΛΙΣΤΑ', 24, '#ffe2a0').setOrigin(.5, 0).setShadow(3, 3, '#a83a3a', 0)
    label(this, 240, 72, 'Παραμονές Πρωτοχρονιάς. Το Top 30 της σύνταξης εξαφανίστηκε, μαζί με τους συντάκτες που το ψήφισαν. Σε στέλνουν να τους βρεις έναν έναν.', 8, '#f3e9d2', 400).setOrigin(.5, 0)
    const touch = isTouch()
    label(this, 240, 186, touch ? 'Παίξε με τα κουμπιά στην οθόνη' : 'Κίνηση: βέλη ή A/D     Άλμα: Space ή Z\nΔίσκος: X ή J     Δύναμη: C ή K\nΒοηθός: V     Παύση: P     Ήχος: M', 8, '#c9dcd8').setOrigin(.5, 0).setAlign('center')
    const go = label(this, 240, 238, touch ? 'ΑΓΓΙΞΕ ΓΙΑ ΝΑ ΞΕΚΙΝΗΣΕΙΣ' : 'ΠΑΤΑ SPACE ΓΙΑ ΝΑ ΞΕΚΙΝΗΣΕΙΣ', 8, '#ffd98a').setOrigin(.5, 0)
    this.tweens.add({ targets: go, alpha: .25, duration: 600, yoyo: true, repeat: -1 })
    const save = progress(), back = STAGES.filter(d => save[d.id]?.cleared).length, found = STAGES.reduce((n, d) => n + (save[d.id]?.records.length ?? 0), 0)
    if (back) label(this, 240, 140, `Συντάκτες ${back}/${STAGES.length}     Δίσκοι ${found}/${STAGES.reduce((n, d) => n + d.records.length, 0)}`, 8, '#7fd6c4').setOrigin(.5, 0)
    this.input.on('pointerdown', () => this.go())
    this.beat.reset()
  }
  go() { this.scene.start('hub') }
  update(_t: number, dt: number) {
    this.beat.update(dt / 1000); this.clouds.tilePositionX += dt * .008; this.sea.tilePositionX += dt * .012
    if (pressed('mute')) audio.toggleMute()
    if (pressed('jump') || pressed('enter')) this.go()
  }
}

const V = Number(localStorage.getItem('v') ?? 0); localStorage.setItem('v', String(V + 1))
const vs: [string, object][] = [['plain', {}], ['no stencil', { stencil: false }], ['no stencil no depth', { stencil: false, depth: false }], ['smooth', { pixelArt: false, antialias: true, antialiasGL: true }], ['one texture', { render: { maxTextures: 1, pixelArt: true } }], ['kept', { preserveDrawingBuffer: true }], ['opaque', { transparent: true }], ['canvas', { type: Phaser.CANVAS }]]
if (V === 0) for (const o of [{}, { stencil: true }, { stencil: true, antialias: false }, { stencil: true, antialias: false, depth: false }, { antialias: false }, { alpha: false, antialias: false }, { alpha: false, stencil: true, antialias: false }]) { const c = document.createElement('canvas'); c.width = 480; c.height = 270; const g = c.getContext('webgl', o as WebGLContextAttributes) as WebGLRenderingContext | null, q = new Uint8Array(4); if (g) { g.clearColor(1, 0, 0, 1); g.clear(g.COLOR_BUFFER_BIT); g.readPixels(9, 9, 1, 1, g.RGBA, g.UNSIGNED_BYTE, q); console.info(`rk:raw ${JSON.stringify(o)} reads ${[...q]} state ${g.checkFramebufferStatus(g.FRAMEBUFFER)} error ${g.getError()}`) } }
setTimeout(() => { if (V < vs.length - 1) location.reload() }, 9000)
const game = new Phaser.Game({
  type: Phaser.AUTO, parent: 'game', width: 480, height: 270, pixelArt: true, roundPixels: true, backgroundColor: '#0b1218',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  physics: { default: 'arcade', arcade: { gravity: { x: 0, y: 900 }, debug: false } },
  scene: [Boot, Title, HubScene, StageScene], ...(vs[V] ?? vs[0])[1],
} as Phaser.Types.Core.GameConfig)
bindInput(audio.unlock); watchButtons('right', 'up', 'bass')
// For the Android check: what draws the game, whether it was ever cut off, and whether the picture has anything in it.
game.canvas?.addEventListener('webglcontextlost', () => console.info('rk:gl lost')); game.canvas?.addEventListener('webglcontextrestored', () => console.info('rk:gl restored'))
let told = ''
setInterval(() => {
  const r = game.renderer as Phaser.Renderer.WebGL.WebGLRenderer, gl = r?.gl, now = (['title', 'hub', 'stage'].find(k => game.scene.isActive(k)) ?? ''); if (!now || now === told) return; told = now
  const say = (c: string) => console.info(`rk:draw [${vs[V]?.[0]}] ${JSON.stringify(gl?.getContextAttributes?.() ?? {})} ${now} ${r.type === Phaser.WEBGL ? 'webgl' : 'canvas'} units ${r.maxTextures ?? 0} fps ${Math.round(game.loop.actualFps)} error ${gl ? gl.getError() : 0} lost ${gl ? gl.isContextLost() : false} pixels ${c}`)
  const got: string[] = [], at = [[240, 60], [100, 200], [380, 135]], next = () => { const q = at[got.length]; q ? r.snapshotPixel(q[0], q[1], c => { got.push((c as Phaser.Display.Color).rgba); setTimeout(next, 60) }) : say(got.join(' ')) }; setTimeout(next, 1500)
}, 1000)
addEventListener('visibilitychange', () => {
  audio.background(document.hidden)
  if (document.hidden && game.scene.isActive('stage')) (game.scene.getScene('stage') as StageScene).wantPause = true
})
/** Android's Back button: pauses or resumes a stage, leaves the newsroom for the title. 0 means there is nowhere left to go. */
const back = () => { if (game.scene.isActive('stage')) { press('pause'); release('pause'); return 1 } if (game.scene.isActive('hub')) { (game.scene.getScene('hub') as HubScene).back(); return 1 } return 0 }
/** For the tests in test/: straight into stage n, skipping the newsroom. */
const play = (n: number) => game.scene.getScenes(true)[0].scene.start('stage', STAGES[n])
;(window as any).__rk = { game, held, press, release, back, play, stages: STAGES }
