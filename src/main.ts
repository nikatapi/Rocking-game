import Phaser from 'phaser'
import '@fontsource/press-start-2p/greek.css'
import '@fontsource/press-start-2p/latin.css'
import { bindInput, held, press, release, pressed, clearPresses } from './engine/input'
import * as audio from './engine/audio'
import { makeBackdrops, makeSprites } from './engine/art'
import { StageScene } from './engine/StageScene'
import { STAGES, complete, progress } from './stages'
import { label } from './engine/ui'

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
  pick = -1; name!: Phaser.GameObjects.Text; info!: Phaser.GameObjects.Text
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
    const touch = matchMedia('(pointer:coarse)').matches
    label(this, 240, 186, touch ? 'Παίξε με τα κουμπιά στην οθόνη' : 'Κίνηση: βέλη ή A/D     Άλμα: Space ή Z\nΔίσκος: X ή J     Δύναμη: C ή K\nΒοηθός: V     Παύση: P     Ήχος: M', 8, '#c9dcd8').setOrigin(.5, 0).setAlign('center')
    const go = label(this, 240, 238, touch ? 'ΑΓΓΙΞΕ ΓΙΑ ΝΑ ΞΕΚΙΝΗΣΕΙΣ' : 'ΠΑΤΑ SPACE ΓΙΑ ΝΑ ΞΕΚΙΝΗΣΕΙΣ', 8, '#ffd98a').setOrigin(.5, 0)
    this.tweens.add({ targets: go, alpha: .25, duration: 600, yoyo: true, repeat: -1 })
    this.name = label(this, 240, 130, '', 8, '#7fd6c4').setOrigin(.5, 0).setAlign('center'); this.info = label(this, 240, 160, '', 8, '#c9dcd8').setOrigin(.5, 0)
    // First visit starts at the first unfinished stage; after a win, move on to it.
    if (this.pick < 0 || progress()[STAGES[this.pick].id]?.cleared) { const next = STAGES.findIndex(s => !progress()[s.id]?.cleared); this.pick = next >= 0 ? next : Math.max(0, this.pick) }
    this.choose(0)
    // Tap left or right of the middle to change stage, the middle to start.
    this.input.on('pointerdown', (e: Phaser.Input.Pointer) => e.y > 115 && e.y < 180 && Math.abs(e.x - 240) > 90 ? this.choose(e.x < 240 ? -1 : 1) : this.go())
    this.beat.reset()
  }
  choose(d: number) {
    this.pick = (this.pick + d + STAGES.length) % STAGES.length; const s = STAGES[this.pick], p = progress()[s.id]
    this.name.setText(`◀   ${this.pick + 1}. ${s.editor}   ▶\n${s.title}`)
    this.info.setText(!p?.cleared ? 'Νέα πίστα' : complete(s) ? 'Όλοι οι δίσκοι. Βοηθός έτοιμος.' : `Δίσκοι ${p.records.length}/${s.records.length}`)
  }
  go() { this.scene.start('stage', STAGES[this.pick]) }
  update(_t: number, dt: number) {
    this.beat.update(dt / 1000); this.clouds.tilePositionX += dt * .008; this.sea.tilePositionX += dt * .012
    if (pressed('mute')) audio.toggleMute()
    if (pressed('left')) this.choose(-1); if (pressed('right')) this.choose(1)
    if (pressed('jump')) this.go()
  }
}

const game = new Phaser.Game({
  type: Phaser.AUTO, parent: 'game', width: 480, height: 270, pixelArt: true, roundPixels: true, backgroundColor: '#0b1218',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  physics: { default: 'arcade', arcade: { gravity: { x: 0, y: 900 }, debug: false } },
  scene: [Boot, Title, StageScene],
})
bindInput(audio.unlock)
addEventListener('visibilitychange', () => {
  audio.background(document.hidden)
  if (document.hidden && game.scene.isActive('stage')) (game.scene.getScene('stage') as StageScene).wantPause = true
})
// Hook for the automated playthrough in test/.
;(window as any).__rk = { game, held, press, release }
