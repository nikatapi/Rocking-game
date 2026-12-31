/** Everything is synthesised here. All melodies are original; nothing quotes a real recording. */
export const EIGHTH = 0.215
let ctx: AudioContext | null = null, master: GainNode, noise: AudioBuffer
export let musicBus: GainNode, fxBus: GainNode, drive: WaveShaperNode
let droneGain: GainNode, seaGain: GainNode
export let muted = false
export type Mood = 'title' | 'hub' | 'shore' | 'river' | 'cave' | 'boss1' | 'boss2' | 'boss3' | 'calm' | 'grey' | 'dream' | 'act1' | 'act2' | 'act3' | 'melody' | 'mirror' | 'tune1' | 'tune2' | 'tune3' | 'data' | 'server' | 'algo1' | 'algo2' | 'algo3' | 'map' | 'under' | 'carto1' | 'carto2' | 'carto3' | 'plant' | 'disco' | 'shift1' | 'shift2' | 'shift3' | 'tide' | 'storm1' | 'storm2' | 'storm3' | 'gig' | 'blast1' | 'blast2' | 'blast3' | (string & {})
/** A stage's own music: eighths per bar, the level of the drone and of the sea, and what sounds on each step. */
export interface Song { bar: number | number[]; lv: [number, number]; play(step: number, bar: number, t: number): void }
const songs: Record<string, Song> = {}
export const addSongs = (more: Record<string, Song>) => { Object.assign(songs, more) }
const barOf = (m: string) => songs[m]?.bar ?? BAR[m]
/** Eighths per bar. A list means a new random length each bar. */
const BAR: Record<string, number | number[]> = { title: 7, hub: 8, shore: 7, river: 7, cave: 7, calm: 7, boss1: 8, boss2: 7, boss3: [5, 7, 9], grey: 10, dream: 10, act1: 7, act2: 9, act3: 10, melody: 12, mirror: 12, tune1: 12, tune2: 12, tune3: 12, data: 8, server: 8, algo1: 8, algo2: 8, algo3: [6, 8, 10], map: 10, under: 10, carto1: 10, carto2: 7, carto3: [7, 10, 5], plant: 8, disco: 8, shift1: 8, shift2: 8, shift3: 8, tide: 6, storm1: 6, storm2: 6, storm3: 6, gig: 8, blast1: 8, blast2: 8, blast3: 8 }
let mood: Mood = 'title'
export const f = (m: number) => 440 * 2 ** ((m - 69) / 12)

export function unlock() {
  if (ctx) { if (ctx.state !== 'running') void ctx.resume(); return }
  try { ctx = new AudioContext() } catch { return }
  const c = ctx
  const comp = c.createDynamicsCompressor(); comp.connect(c.destination)
  master = c.createGain(); master.gain.value = muted ? 0 : 0.8; master.connect(comp)
  musicBus = c.createGain(); musicBus.gain.value = 0.62; musicBus.connect(master)
  fxBus = c.createGain(); fxBus.gain.value = 0.75; fxBus.connect(master)
  // Short feedback echo for air.
  const d = c.createDelay(1), fb = c.createGain(), wet = c.createGain()
  d.delayTime.value = EIGHTH * 1.5; fb.gain.value = 0.35; wet.gain.value = 0.22
  musicBus.connect(d); d.connect(fb); fb.connect(d); d.connect(wet); wet.connect(master)
  drive = c.createWaveShaper(); const curve = new Float32Array(512)
  for (let i = 0; i < 512; i++) curve[i] = Math.tanh((i / 256 - 1) * 5)
  drive.curve = curve; const dl = c.createBiquadFilter(); dl.type = 'lowpass'; dl.frequency.value = 2600
  const dg = c.createGain(); dg.gain.value = 0.3; drive.connect(dl); dl.connect(dg); dg.connect(musicBus)
  noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate)
  const n = noise.getChannelData(0); for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1
  // Sea: filtered noise with a slow swell.
  const s = c.createBufferSource(); s.buffer = noise; s.loop = true
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 500
  seaGain = c.createGain(); seaGain.gain.value = 0.1
  const lfo = c.createOscillator(), la = c.createGain(); lfo.frequency.value = 0.12; la.gain.value = 260
  lfo.connect(la); la.connect(lp.frequency); lfo.start(); s.connect(lp); lp.connect(seaGain); seaGain.connect(master); s.start()
  // Folk drone: open fifth, slightly out of tune with itself.
  droneGain = c.createGain(); droneGain.gain.value = 0
  const dlp = c.createBiquadFilter(); dlp.type = 'lowpass'; dlp.frequency.value = 420
  for (const [m, det] of [[38, -7], [38, 6], [45, 3], [50, -4]]) {
    const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f(m); o.detune.value = det; o.connect(dlp); o.start()
  }
  dlp.connect(droneGain); droneGain.connect(musicBus); setMood(mood)
}
/** Silence everything while the app or tab is in the background. */
export function background(hidden: boolean) { if (ctx) void (hidden ? ctx.suspend() : ctx.resume()) }
export function toggleMute() { muted = !muted; if (ctx) master.gain.setTargetAtTime(muted ? 0 : 0.8, ctx.currentTime, 0.02) }
export function setMood(m: Mood) {
  mood = m; if (!ctx) return
  const lv: Record<string, [number, number]> = { title: [.11, .1], hub: [.02, 0], shore: [.1, .1], river: [.08, .08], cave: [.15, .02], boss1: [.03, .03], boss2: [.06, .03], boss3: [.09, .04], calm: [.13, .1], grey: [0, .035], dream: [0, .02], act1: [0, .03], act2: [0, .03], act3: [0, .03], melody: [.05, .025], mirror: [.05, .025], tune1: [.03, .02], tune2: [.04, .02], tune3: [.07, .02], data: [.02, .02], server: [.06, .01], algo1: [.02, .02], algo2: [.03, .02], algo3: [.04, .02], map: [.04, .05], under: [.13, .01], carto1: [.05, .02], carto2: [.06, .02], carto3: [.08, .02], plant: [.05, .01], disco: [0, .01], shift1: [.06, .01], shift2: [.03, .01], shift3: [0, .01], tide: [.1, .1], storm1: [.1, .06], storm2: [.11, .06], storm3: [.13, .06], gig: [.04, .015], blast1: [.03, .02], blast2: [.04, .02], blast3: [.05, .03] }
  const v = songs[m]?.lv ?? lv[m]; droneGain.gain.setTargetAtTime(v[0], ctx.currentTime, 0.6); seaGain.gain.setTargetAtTime(v[1], ctx.currentTime, 0.6)
}

export function tone(bus: AudioNode, type: OscillatorType, hz: number, t: number, len: number, vol: number, o: { cut?: number; vib?: boolean; to?: number; atk?: number } = {}) {
  if (!ctx || !Number.isFinite(hz)) return // A wrong note must never stop the game loop.
  const osc = ctx.createOscillator(), g = ctx.createGain(); osc.type = type; osc.frequency.setValueAtTime(hz, t)
  if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + len)
  if (o.vib) { const v = ctx.createOscillator(), vg = ctx.createGain(); v.frequency.value = 5.2; vg.gain.value = hz * 0.007; v.connect(vg); vg.connect(osc.frequency); v.start(t); v.stop(t + len + .1) }
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + (o.atk ?? 0.006)); g.gain.exponentialRampToValueAtTime(0.0008, t + len)
  if (o.cut) { const l = ctx.createBiquadFilter(); l.type = 'lowpass'; l.frequency.setValueAtTime(o.cut, t); l.frequency.exponentialRampToValueAtTime(Math.max(90, o.cut * .25), t + len); osc.connect(l); l.connect(g) } else osc.connect(g)
  g.connect(bus); osc.start(t); osc.stop(t + len + 0.05)
}
export function hiss(bus: AudioNode, t: number, len: number, vol: number, type: BiquadFilterType, hz: number) {
  if (!ctx) return
  const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise
  b.type = type; b.frequency.value = hz; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + len)
  s.connect(b); b.connect(g); g.connect(bus); s.start(t, Math.random()); s.stop(t + len + .02)
}
export const kick = (t: number, v = .8) => tone(musicBus, 'sine', 130, t, .22, v, { to: 38 })
export const snare = (t: number, v = .3) => { hiss(musicBus, t, .15, v, 'highpass', 1400); tone(musicBus, 'triangle', 190, t, .09, v, { to: 110 }) }
export const hat = (t: number, v = .07) => hiss(musicBus, t, .04, v, 'highpass', 7500)
export const bassNote = (m: number, t: number, v = .42, len = .34) => { tone(musicBus, 'sawtooth', f(m), t, len, v, { cut: 1100 }); tone(musicBus, 'sine', f(m), t, len, v * .8) }

const _ = 0
// 7/8, eight bars, D dorian/aeolian
const TUNE = [
  [69,_,_,74,_,72,_],[69,_,67,65,_,67,69],[70,_,_,74,_,77,_],[76,_,74,72,_,_,_],
  [69,_,_,74,_,76,77],[76,_,74,72,_,69,_],[70,_,69,67,_,65,64],[62,_,_,_,_,_,_]]
const LINE = [
  [38,_,38,41,_,43,_],[38,_,45,43,_,41,36],[34,_,34,38,_,41,_],[36,_,43,40,_,36,40],
  [38,_,38,41,_,43,_],[36,_,36,40,_,43,36],[34,_,34,38,_,31,33],[38,_,_,45,_,38,36]]
const CHORDS = [[62,65,69],[62,65,69],[58,62,65],[60,64,67],[62,65,69],[60,64,67],[55,58,62],[62,65,69]]

/** Steps in the current bar. The boss starts in rigid 4/4 and loses its grip on the metre. */
export class Beat {
  acc = 0; step = -1; bar = 0; len = 7
  constructor(public onStep: (step: number, bar: number) => void = () => {}) {}
  reset() { this.acc = EIGHTH; this.step = -1; this.bar = 0; this.len = this.pick() }
  pick() { const n = barOf(mood); return Array.isArray(n) ? n[Math.floor(Math.random() * n.length)] : n }
  update(dt: number) {
    this.acc += Math.min(dt, .1)
    while (this.acc >= EIGHTH) {
      this.acc -= EIGHTH
      if (++this.step >= this.len) { this.step = 0; this.bar++; this.len = this.pick() }
      // Constant 60ms latency absorbs frame jitter so the rhythm stays exact.
      if (ctx && ctx.state === 'running') play(this.step, this.bar, ctx.currentTime + .06 - Math.min(this.acc, .05))
      this.onStep(this.step, this.bar)
    }
  }
}
function play(step: number, bar: number, t: number) {
  // The mood can change mid-bar, so a 9-beat boss bar may still be running when a 7-beat tune takes over.
  const len = barOf(mood), s = Array.isArray(len) ? step : step % len
  const b = bar % 8, long = bar % 16 >= 8
  if (songs[mood]) return songs[mood].play(s, bar, t)
  if (mood === 'grey' || mood === 'dream' || mood.startsWith('act')) return theatre(s, b, bar, t)
  if (mood === 'melody' || mood === 'mirror' || mood.startsWith('tune')) return twins(s, bar, t)
  if (mood === 'tide' || mood.startsWith('storm')) return surge(s, bar, t)
  if (mood === 'gig' || mood.startsWith('blast')) return gig(s, bar, t)
  if (mood === 'hub') return office(s, bar, t)
  if (mood === 'plant' || mood === 'disco' || mood.startsWith('shift')) return factory(s, bar, t)
  if (mood === 'map' || mood === 'under' || mood.startsWith('carto')) return fable(s, bar, t)
  if (mood === 'data' || mood === 'server' || mood.startsWith('algo')) return machine(s, bar, t)
  if (mood.startsWith('boss')) {
    if (mood === 'boss1') {
      tone(musicBus, 'square', s === 0 ? 1760 : 1175, t, .03, .1)
      const r = [38,38,38,38,39,39,38,38][s] - (bar % 4 === 3 ? 2 : 0)
      for (const i of [0, 7]) tone(drive, 'sawtooth', f(r + i), t, .17, .3)
      bassNote(r, t, .3, .18); if (s % 2 === 0) kick(t); if (s === 2 || s === 6) snare(t); hat(t)
    } else if (mood === 'boss2') {
      const r = [38,_,38,44,_,43,39][s] - (bar % 4 === 3 && s > 2 ? 3 : 0)
      if (r > 20) { for (const i of [0, 7, 12]) tone(drive, 'sawtooth', f(r + i), t, .3, .26); bassNote(r, t, .4) }
      if (s === 0 || s === 3 || s === 6) kick(t); if (s === 2 || s === 5) snare(t); hat(t, .09)
      if (long) lead(TUNE[b][s], t, .09)
    } else {
      const pool = [38, 39, 41, 44, 45, 48, 50], r = pool[Math.floor(Math.random() * pool.length)]
      if (s === 0 || Math.random() < .62) { for (const i of [0, 6]) tone(drive, 'sawtooth', f(r + i), t, .25, .26); bassNote(r, t, .4) }
      if (s === 0 || Math.random() < .4) kick(t); if (Math.random() < .35) snare(t, .25); hat(t, .1)
      if (Math.random() < .4) tone(musicBus, 'triangle', f(r + 36 + (Math.random() - .5)), t, .5, .1)
    }
    return
  }
  if (mood === 'cave') {
    if (s === 0 || s === 3 || s === 5) bassNote(LINE[b][s] || 38, t, .4, .5)
    if (s === 0) kick(t, .6); if (s === 4 && bar % 2) hiss(musicBus, t, .5, .08, 'bandpass', 900)
    if (bar % 2 === 0 && (s === 1 || s === 6)) tone(musicBus, 'sine', f(CHORDS[b][s % 3] + 12), t, 1.2, .1)
    return
  }
  const ch = CHORDS[b]
  if (s !== 1 && s !== 4) tone(musicBus, 'triangle', f(ch[[0, 0, 1, 2, 0, 1, 2][s]] + (s === 3 ? 12 : 0)), t, .5, .13)
  if (mood === 'river') {
    if (LINE[b][s]) bassNote(LINE[b][s], t)
    if (s === 0 || s === 3) kick(t, .55); if (s === 5) snare(t, .16); hat(t, s % 2 ? .03 : .06)
  }
  if (mood === 'title' || mood === 'calm' || long) lead(TUNE[b][s], t, mood === 'river' ? .13 : .11)
}
// The theatre: E minor in 5/4. Both worlds share chords and beat, so switching light re-orchestrates the same bar.
const T_CH = [[52,55,59],[48,52,55],[55,59,62],[50,54,57],[52,55,59],[57,60,64],[48,52,55],[47,51,54]]
const T_TUNE = [
  [76,_,_,79,_,78,_,76,74,_],[76,_,_,72,_,_,74,_,76,_],[74,_,_,79,_,83,_,81,79,_],[81,_,_,78,_,_,_,_,_,_],
  [83,_,_,79,_,78,_,76,79,_],[81,_,84,_,83,_,81,_,79,_],[79,_,_,76,_,72,_,74,76,_],[75,_,_,78,_,_,83,_,_,_]]
const organ = (m: number, t: number, len: number, v: number) => { for (const [h, k] of [[1, 1], [2, .5], [3, .35], [4, .18]]) tone(musicBus, 'sine', f(m) * h, t, len, v * k, { atk: .02 }) }
function theatre(s: number, b: number, bar: number, t: number) {
  const c = T_CH[b], root = c[0] - 12
  if (mood === 'grey' || mood === 'dream') {
    const dream = mood === 'dream', i = [0, 1, 2, 3, 2, 1, 2, 3, 2, 1][s]
    tone(musicBus, 'triangle', f((i === 3 ? c[0] + 12 : c[i]) + 12), t, .7, dream ? .09 : .15)
    if (s === 0) tone(musicBus, 'sine', f(root), t, 1.6, .28)
    if (!dream) { if (s === 5 && bar % 2) tone(musicBus, 'sine', f(c[2] + 24), t, 1.6, .06, { vib: true, atk: .2 }); return }
    if (s === 0 || s === 6) for (const n of c) organ(n, t, s ? .75 : 1.2, .05)
    if ([0, 3, 4, 6, 8].includes(s)) bassNote(s === 4 ? root + 12 : s === 8 ? root + 7 : root, t, .34)
    if (s === 0 || s === 3 || s === 6) kick(t, .6); if (s === 4 || s === 8) snare(t, .2); hat(t, s % 2 ? .035 : .07)
    const m = T_TUNE[b][s]; if (m) { tone(musicBus, 'sawtooth', f(m), t, .55, .1, { cut: 3200, vib: true, atk: .015 }); tone(musicBus, 'triangle', f(m), t, .6, .08, { vib: true }) }
    return
  }
  // Boss: a riff that grows by two beats per act, with organ stabs.
  const riff = mood === 'act1' ? [40,_,40,43,_,41,40] : mood === 'act2' ? [40,_,40,46,_,45,43,_,41] : [40,40,_,43,_,46,45,_,41,43]
  const r = riff[s] ? riff[s] - (bar % 4 === 3 ? 2 : 0) : 0
  if (r) { for (const i of [0, 7]) tone(drive, 'sawtooth', f(r + i), t, .24, .25); bassNote(r - 12 < 28 ? r : r - 12, t, .34) }
  if (s === 0 || s === 3 || s === 6) kick(t); if (s === 2 || s === 5 || s === 8) snare(t, .24); hat(t, .07)
  if (s === 0) for (const n of [64, 67, bar % 2 ? 70 : 71]) organ(n, t, .5, .05)
  if (mood === 'act3' && T_TUNE[b][s]) tone(musicBus, 'square', f(T_TUNE[b][s]), t, .3, .05, { atk: .01 })
}
// Twin leads in D minor, 12/8, stored as scale steps from the fifth. Singing off key plays the same tune upside down.
const MINOR = [0, 2, 3, 5, 7, 8, 10], step2midi = (n: number) => 62 + 12 * Math.floor(n / 7) + MINOR[((n % 7) + 7) % 7]
const L_TUNE = [
  [0,_,1,2,_,3,4,_,_,2,_,_],[3,_,2,1,_,0,-1,_,_,1,_,_],[0,_,2,4,_,5,4,_,3,2,_,1],[2,_,1,0,_,-1,0,_,_,_,_,_],
  [4,_,5,4,_,3,2,_,_,4,_,_],[5,_,4,3,_,2,3,_,_,1,_,_],[2,_,3,4,_,2,1,_,0,-1,_,-2],[-1,_,0,1,_,-1,0,_,_,_,_,_]]
const L_ROOT = [38, 34, 41, 36, 38, 43, 34, 33]
function twins(s: number, bar: number, t: number) {
  const boss = mood.startsWith('tune'), up = mood !== 'mirror' ? 1 : -1, b = bar % 8, r = L_ROOT[b], n = L_TUNE[b][s]
  const sour = mood === 'tune3' ? 1 + Math.sin(bar * 1.7 + s) * .012 : 1
  if (s % 3 !== 1 || boss) for (const i of [0, 7]) tone(drive, 'sawtooth', f(r + i) * sour, t, s % 3 ? .1 : .2, boss ? .2 : .13)
  if (s % 3 === 0) bassNote(r, t, .34)
  if (s === 0 || s === 6 || boss && s % 3 !== 1) kick(t, boss ? .6 : .55); if (s === 3 || s === 9) snare(t, .22); hat(t, s % 3 ? .03 : .06)
  if (n === _ || boss && bar % 2) return
  const a = step2midi(4 + n * up + (boss ? 7 : 0)), h = step2midi(4 + n * up + 2 * up + (boss ? 7 : 0))
  tone(musicBus, 'sawtooth', f(a) * sour, t, .42, .11, { cut: 2800, vib: true, atk: .012 }); tone(musicBus, 'sawtooth', f(h) / sour, t, .42, .07, { cut: 2400, vib: true, atk: .012 })
}
// The sea: B minor in 6/8. Four bars barely there, four bars at full weight; the engine moves the water to match.
const S_CH = [[35,59,62,66,73],[31,59,62,67,74],[38,57,62,66,69],[33,57,61,64,71]]
const S_TUNE = [[78,_,_,76,_,74],[73,_,_,_,_,71],[74,_,_,73,_,69],[71,_,_,_,_,_]]
export const isLoud = (bar: number) => bar % 8 >= 4
function surge(s: number, bar: number, t: number) {
  const b = bar % 4, c = S_CH[b], boss = mood.startsWith('storm')
  if (!isLoud(bar)) {
    tone(musicBus, 'triangle', f(c[1 + [0, 2, 3, 1, 3, 2][s]] + 12), t, .9, .11, { atk: .004 }); if (s === 0) { tone(musicBus, 'sine', f(c[0] + 12), t, 1.2, .22, { atk: .03 }); hat(t, .02) }
    if (s === 3) hiss(musicBus, t, .12, .025, 'highpass', 5000); if (boss && s % 2 === 0) kick(t, .2); if (bar % 8 === 3 && s > 2) snare(t, .08 + s * .03); return
  }
  if (s === 0 || s === 3 || s === 5) { for (const i of [0, 7, 12]) tone(drive, 'sawtooth', f(c[0] + 12 + i), t, s === 5 ? .2 : .6, .2); bassNote(c[0] < 34 ? c[0] + 12 : c[0], t, .34, .5) }
  if (s === 0 || s === 2 && b % 2 || mood === 'storm3' && s % 2 === 0) kick(t, .75); if (s === 3) snare(t, .32); if (s % 3 === 0) hiss(musicBus, t, .4, .06, 'highpass', 5200); else hat(t, .05)
  const m = S_TUNE[b][s]; if (m) { tone(musicBus, 'sawtooth', f(m), t, .5, .06, { vib: true, atk: .02, cut: 2600 }); tone(musicBus, 'triangle', f(m + 12), t, .5, .04) }
}
// A stoner groove in E for the walk between venues. The boss plays the same riff over three bars of blast beats and one bar to breathe.
const G_RIFF = [[0,_,3,0,_,5,3,_],[0,_,3,0,_,6,5,3],[0,_,3,0,_,5,3,_],[-2,_,-2,0,_,_,_,_]]
const G_LEAD = [[76,_,79,_,81,_,79,76],[_,_,74,_,76,_,_,_],[83,_,81,79,_,81,_,76],[_,_,74,71,_,_,_,_]]
export const isBreath = (bar: number) => bar % 4 === 3
function gig(s: number, bar: number, t: number) {
  const r = G_RIFF[bar % 4][s], boss = mood.startsWith('blast'), fast = mood === 'blast3' ? 3 : 2
  if (r !== _) { bassNote(40 + r, t, .3, .3); for (const i of [0, 7]) tone(drive, 'sawtooth', f(40 + r + i), t, .3, .2) }
  if (boss && !isBreath(bar)) { for (let i = 0; i < fast; i++) { const u = t + i * EIGHTH / fast; kick(u, .5); i % 2 ? hat(u, .06) : snare(u, .14) } if (s === 0) hiss(musicBus, t, .5, .08, 'highpass', 5000); return }
  if (s === 0 || s === 3 || !boss && s === 5 && bar % 2) kick(t, .75)
  if (s === 4 || boss && s > 5) snare(t, .3); hat(t, s % 2 ? .04 : .09)
  const m = bar % 8 >= 4 ? G_LEAD[bar % 4][s] : _; if (m !== _ && !boss) { tone(musicBus, 'sawtooth', f(m), t, .3, .06, { vib: true, atk: .01, cut: 2400 }); tone(musicBus, 'square', f(m), t, .24, .025, { cut: 1500 }) }
}
// The newsroom after hours: G major, 4/4 with a lazy swing, electric piano and brushes.
const O_CH = [[43,59,62,66,69],[40,59,62,67,71],[45,60,64,67,71],[38,57,60,66,71],[43,59,62,66,69],[47,57,62,66,69],[48,59,64,67,71],[38,60,64,66,69]]
const O_TUNE = [[74,_,_,71,_,_,69,_],[67,_,_,_,_,_,_,_],[72,_,_,71,_,_,67,_],[69,_,_,_,_,66,69,_],[74,_,_,78,_,_,76,74],[_,_,_,71,_,_,_,_],[76,_,_,74,_,_,71,_],[69,_,_,_,_,_,_,_]]
function office(s: number, bar: number, t0: number) {
  const b = bar % 8, c = O_CH[b], t = t0 + (s % 2 ? .05 : 0)
  if (s === 0 || s === 3) for (const n of c.slice(1)) { tone(musicBus, 'sine', f(n), t, s ? .5 : 1.1, .075, { atk: .006 }); tone(musicBus, 'triangle', f(n + 12), t, .25, .018, { atk: .004 }) }
  if (s === 0 || s === 4) bassNote(s ? c[0] + 7 : c[0], t, .3, .5); if (s === 7) bassNote(c[0] + 12, t, .18, .15)
  if (s === 0) kick(t, .3); if (s % 4 === 2) hiss(musicBus, t, .16, .07, 'highpass', 3200); hat(t, s % 2 ? .018 : .03)
  const m = O_TUNE[b][s]; if (m && bar % 16 > 3) { tone(musicBus, 'sine', f(m), t, .7, .15, { vib: true, atk: .01 }); tone(musicBus, 'triangle', f(m + 12), t, .2, .03) }
}
// The factory: E minor, 4/4. One riff heard two ways, as machinery and as disco.
const P_CH = [[40,59,64,67],[40,59,64,67],[36,60,64,67],[38,57,62,66],[40,59,64,67],[43,59,62,67],[45,60,64,69],[47,59,63,66]]
const P_TUNE = [[76,_,79,76,_,83,_,81],[_,79,_,76,_,_,74,_],[72,_,76,72,_,79,_,76],[_,74,_,78,_,_,81,_],[83,_,_,83,81,_,79,_],[79,_,78,_,74,_,_,_],[76,_,81,_,84,_,83,81],[78,_,_,75,_,_,_,_]]
const P_RIFF = [0,_,0,1,_,0,3,-2]
function factory(s: number, bar: number, t: number) {
  const c = P_CH[bar % 8], boss = mood.startsWith('shift'), party = mood === 'disco' || mood === 'shift3', hard = mood === 'plant' || boss && !party
  if (s % 2 === 0) kick(t, party ? .8 : .7)
  if (hard) {
    const r = P_RIFF[s]; if (r !== _ || s === 0 || s === 2 || s === 5) { bassNote(40 + r - (boss ? 0 : 0), t, .34, .18); if (boss) for (const i of [0, 7]) tone(drive, 'sawtooth', f(40 + r + i), t, .17, .24) }
    if (s === 4) { hiss(musicBus, t, .3, .2, 'bandpass', 700); tone(musicBus, 'square', 142, t, .12, .1, { to: 96 }) }
    if (s === 3 || s === 7) { tone(musicBus, 'square', 1180, t, .05, .03); tone(musicBus, 'square', 1730, t, .04, .02) }
    if (mood !== 'shift2') return
  }
  if (party) { bassNote(c[0] + (s % 2 ? 12 : 0), t, .4, .16); if (s % 4 === 2) snare(t, .24) }
  if (s % 2) hat(t, .1); else hat(t, .03)
  if (party && (s === 1 || s === 4 || s === 7)) for (const n of c.slice(1)) tone(musicBus, 'square', f(n), t, .09, .035, { atk: .003, cut: 2600 })
  const m = P_TUNE[bar % 8][s]; if (m && (party || bar % 2)) { tone(musicBus, 'sawtooth', f(m), t, .26, .075, { cut: 2600, atk: .01 }); tone(musicBus, 'sawtooth', f(m) * 1.006, t, .26, .06, { cut: 2200, atk: .01 }) }
}
// The fable: D dorian in 5/4, plucked strings and a wooden flute that never turns the same corner twice.
const F_CH = [[50,57,62,65],[48,55,60,64],[43,55,59,62],[45,57,60,64],[50,57,62,65],[53,60,65,69],[48,55,64,67],[45,55,61,64]]
const F_TUNE = [[74,_,77,76,_,74,_,69,_,_],[72,_,76,_,79,_,76,74,_,_],[71,_,_,74,_,79,_,78,79,_],[76,_,_,_,_,72,71,69,_,_],[74,_,77,_,81,_,79,77,_,76],[77,_,_,81,_,84,_,81,_,_],[79,_,76,_,72,_,74,76,_,_],[73,_,_,76,_,_,69,_,_,_]]
const CARTO = [38,_,45,38,41,_,40,36,_,37]
function fable(s: number, bar: number, t: number) {
  const b = bar % 8, c = F_CH[b]
  if (mood.startsWith('carto')) {
    const r = CARTO[s]; if (r) { for (const i of [0, 7]) tone(drive, 'sawtooth', f(r + i), t, .24, .24); bassNote(r - 12 < 28 ? r : r - 12, t, .3) }
    if (s === 0 || s === 5) { kick(t); tone(musicBus, 'square', f(38), t, .06, .08) } else if (s === 3 || s === 8) snare(t, .24); hat(t, .05)
    tone(musicBus, 'square', f(c[(s * 3) % 4] + (mood === 'carto3' ? 24 : 12)), t, .09, .045, { atk: .003 }); return
  }
  const deep = mood === 'under', n = c[[0, 2, 3, 1, 2, 0, 3, 2, 1, 2][s]]
  tone(musicBus, 'triangle', f(n + 12), t, deep ? .8 : .28, deep ? .1 : .14, { atk: .003 }); if (!deep) tone(musicBus, 'square', f(n + 24), t, .06, .025, { atk: .002 })
  if (s === 0 || s === 6 && !deep) bassNote(c[0] - 12 < 33 ? c[0] : c[0] - 12, t, .6)
  if (!deep) { if (s === 0 || s === 6) kick(t, .45); if (s === 3 || s === 8) snare(t, .1); if (s % 2 === 0) hat(t, .03) }
  const m = F_TUNE[b][s]; if (m && (deep ? bar % 4 === 0 : bar % 16 > 1)) tone(musicBus, 'sine', f(deep ? m - 12 : m), t, deep ? 1.1 : .42, .17, { vib: true, atk: .035 })
}
// The machine: A minor in 4/4, clean arpeggio, dry beat, and a tune that enters every other phrase.
const D_CH = [[57,60,64,67],[53,57,60,64],[48,55,60,64],[55,59,62,66],[57,60,64,71],[50,57,60,65],[53,57,60,67],[52,56,59,62]]
const D_TUNE = [[76,_,_,74,72,_,71,_],[72,_,_,_,69,_,_,_],[67,_,72,_,76,_,74,_],[74,_,71,_,_,_,_,_],[76,_,_,79,76,_,74,_],[77,_,_,76,74,_,72,_],[72,_,_,_,79,_,76,_],[76,_,74,_,71,_,68,_]]
const ALGO = [33,_,33,45,_,33,36,35]
function machine(s: number, bar: number, t: number) {
  const b = bar % 8, c = D_CH[b], root = c[0] - 24
  if (mood.startsWith('algo')) {
    // The algorithm plays the right notes in whatever order it likes.
    const k = mood === 'algo1' ? s : mood === 'algo2' ? (s * 3 + bar) % 8 : Math.floor(Math.random() * 8), r = ALGO[k]
    if (r) { for (const i of [0, 7]) tone(drive, 'sawtooth', f(r + 7 + i), t, .2, .24); bassNote(r, t, .32) }
    if (s % 4 === 0 || s === 3) kick(t); if (s % 4 === 2) snare(t, .26); hat(t, .06)
    tone(musicBus, 'square', f(c[(k * 3) % 4] + 12), t, .1, .05, { atk: .004 }); return
  }
  const deep = mood === 'server'
  tone(musicBus, 'triangle', f(c[[0, 2, 1, 3, 2, 3, 1, 2][s]] + 12), t, .5, deep ? .1 : .13); tone(musicBus, 'square', f(c[[3, 1, 2, 0, 1, 3, 2, 0][s]] + 24), t + .02, .07, deep ? .03 : .018, { atk: .003 })
  if (s === 0 || s === 5 || !deep && s === 3) bassNote(root < 28 ? root + 12 : root, t, .5)
  if (deep ? s === 0 : s === 0 || s === 3) kick(t, .6); if (s === 4) snare(t, deep ? .14 : .22); if (!deep || s % 2 === 0) hat(t, s % 2 ? .03 : .055)
  const m = D_TUNE[b][s]; if (m && bar % 16 > 3) tone(musicBus, 'sine', f(m), t, .8, deep ? .12 : .16, { vib: true, atk: .03 })
}
function lead(m: number, t: number, v: number) { if (m) { tone(musicBus, 'triangle', f(m + 12), t, .62, v, { vib: true, atk: .04 }); tone(musicBus, 'square', f(m), t, .4, v * .16, { atk: .04 }) } }

export const at = () => (ctx ? ctx.currentTime : 0)
export const sfx = {
  plug: () => { tone(fxBus, 'square', 90, at(), .05, .2); hiss(fxBus, at(), .05, .25, 'highpass', 2500); tone(drive, 'sawtooth', f(52), at() + .03, .3, .16) },
  unplug: () => { hiss(fxBus, at(), .09, .16, 'bandpass', 1500); tone(fxBus, 'triangle', 240, at(), .12, .14, { to: 520 }) },
  caw: () => { for (const d of [0, .17]) tone(fxBus, 'sawtooth', 720, at() + d, .12, .09, { to: 430, cut: 1900 }) },
  raft: () => { tone(fxBus, 'triangle', 150, at(), .14, .3, { to: 85 }); hiss(fxBus, at() + .04, .28, .2, 'bandpass', 900) },
  scream: () => { hiss(fxBus, at(), .3, .14, 'bandpass', 1900); tone(fxBus, 'sawtooth', 620, at(), .26, .05, { to: 380 }) },
  door: () => { [55, 62, 67, 74].forEach((m, i) => tone(fxBus, 'triangle', f(m), at() + i * .05, .3, .12)); hiss(fxBus, at(), .2, .08, 'lowpass', 900) },
  jump: () => tone(fxBus, 'square', 230, at(), .13, .1, { to: 480 }),
  throw: () => hiss(fxBus, at(), .1, .2, 'bandpass', 2600),
  hit: () => { hiss(fxBus, at(), .09, .3, 'highpass', 1500); tone(fxBus, 'square', 320, at(), .08, .12, { to: 120 }) },
  clink: () => tone(fxBus, 'square', 2100, at(), .06, .08, { to: 1500 }),
  hurt: () => tone(fxBus, 'sawtooth', 300, at(), .3, .22, { to: 70 }),
  splash: () => hiss(fxBus, at(), .5, .4, 'lowpass', 1300),
  boom: () => { hiss(fxBus, at(), .4, .45, 'lowpass', 600); tone(fxBus, 'sine', 90, at(), .4, .6, { to: 30 }) },
  crack: () => { for (let i = 0; i < 4; i++) hiss(fxBus, at() + i * .04, .08, .3, 'bandpass', 700 + i * 350) },
  record: () => [62, 65, 69, 74, 77].forEach((m, i) => tone(fxBus, 'triangle', f(m + 12), at() + i * .07, .4, .2)),
  heart: () => [69, 74].forEach((m, i) => tone(fxBus, 'triangle', f(m), at() + i * .08, .25, .22)),
  check: () => [57, 62, 69].forEach((m, i) => tone(fxBus, 'triangle', f(m), at() + i * .09, .4, .16)),
  dice: () => { for (let i = 0; i < 4; i++) tone(fxBus, 'square', 500 + Math.random() * 700, at() + i * .045, .03, .09) },
  light: (dream: boolean) => { hiss(fxBus, at(), .25, .16, 'bandpass', dream ? 3200 : 900); (dream ? [64, 71, 76, 83] : [71, 64, 59, 52]).forEach((m, i) => tone(fxBus, 'sine', f(m), at() + i * .035, .5, .14)) },
  /** Two voices, neither of them right. */
  voice: () => { for (const [m, d] of [[62, 1.02], [65, .97], [70, 1.03]]) tone(fxBus, 'sawtooth', f(m) * d, at(), .42, .1, { cut: 1500, vib: true, to: f(m + 1) * d, atk: .03 }) },
  drum: (n: number) => { tone(fxBus, 'sine', 210 - n * 9, at(), .28, .55, { to: 60 }); hiss(fxBus, at(), .06, .2, 'bandpass', 1800) },
  paste: () => { hiss(fxBus, at(), .07, .3, 'highpass', 3000); hiss(fxBus, at() + .06, .06, .22, 'bandpass', 1800) },
  dash: (on: boolean) => { hiss(fxBus, at(), .16, .26, 'bandpass', on ? 3200 : 1500); if (on) [76, 83, 88].forEach((m, i) => tone(fxBus, 'square', f(m), at() + i * .03, .09, .06)) },
  slam: () => { hiss(fxBus, at(), .12, .22, 'lowpass', 900); tone(fxBus, 'triangle', 120, at(), .16, .3, { to: 50 }) },
  fold: () => { hiss(fxBus, at(), .1, .35, 'bandpass', 1400); hiss(fxBus, at() + .09, .05, .5, 'highpass', 2600); tone(fxBus, 'triangle', f(62), at() + .08, .3, .2, { to: f(74) }) },
  rub: () => { for (const i of [0, .09, .18]) hiss(fxBus, at() + i, .07, .2, 'bandpass', 900) },
  ok: () => [76, 83].forEach((m, i) => tone(fxBus, 'square', f(m), at() + i * .06, .07, .07)),
  zap: () => { tone(fxBus, 'sawtooth', 1400, at(), .3, .1, { to: 200, cut: 3000 }); hiss(fxBus, at(), .25, .12, 'highpass', 2400) },
  key: (n: number) => { const m = [57, 60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84][n % 12]; tone(fxBus, 'triangle', f(m), at(), .9, .3); tone(fxBus, 'sine', f(m + 12), at(), .5, .08) },
  bass: () => {
    const m = [26, 28, 29, 31, 33][Math.floor(Math.random() * 5)]
    tone(fxBus, 'sawtooth', f(m + 12), at(), 1, .4, { cut: 900 }); tone(fxBus, 'sine', f(m), at(), 1.1, .8); tone(fxBus, 'triangle', f(m + 24), at(), .35, .15)
  },
}
