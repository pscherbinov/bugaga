import { createAudio } from './audio.js'
import { mute } from './storage.js'

export function bindSound(translate) {
  const audio = createAudio()
  document.addEventListener('visibilitychange', () => audio.visibility(document.hidden))
  const buttons = document.querySelectorAll('.sound')
  let muted = mute.read() === 'true'
  function refresh() {
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(!muted))
      button.title = translate(muted ? 'unmute' : 'mute')
      button.setAttribute('aria-label', button.title)
    }
  }

  for (const button of buttons) {
    button.innerHTML = `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/>
      <path class="waves" d="M15 8q4 4 0 8M18 5q7 7 0 14"/>
      <path class="slash" d="M15 9l6 6m0-6-6 6"/></svg>`
    button.onclick = () => {
      muted = !muted
      mute.write(String(muted))
      audio.enable(!muted)
      refresh()
      if (!muted) audio.play('pickup')
    }
  }

  let shots, hits, damageHits, escapes, pickups, warnings, exploded
  return {
    refresh,
    start() {
      shots = hits = damageHits = escapes = pickups = warnings = 0
      exploded = false
      audio.enable(!muted)
      audio.gameplay(true)
    },
    update(run) {
      audio.gameplay(!run.outcome, Boolean(run.boss))
      if (!exploded && run.outcome === 'finished') {
        audio.play('boom')
        exploded = true
      }
      if (run.weapons.volleys !== shots) audio.play('shot')
      if (run.damageHits !== damageHits || run.escapes !== escapes) audio.play('damage')
      escapes = run.escapes
      damageHits = run.damageHits
      if (run.hits !== hits) audio.play('hit')
      if (run.collected !== pickups) audio.play('pickup')
      if (run.warnings !== warnings) audio.play('warning')
      shots = run.weapons.volleys
      hits = run.hits
      pickups = run.collected
      warnings = run.warnings
      if (run.done) audio.play(run.outcome === 'finished' ? 'finished' : 'lost')
    }
  }
}
