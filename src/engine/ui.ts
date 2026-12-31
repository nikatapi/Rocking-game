import type Phaser from 'phaser'
/** Logs where the touch buttons really are, in screen pixels, whenever that changes: a phone may add its camera margin after the page has loaded. test/device.sh reads it. */
export function watchButtons(...keys: string[]) {
  const last: Record<string, string> = {}
  setInterval(() => { for (const k of keys) { const r = document.querySelector(`#pad [data-k=${k}]`)?.getBoundingClientRect(), q = devicePixelRatio, at = r?.width ? `${Math.round((r.left + r.width / 2) * q)} ${Math.round((r.top + r.height / 2) * q)}` : ''; if (at !== last[k]) { last[k] = at; if (at) console.info(`rk:btn-${k} ${at} view ${Math.round(innerWidth * q)}x${Math.round(innerHeight * q)}`) } } }, 400)
}
export function label(s: Phaser.Scene, x: number, y: number, text: string, size = 8, color = '#f3e9d2', wrap = 0) {
  return s.add.text(x, y, text, { fontFamily: "'Press Start 2P', monospace", fontSize: size + 'px', color, lineSpacing: 5, ...(wrap ? { wordWrap: { width: wrap } } : {}) })
}
