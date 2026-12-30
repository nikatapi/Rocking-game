/** All positions are in 16px tiles. A stage is data only; the engine never names an editor. */
export interface StageData {
  id: string; editor: string; title: string; width: number; height: number; sea: number
  start: [number, number]
  /** x, y, w, h. Rock that blocks from every side. */
  solids: [number, number, number, number][]
  /** x, y, w. One-way ledges. */
  slabs: [number, number, number][]
  /** x, y, w, h. Grid blocks only the bass can break. */
  breaks: [number, number, number, number][]
  rivers: { x: number; w: number; water: number; head: [number, number]; to: [number, number]; lines: string[] }[]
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
  props: { x: number; y: number; kind: string; text?: string }[]
  /** Overlays that fade in over a stretch of the stage, in tiles. */
  skies: { x0: number; x1: number; kind: 'crimson' | 'aurora' }[]
  /** What a low note can do to an enemy: vanish, fly off, burst into discs. */
  chaos: [string, string, string]
  carvings: { x: number; y: number; text: string }[]
  cave: [number, number]
  bass: [number, number]
  boss: { x0: number; x1: number; floor: number; name: string }
  ending: string[]
}
