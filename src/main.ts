import Phaser from 'phaser'
import '@fontsource/press-start-2p/greek.css'
import '@fontsource/press-start-2p/latin.css'
import { bindInput, held, press, release, pressed, clearPresses } from './engine/input'
import * as audio from './engine/audio'
import { makeBackdrops, makeSprites } from './engine/art'
import { StageScene } from './engine/StageScene'
import { kalamoutsos } from './stages/kalamoutsos'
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
  constructor() { super('title') }
  create() {
    clearPresses(); audio.setMood('title')
    this.add.image(0, 0, 'sky').setOrigin(0)
    this.clouds = this.add.tileSprite(0, 10, 480, 128, 'clouds').setOrigin(0)
    this.add.tileSprite(0, 30, 480, 256, 'far').setOrigin(0)
    this.sea = this.add.tileSprite(0, 214, 480, 64, 'sea').setOrigin(0)
    this.add.rectangle(0, 0, 480, 270, 0x0b1218, .42).setOrigin(0)
    label(this, 240, 34, 'Η ΚΛΕΜΜΕΝΗ ΛΙΣΤΑ', 24, '#ffe2a0').setOrigin(.5, 0).setShadow(3, 3, '#a83a3a', 0)
    label(this, 240, 68, 'Πιλοτική πίστα: Αντώνης Καλαμούτσος', 8, '#f3e9d2').setOrigin(.5, 0)
    label(this, 240, 98, 'Παραμονές Πρωτοχρονιάς. Το Top 30 της σύνταξης εξαφανίστηκε και η Τάξη απλώνει το πλέγμα της στον Ατλαντικό. Σε στέλνουν να βρεις τον πρώτο συντάκτη.', 8, '#f3e9d2', 400).setOrigin(.5, 0)
    const touch = matchMedia('(pointer:coarse)').matches
    label(this, 240, 160, touch ? 'Χρησιμοποίησε τα κουμπιά κάτω από την οθόνη' : 'Κίνηση: βέλη ή A/D     Άλμα: Space ή Z\nΔίσκος: X ή J     Μπάσο: C ή K\nΠαύση: P     Ήχος: M', 8, '#c9dcd8').setOrigin(.5, 0).setAlign('center')
    const go = label(this, 240, 222, touch ? 'ΑΓΓΙΞΕ ΓΙΑ ΝΑ ΞΕΚΙΝΗΣΕΙΣ' : 'ΠΑΤΑ SPACE ΓΙΑ ΝΑ ΞΕΚΙΝΗΣΕΙΣ', 8, '#ffd98a').setOrigin(.5, 0)
    this.tweens.add({ targets: go, alpha: .25, duration: 600, yoyo: true, repeat: -1 })
    this.input.once('pointerdown', () => this.go())
    this.beat.reset()
  }
  go() { this.scene.start('stage', kalamoutsos) }
  update(_t: number, dt: number) {
    this.beat.update(dt / 1000); this.clouds.tilePositionX += dt * .008; this.sea.tilePositionX += dt * .012
    if (pressed('mute')) audio.toggleMute()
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
