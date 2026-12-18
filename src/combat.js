import { commit, hitDebt, invulnerableTicks, referenceHeight } from './config.js'

function overlaps(a, b) {
  return Math.abs(a.x - b.x) <= a.halfWidth + b.halfWidth &&
    Math.abs(a.y - b.y) <= a.halfHeight + b.halfHeight
}

function hitPlayer(state, object) {
  object.active = false
  if (state.player.shieldTicks) return
  if (state.player.tests) {
    state.player.tests = 0
    state.player.shieldTicks = invulnerableTicks
    return
  }
  state.player.shieldTicks = invulnerableTicks
  state.debt = Math.min(100, state.debt + hitDebt)
}

// Project the target rectangle onto the beam's perpendicular axis.
function crossesBeam(shot, bug) {
  const dx = bug.x - shot.x
  const dy = bug.y - shot.y
  if (dx * shot.vx + dy * shot.vy < 0) return false
  return Math.abs(dx * shot.vy - dy * shot.vx) <=
    bug.halfWidth * Math.abs(shot.vy) + bug.halfHeight * Math.abs(shot.vx)
}

export function resolveCombat(state, burst, timedOut = false) {
  const { player, bugs, shots } = state
  for (const shot of shots) {
    if (!shot.active) continue
    if (shot.hostile) {
      if (overlaps(player, shot)) hitPlayer(state, shot)
      continue
    }
    if (shot.beam && shot.resolved) continue
    shot.resolved = true
    for (const bug of bugs) {
      if (!bug.active || bug.hidden) continue
      if (shot.beam) {
        if (!crossesBeam(shot, bug)) continue
      } else {
        if (!overlaps(bug, shot)) continue
        shot.active = false
        if (shot.weapon === 'GPT') {
          if (bug.lastSpread === shot.volley) break
          bug.lastSpread = shot.volley
        }
      }
      state.hits++
      bug.flash = 6
      bug.hp -= shot.damage ?? commit.damage
      if (bug.hp <= 0) {
        bug.active = false
        state.score += bug.type.points
        burst(bug)
      }
      if (!shot.beam) break
    }
  }

  let remaining = 0
  for (const bug of bugs) {
    if (!bug.active) continue
    if (overlaps(player, bug)) hitPlayer(state, bug)
    else if (timedOut || bug.y - bug.halfHeight > referenceHeight) {
      bug.active = false
      state.debt = Math.min(100, state.debt + bug.type.debt)
    } else remaining++
  }
  return remaining
}