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
  enemies: { type: 'walker' | 'gull' | 'quant'; x: number; y: number }[]
  records: { x: number; y: number; cover: string; real: string }[]
  hearts: [number, number][]
  checkpoints: [number, number][]
  signs: { x: number; y: number; text: string }[]
  carvings: { x: number; y: number; text: string }[]
  cave: [number, number]
  bass: [number, number]
  boss: { x0: number; x1: number; floor: number; name: string }
  ending: string[]
}
