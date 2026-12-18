import { race, leak, merge, heisen, blocker, minor, major, tickRate, waveTiming } from './config.js'

function delay(random) {
  return Math.round((major.minDelay + random() * (major.maxDelay - major.minDelay)) * tickRate)
}

export function bugHalfWidth(type) {
  return type.halfWidth ?? (type === major ? 54 : 44)
}

export function spawnGroup(bugs, group, random) {
  const { count, type, shape, entry, top } = group
  let slot = 0
  for (let i = 0; i < count; i++) {
    while (bugs[slot].active) slot++
    const bug = bugs[slot++]
    const row = Math.floor(i / 3)
    const col = i % 3
    const alternate = (row + col) % 2
    bug.active = true
    bug.hidden = false
    bug.scale = 1
    bug.shotSpeed = major.shotSpeed
    bug.type = type
    bug.hp = type.hp
    bug.lastSpread = -1
    bug.flash = bug.age = 0
    bug.cooldown = delay(random)
    bug.home = group.center ?? 70 + col * 125
    bug.top = top + row * 60 + (shape === 'v' && col === 1 ? 46 : 0)
    bug.entry = entry
    bug.x = bug.home
    bug.y = bug.top
    bug.halfWidth = bugHalfWidth(type)
    bug.halfHeight = 15
    bug.childLabels = group.childLabels
    bug.label = group.labels?.[i] ?? group.label ?? type.label ?? (type === major ? (alternate ? 'Off-by-one' : 'NullPointer') :
      (alternate ? 'Typo' : 'undefined'))
    bug.diveAt = (Math.ceil(count / 3) - row - 1) * waveTiming.rowDelay +
      col * waveTiming.columnDelay + waveTiming.diveDelay
    bug.zigzag = alternate
  }
}

export function moveBugs(bugs, fire, random) {
  for (const bug of bugs) {
    if (!bug.active || bug.type === blocker) continue
    const seconds = ++bug.age / tickRate
    if (bug.flash) bug.flash--
    if (seconds < waveTiming.entrySeconds) {
      const offset = (1 - seconds / waveTiming.entrySeconds) ** 2
      if (bug.entry === 'top') bug.y = bug.top - 20 * offset
      else bug.x = bug.home + (bug.entry === 'left' ? -1 : 1) * 55 * offset
      continue
    }
    if (bug.age === Math.ceil(waveTiming.entrySeconds * tickRate)) {
      bug.x = bug.home
      bug.y = bug.top
    }
    if (bug.type === race) {
      if (bug.age % race.teleportTicks === 0) {
        bug.x = bug.x === 195 ? (random() < 0.5 ? 80 : 310) : 195
        bug.flash = 5
      }
    } else if (bug.type === leak) {
      bug.scale = 1 + Math.min(1, bug.age / leak.growTicks) * (leak.maxScale - 1)
      bug.halfWidth = leak.halfWidth * bug.scale
      bug.halfHeight = 15 * bug.scale
      bug.shotSpeed = leak.shotSpeed * bug.scale
      if (--bug.cooldown <= 0) {
        fire(bug, true)
        bug.cooldown = Math.round(leak.interval / bug.scale)
      }
    } else if (bug.type === heisen) {
      bug.hidden = bug.age % heisen.period >= heisen.visibleTicks
    } else if (bug.type === merge) {
      bug.x = bug.home + 12 * Math.sin(seconds)
    } else if (bug.type === major) {
      bug.x = bug.home + 10 * Math.sin(seconds * 2)
      if (--bug.cooldown === 0) {
        fire(bug, true)
        bug.cooldown = delay(random)
      }
    } else if (seconds >= bug.diveAt) {
      bug.y += minor.speed / tickRate
      if (bug.zigzag) bug.x = bug.home + 19 * Math.sin((seconds - bug.diveAt) * 3)
    }
  }
}