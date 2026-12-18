export const width = 390
export const referenceHeight = 844
export const tickRate = 60
export const stepMs = 1000 / tickRate
export const maxFrameMs = 100
export const playerSpeed = 420
export const invulnerableTicks = 2 * tickRate
export const damageCueTicks = Math.round(0.8 * tickRate)
export const hitDebt = 10
export const commit = { speed: 540, damage: 1, interval: tickRate / 2 }
export const minor = { hp: 1, points: 10, debt: 3, speed: 102 }
export const major = { hp: 4, points: 30, debt: 8, shotSpeed: 205, minDelay: 2, maxDelay: 4 }
export const finishTicks = 2 * tickRate

export const waveTiming = {
  bannerTicks: Math.round(1.4 * tickRate),
  rowDelay: 1.8,
  columnDelay: 0.4,
  diveDelay: 0.7,
  entrySeconds: 0.6
}

export const models = {
  DeepSeek: { interval: tickRate / 8, cost: 1, damage: 1 },
  GPT: { interval: tickRate / 4, cost: 3, damage: 1 },
  Claude: { interval: tickRate / 2, cost: 6, damage: 5 }
}
export const tokens = { max: 100, low: 20, chance: 0.3, deviation: 25, boostTicks: 5 * tickRate }
export const spreadDegrees = 15
export const beamTicks = 7
export const drops = {
  chance: 0.06, criticalChance: 0.25, speed: 155, boostedWeight: 30,
  weights: { DeepSeek: 24, GPT: 19, Claude: 12, coffee: 9, tests: 10, frog: 9, refactor: 12, friday: 5, refill: 8 }
}
export const effects = {
  coffee: 8 * tickRate, multiplier: 1.3, tests: 15 * tickRate,
  frog: 10 * tickRate, frogInterval: tickRate / 2, repair: 15, extra: 6
}

export const race = { label: 'Race Condition', critical: true, hp: 8, points: 100, debt: 15,
  halfWidth: 68, teleportTicks: 0.8 * tickRate, child: minor }
export const leak = { label: 'Memory Leak', critical: true, hp: 10, points: 100, debt: 15,
  halfWidth: 56, growTicks: 12 * tickRate, maxScale: 2.5, interval: 3 * tickRate, shotSpeed: 600 }
export const heisen = { label: 'Heisenbug', hp: 7, points: 50, debt: 5,
  halfWidth: 48, period: 2 * tickRate, visibleTicks: 78 }
export const merge = { label: 'Merge Conflict', hp: 4, points: 80, debt: 10,
  halfWidth: 68, child: major }
export const blocker = {
  hp: 99, points: 1000, warning: tickRate / 2,
  lineInterval: 2 * tickRate, lineSpeed: 210, spacing: 43,
  aimAt: 7 * tickRate, aimedInterval: 2 * tickRate, aimedSpeed: 420,
  burstAt: 14 * tickRate, burstInterval: 4 * tickRate, burstSpeed: 235, burstCount: 24,
  speed: 80, fastSpeed: 140
}
