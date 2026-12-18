import { race, leak, merge, heisen, effects, major, minor, tickRate, waveTiming } from './config.js'
import { spawnGroup } from './bugs.js'

// Times are relative to the start of each Sprint. Keep groups in spawn order.
function group(at, type, count, shape, entry, top = 120) {
  return { at: at * tickRate, type, count, shape, entry, top }
}

function single(at, type, top, center = 195) {
  return { ...group(at, type, 1, 'line', 'top', top), center }
}

export const sprints = [
  [
    group(0, minor, 6, 'grid', 'left'),
    group(6, minor, 3, 'v', 'right'),
    group(11, minor, 6, 'grid', 'top'),
    group(16, minor, 3, 'v', 'left'),
    group(21, minor, 6, 'grid', 'right')
  ],
  [
    group(0, major, 3, 'line', 'top'),
    group(5, minor, 6, 'grid', 'right', 200),
    group(12, major, 3, 'line', 'left', 180),
    group(17, minor, 6, 'grid', 'top', 240),
    group(23, major, 3, 'line', 'right', 120)
  ],
  [
    group(0, major, 3, 'line', 'right'),
    group(1, minor, 6, 'grid', 'left', 200),
    group(8, minor, 6, 'grid', 'right', 200),
    single(12, race, 310),
    single(17, heisen, 192),
    group(20, minor, 6, 'grid', 'left', 265),
    group(26, major, 3, 'line', 'right', 140),
    single(29, heisen, 220)
  ],
  [
    group(0, major, 6, 'grid', 'left'),
    group(1, minor, 9, 'grid', 'right', 250),
    group(9, minor, 9, 'grid', 'left', 250),
    single(13, heisen, 240, 65),
    single(14, leak, 240, 240),
    single(17, race, 330),
    single(20, merge, 420),
    group(25, minor, 6, 'grid', 'left', 185),
    group(30, major, 3, 'line', 'top'),
    single(33, leak, 250)
  ],
  [
    group(0, major, 6, 'grid', 'right'),
    group(1, minor, 9, 'grid', 'left', 250),
    single(7, heisen, 235, 320),
    group(9, minor, 9, 'grid', 'right', 295),
    single(13, leak, 235, 145),
    single(16, race, 330),
    { ...single(19, merge, 420), labels: ['git push -f'], childLabels: ['hotfix', 'hotfix_2'] },
    group(24, minor, 6, 'grid', 'right', 185),
    group(28, major, 3, 'line', 'left'),
    single(31, leak, 225),
    { ...group(33, minor, 3, 'v', 'top', 310), labels: ['TODO', 'FIXME', 'HACK'] }
  ]
]

const extra = group(0, minor, effects.extra, 'grid', 'top', 310)

export function createWaves(random, schedule = sprints) {
  const capacity = Math.max(...schedule.map(groups => groups.reduce((n, g) => n + g.count, 0)))
  const bugs = Array.from({ length: capacity + effects.extra * 8 }, () => ({ active: false }))
  // Defer child spawns until all projectiles for this tick have resolved.
  const children = Array.from({ length: capacity * 2 }, () => single(0, minor, 0))
  let childCount = 0
  let index = 0
  let elapsed = 0
  let next = 0
  let banner = 0
  let extendedUntil = 0

  function spawnDue() {
    const groups = schedule[index]
    while (next < groups.length && elapsed >= groups[next].at) {
      spawnGroup(bugs, groups[next++], random)
    }
  }

  spawnDue()
  return {
    bugs,
    get number() { return index + 1 },
    get total() { return schedule.length },
    get announcing() { return banner > 0 },
    get pending() { return next < schedule[index].length },
    get timedOut() {
      return elapsed >= extendedUntil && elapsed >= schedule[index].at(-1).at + waveTiming.cleanupTicks
    },
    update() {
      if (banner && --banner) return
      elapsed++
      spawnDue()
    },
    split(parent) {
      const center = Math.max(130, Math.min(260, parent.x))
      for (let side = -1; side <= 1; side += 2) {
        const child = children[childCount++]
        child.type = parent.type.child
        child.label = parent.childLabels?.[side < 0 ? 0 : 1]
        child.center = center + side * 62
        child.top = parent.y
      }
    },
    spawnChildren() {
      if (!childCount) return false
      for (let i = 0; i < childCount; i++) spawnGroup(bugs, children[i], random)
      childCount = 0
      extendedUntil = elapsed + waveTiming.cleanupTicks
      return true
    },
    deploy() {
      // Reserve slots for scheduled groups, even during a chain of Friday drops.
      let occupied = 0
      for (const bug of bugs) if (bug.active) occupied++
      let queued = 0
      for (let i = next; i < schedule[index].length; i++) queued += schedule[index][i].count
      if (occupied + queued + extra.count + capacity > bugs.length) return
      spawnGroup(bugs, extra, random)
      extendedUntil = elapsed + waveTiming.cleanupTicks
    },
    advance() {
      extendedUntil = 0
      index++
      next = elapsed = 0
      banner = waveTiming.bannerTicks
    }
  }
}