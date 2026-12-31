import type Phaser from 'phaser'
import type { StageData } from '../stages/types'
import type { Pen } from './art'
import type { Foe, StageScene } from './StageScene'
import type { Song } from './audio'

/** What a stage does beyond the common rules. One is made each time the stage starts. */
export interface Rules {
  /** The power button. */
  use(): void
  update(dt: number): void
  sound(): void
  startBoss(): void
  bossStep(step: number, bar: number): void
  updateBoss(dt: number): void
  /** After a defeat in the boss fight; the engine has already restored its health and place. */
  resetBoss?(): void
  /** Which of the stage's songs should play now. */
  song(): string
  /** True when the rules have dealt with this enemy touching the player. */
  touch?(e: Foe): boolean
  /** Record i is visible but cannot be taken yet. */
  locked?(i: number): boolean
  /** Called when the player is put back after a fall or a defeat. */
  placed?(): void
}
/** A stage's own art, music and rules, kept beside its data. The engine never names an editor. */
export interface Mod {
  /** Record covers, the rescued editor, the sky and the far hills: the map shows these too. */
  badge(s: Phaser.Scene): void
  /** Everything else, painted when the stage opens. */
  art(s: Phaser.Scene): void
  terrain(p: Pen, d: StageData, ox: number, width: number, height: number): void
  songs: Record<string, Song>
  rules(s: StageScene): Rules
  /** What this editor does as a helper in another stage. `seen` are the enemies in view. */
  help(s: StageScene, seen: Foe[]): void
}
