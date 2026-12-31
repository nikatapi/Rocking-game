export type Key = 'left' | 'right' | 'jump' | 'throw' | 'bass' | 'assist' | 'pause' | 'mute' | 'enter' | 'up' | 'down'
const map: Record<string, Key> = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  Space: 'jump', KeyZ: 'jump', ArrowUp: 'jump', KeyW: 'jump',
  KeyX: 'throw', KeyJ: 'throw', KeyC: 'bass', KeyK: 'bass', KeyV: 'assist', KeyL: 'assist',
  Escape: 'pause', KeyP: 'pause', KeyM: 'mute', Enter: 'enter', ArrowDown: 'down', KeyS: 'down',
}
/** Up jumps in a stage and walks up on the map, so it counts as both. */
const isUp = (e: KeyboardEvent) => e.code === 'ArrowUp' || e.code === 'KeyW'
export const held: Partial<Record<Key, boolean>> = {}
const queue = new Set<Key>()
export function press(k: Key) { if (!held[k]) queue.add(k); held[k] = true }
export function release(k: Key) { held[k] = false }
/** True once per physical press. */
export function pressed(k: Key) { return queue.delete(k) }
export function clearPresses() { queue.clear() }
export function releaseAll() { for (const k of Object.keys(held) as Key[]) held[k] = false; queue.clear() }

/** Fingers are in play. Some devices with a pen or mouse call that their main pointer, so a real touch also counts. */
export const isTouch = () => document.documentElement.classList.contains('touch')
export function bindInput(onGesture: () => void) {
  const fingers = () => { if (isTouch()) return; document.documentElement.classList.add('touch'); dispatchEvent(new Event('resize')) }
  if (matchMedia('(pointer:coarse)').matches || /Android/.test(navigator.userAgent) && navigator.maxTouchPoints > 0) fingers()
  addEventListener('pointerdown', e => { if (e.pointerType === 'touch') fingers() }, true)
  addEventListener('keydown', e => {
    onGesture()
    const k = map[e.code]; if (!k || e.ctrlKey || e.metaKey) return
    e.preventDefault(); if (!e.repeat) { press(k); if (isUp(e)) press('up') }
  })
  addEventListener('keyup', e => { const k = map[e.code]; if (k) release(k); if (isUp(e)) release('up') })
  addEventListener('blur', releaseAll)
  addEventListener('pointerdown', onGesture)
  document.querySelectorAll<HTMLButtonElement>('#pad button').forEach(b => {
    const k = b.dataset.k as Key
    b.addEventListener('pointerdown', e => { e.preventDefault(); b.classList.add('on'); press(k) })
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture'])
      b.addEventListener(ev, () => { b.classList.remove('on'); release(k) })
    b.addEventListener('contextmenu', e => e.preventDefault())
  })
}
