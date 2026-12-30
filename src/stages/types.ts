/** All positions are in 16px tiles. A stage is data only; the engine never names an editor. */
export interface StageData {
  /** Texture names and wording that differ per stage. */
  skin: {
    walker: string; gull: string; quant: string; heavy: string; npc: string; power: string; terrain: 'basalt' | 'theatre' | 'chalk'
    sky: string; far: string; mid: string; sea: string; wall?: string; cloudTint: number; rain: boolean
  }
  /** bass: shockwave. light: switches between the grey world (0) and the dream (1). voice: turns every curve upside down. */
  power: { kind: 'bass' | 'light' | 'voice'; button: string; found: string }
  /** What other stages gain once all five records here are found. */
  assist: string
  /** x, y, w, world. One-way ledges that exist in one world only. */
  planks?: [number, number, number, 0 | 1][]
  /** x, y, w, h, world. Walls that exist in one world only. */
  walls?: [number, number, number, number, 0 | 1][]
  /** n platforms along a graph around the axis y. World 1 mirrors the graph. */
  curves?: { x: number; y: number; n: number; gap: number; amp: number; kind: 'line' | 'sine' | 'beat' | 'flat' | 'steps'; k?: number; speed?: number }[]
  /** x, y. Numbered drums that throw the player up. */
  drums?: [number, number][]
  /** x, y, w, h. Updrafts, dream world only. */
  winds?: [number, number, number, number][]
  /** Linked pans: thrown discs weigh one side down and lift the other. */
  scales?: { left: number; right: number; y: number; range: number }[]
  id: string; editor: string; title: string; width: number; height: number; sea: number
  start: [number, number]
  /** x, y, w, h. Rock that blocks from every side. */
  solids: [number, number, number, number][]
  /** x, y, w. One-way ledges. */
  slabs: [number, number, number][]
  /** x, y, w, h. Grid blocks only the bass can break. */
  breaks: [number, number, number, number][]
  rivers: { x: number; w: number; water: number; head: [number, number]; to: [number, number]; lines: string[]; skin?: 'lift' | 'bird' }[]
  /** x, y. 3-tile platforms that roll a die when you land. */
  dice: [number, number][]
  enemies: { type: 'walker' | 'gull' | 'quant'; x: number; y: number; mirror?: string }[]
  records: { x: number; y: number; cover: string; real: string }[]
  hearts: [number, number][]
  checkpoints: [number, number][]
  signs: { x: number; y: number; text: string }[]
  /** Gig posters. `quote` must be the editor's own published words, verbatim. */
  posters: { x: number; y: number; art: string; artist: string; album: string; quote: string }[]
  /** Scenery that nods to a record. `text` shows in a bubble when the player is near. */
  props: { x: number; y: number; kind: string; text?: string; label?: string; dy?: number }[]
  /** Overlays that fade in over a stretch of the stage, in tiles. */
  skies: { x0: number; x1: number; kind: 'crimson' | 'aurora' | 'moon' }[]
  /** What a low note can do to an enemy: vanish, fly off, burst into discs. */
  chaos: [string, string, string]
  carvings: { x: number; y: number; text: string }[]
  cave: [number, number]
  bass: [number, number]
  boss: { x0: number; x1: number; floor: number; name: string; kind: 'metronome' | 'prompter' | 'tuner'; acts: [string, string] }
  ending: string[]
}
