import type Phaser from 'phaser'
export function label(s: Phaser.Scene, x: number, y: number, text: string, size = 8, color = '#f3e9d2', wrap = 0) {
  return s.add.text(x, y, text, { fontFamily: "'Press Start 2P', monospace", fontSize: size + 'px', color, lineSpacing: 5, ...(wrap ? { wordWrap: { width: wrap } } : {}) })
}
