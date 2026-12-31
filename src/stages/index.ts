import type { StageData } from './types'
import { kalamoutsos } from './kalamoutsos'
import { karadimitris } from './karadimitris'
import { lettas } from './lettas'
import { marinis } from './marinis'
import { orfanoudakis } from './orfanoudakis'
import { antoniadis } from './antoniadis'
import { tatsi } from './tatsi'
import { kourelis } from './kourelis'
import { pzarkadoulas } from './pzarkadoulas'
import { karagiannaki } from './karagiannaki'
import { zamparas } from './zamparas'
import { mavroeidis } from './mavroeidis'
import { volkas } from './volkas'
import { gzarkadoulas } from './gzarkadoulas'
import { sakkalis } from './sakkalis'
import { katapidis } from './katapidis'
import { koukas } from './koukas'
import { genitsaridis } from './genitsaridis'
import { sarakintsis } from './sarakintsis'
import { korovesis } from './korovesis'
import { xondrogiannis } from './xondrogiannis'
import { xouridas } from './xouridas'
import { moustakas } from './moustakas'
import { kouroudis } from './kouroudis'
export const STAGES: StageData[] = [kalamoutsos, karadimitris, lettas, marinis, orfanoudakis, antoniadis, tatsi, kourelis, pzarkadoulas, karagiannaki, zamparas, mavroeidis, volkas, gzarkadoulas, sakkalis, katapidis, koukas, genitsaridis, sarakintsis, korovesis, xondrogiannis, xouridas, moustakas, kouroudis]

/** Progress lives in the player's own browser. */
type Save = Record<string, { cleared: boolean; records: number[] }>
export function progress(): Save { try { return JSON.parse(localStorage.getItem('klemmeni-lista') ?? '{}') } catch { return {} } }
export function saveStage(id: string, records: Iterable<number>) {
  const s = progress(); s[id] = { cleared: true, records: [...new Set([...(s[id]?.records ?? []), ...records])].sort() }
  try { localStorage.setItem('klemmeni-lista', JSON.stringify(s)) } catch { /* private mode: play on without saving */ }
}
export const complete = (d: StageData) => (progress()[d.id]?.records.length ?? 0) >= d.records.length
