import type { Mod } from '../engine/mod'

/** All positions are in 16px tiles. A stage is data only; the engine never names an editor. */
export interface StageData {
  /** Texture names and wording that differ per stage. */
  skin: {
    walker: string; gull: string; quant: string; heavy: string; npc: string; power: string; terrain: 'basalt' | 'theatre' | 'chalk' | 'circuit' | 'parchment' | 'plant' | 'reef' | 'venue' | 'own'
    sky: string; far: string; mid: string; sea: string; wall?: string; clouds?: string; popup?: string; cog?: string; block?: string; heal?: string; cloudTint: number; rain: boolean
  }
  /** bass: shockwave. light: switches between the grey world (0) and the dream (1). voice: turns every curve upside down. paste: drops a page to stand on, two per jump. fold: joins the two creases of a pair. dash: a burst nothing can touch, recharged at once when it starts on the beat. raft: throws a plank on the water to ride and steer. cable: plugs into the nearest socket overhead and swings from it. */
  power: { kind: 'bass' | 'light' | 'voice' | 'paste' | 'fold' | 'dash' | 'raft' | 'cable' | 'own'; button: string; found: string }
  /** What other stages gain once all five records here are found. */
  assist: string
  /** x, y, w, world. One-way ledges that exist in one world only. */
  planks?: [number, number, number, 0 | 1][]
  /** x, y, w, h, world. Walls that exist in one world only. */
  walls?: [number, number, number, number, 0 | 1][]
  /** n platforms along a graph around the axis y. World 1 mirrors the graph. */
  curves?: { x: number; y: number; n: number; gap: number; amp: number; kind: 'line' | 'sine' | 'beat' | 'flat' | 'steps'; k?: number; speed?: number }[]
  /** x, y. Pop-up windows that close shortly after you step on them. */
  popups?: [number, number][]
  /** Vertical beams. A pasted page stops them. With a beat they take turns. */
  lasers?: { x: number; y0: number; y1: number; beat?: 0 | 1 }[]
  /** Doors on a floor; only those with `to` lead anywhere. */
  doors?: { x: number; y: number; to?: [number, number] }[]
  /** n floor keys; the given record appears once all have been stepped on. */
  piano?: { x: number; y: number; n: number; record: number; step?: number }
  /** Pairs of creases, each at [x, floor y]. Folding on one puts the player on the other, at the same height above its floor. */
  folds?: { a: [number, number]; b: [number, number] }[]
  /** x, y, w. Ledges that exist on the map only and vanish when the player comes near. */
  fakes?: [number, number, number][]
  /** Pistons that slam from y0 to y1 on step 0 or 4 of the bar. */
  presses?: { x: number; y0: number; y1: number; beat: 0 | 4 }[]
  /** Stretches of floor that carry the player, in px per second. */
  belts?: { x: number; y: number; w: number; v: number; crowd?: boolean }[]
  /** n platforms on a wheel that ticks round with the beat. */
  wheels?: { x: number; y: number; r: number; n: number }[]
  /** This record appears once enough dashes on the beat have lit the place up. */
  heat?: { record: number }
  /** Rows of the sea's surface in the quiet and the loud half of the tune's eight bars. */
  swell?: { calm: number; loud: number }
  /** Castaways adrift at these columns; the given record appears once all are picked up. */
  souls?: { record: number; at: number[] }
  /** x, y0, y1, phase 0-1. Big drops that fall over and over. */
  tears?: [number, number, number, number][]
  /** Between these columns two shadows repeat the player's moves a little later, and hurt on contact. */
  shades?: { x0: number; x1: number }
  /** Heading over the records on the result screen, when they are not the five defining ones. */
  five?: string
  /** x, y, rope, sway. Sockets overhead for the cable: rope length and sideways drift in tiles. */
  sockets?: [number, number, number, number][]
  /** A raven that moves to its next perch when approached; at the last one it gives up the record. */
  raven?: { record: number; at: [number, number][] }
  /** x, y. Numbered drums that throw the player up. */
  drums?: [number, number][]
  /** x, y, w, h. Updrafts, dream world only. */
  winds?: [number, number, number, number][]
  /** Linked pans: thrown discs weigh one side down and lift the other. */
  scales?: { left: number; right: number; y: number; range: number }[]
  /** The stage's own art, music and rules. The kinds above are 'own' when this is set. */
  mod?: Mod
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
  boss: { x0: number; x1: number; floor: number; name: string; kind: 'metronome' | 'prompter' | 'tuner' | 'algorithm' | 'dividers' | 'press' | 'noise' | 'kit' | 'own'; acts: [string, string] }
  ending: string[]
}
