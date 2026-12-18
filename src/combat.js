import { commit, damageCueTicks, hitDebt, invulnerableTicks, referenceHeight } from './config.js'

function overlaps(a, b) {
  return Math.abs(a.x - b.x) <= a.halfWidth + b.halfWidth &&
    Math.abs(a.y - b.y) <= a.halfHeight + b.halfHeight
}

function hitPlayer(state) {
  if (state.player.shieldTicks) return
  if (state.player.tests) {
    state.player.tests = 0
    state.player.shieldTicks = invulnerableTicks
    return
  }
  state.player.shieldTicks = invulnerableTicks
  state.damageHits++
  state.damageTicks = damageCueTicks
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

export function resolveCombat(state, burst) {
  const { player, bugs, shots } = state
  for (const shot of shots) {
    if (!shot.active) continue
    if (shot.hostile) {
      if (overlaps(player, shot)) {
        shot.active = false
        hitPlayer(state)
      }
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
    remaining++
    if (overlaps(player, bug)) hitPlayer(state)
    else if (bug.y - bug.halfHeight > referenceHeight) {
      const penalty = Math.min(100 - state.debt, bug.type.debt)
      if (penalty > 0) {
        state.debt += penalty
        state.escapes++
        state.escapeDebt += penalty
        state.escapeTicks = damageCueTicks
      }
    } else continue

    // A missed dive resets movement only. The bug still needs to be defeated.
    bug.x = bug.home
    bug.y = bug.top
    bug.age = 0
  }
  return remaining
}