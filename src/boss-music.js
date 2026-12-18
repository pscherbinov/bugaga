import { renderScore } from './music.js'

// Kernel Panic — 120 BPM. The first chorus hits as the Blocker unlocks aimed fire.
const roots = [
  38, 41, 36, 37, 38, 34, 41, 36,
  38, 41, 36, 37, 38, 41, 36, 33,
  38, 34, 41, 36, 38, 34, 36, 33
]
const hook = [
  [[0, 81, 5], [6, 77, 2], [9, 74, 6]],
  [[2, 70, 2], [5, 74, 5], [11, 77, 4]],
  [[0, 79, 3], [3, 81, 4], [8, 77, 3], [12, 72, 3]],
  [[0, 76, 6], [8, 74, 3], [11, 72, 4]]
]
const riff = [[0, 4], [5, 1], [6, 2], [9, 4], [14, 1]]
const wall = [[0, 6], [6, 3], [9, 5], [14, 2]]

export function renderBossTrack() {
  return renderScore(120, roots.length, note => {
    roots.forEach((root, bar) => {
      const start = bar * 16
      const quiet = bar >= 8 && bar < 16
      const loud = bar >= 16 || (bar >= 4 && bar < 8)
      const fill = bar % 4 === 3

      for (let i = 0; i < 16; i += 2) {
        const bass = i === 6 || i === 14 ? root - 5 : root - 12
        note('bass', start + i, bass, 2, quiet ? 0.13 : 0.15)
        note('hat', start + i, 0, 1, i % 4 ? 0.048 : 0.025)
      }
      for (const i of quiet ? [0, 6, 10] : [0, 3, 6, 9, 10, 14]) {
        note('kick', start + i, 0, 2, 0.24)
      }
      for (const i of fill ? [4, 10, 12, 14, 15] : [4, 12]) {
        note('snare', start + i, 0, fill ? 1 : 2, 0.17)
      }
      if (quiet) {
        note('lead', start + 3, root + 31, 4, 0.068)
        note('lead', start + 9, root + 24, 6, 0.078)
        if (bar >= 12) note('guitar', start, root + 12, 2, 0.085)
        return
      }
      for (const [i, length] of loud ? wall : riff) {
        note('guitar', start + i, root, length, 0.095)
        note('guitar', start + i, root + 12, length, 0.065)
      }
      if (loud) {
        const melody = bar === 23 ? [[0, 76, 4], [6, 73, 4], [10, 69, 4]] : hook[bar % 4]
        for (const [i, pitch, length] of melody) {
          note('lead', start + i, pitch, length, 0.11)
          if (bar >= 20) note('lead', start + i, pitch - 12, length, 0.055)
        }
      }
    })
  })
}
