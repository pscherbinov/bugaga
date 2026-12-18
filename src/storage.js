function preference(area, key) {
  return {
    read() {
      try { return window[area].getItem(key) ?? '' }
      catch { return '' }
    },
    write(value) {
      try { window[area].setItem(key, value) }
      catch { /* Private browsing can disable storage. */ }
    }
  }
}

export const project = preference('sessionStorage', 'bugaga.project')
export const locale = preference('localStorage', 'bugaga.language')

export const mute = preference('localStorage', 'bugaga.muted')
const highScore = preference('localStorage', 'bugaga.highScore')
let sessionBest = 0

export function bestScore(score = 0) {
  const saved = Number(highScore.read())
  sessionBest = Math.max(sessionBest, score, Number.isSafeInteger(saved) ? saved : 0)
  if (score && sessionBest !== saved) highScore.write(String(sessionBest))
  return sessionBest
}
