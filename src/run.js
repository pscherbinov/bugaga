import { startBoss } from './boss.js'
import { blocker, maxFrameMs, stepMs, tickRate, finishTicks } from './config.js'
import { createPlayer, movePlayer } from './player.js'
import { createBonuses } from './bonuses.js'
import { createWeapons } from './weapons.js'
import { moveBugs } from './bugs.js'
import { createWaves } from './waves.js'
import { resolveCombat } from './combat.js'

export function projectName(value) {
  const name = value.trim()
  const length = Array.from(name).length
  return length === 1 || length > 40 ? null : name
}

export function bossLabel(name) {
  const letters = Array.from(name)
  return letters.length > 24 ? letters.slice(0, 24).join('') + '…' : name
}

function isActive(item) { return item.active }

export function createRun(projectName, input = { direction: 0 }, random = Math.random, schedule) {
  const waves = createWaves(random, schedule)
  const weapons = createWeapons(random)
  const bonuses = createBonuses(random, weapons)
  const state = {
    weapons, pickups: bonuses.items, drone: bonuses.drone,
    projectName, player: createPlayer(), bugs: waves.bugs, shots: weapons.shots,
    particles: Array.from({ length: 64 }, () => ({ life: 0 })),
    damageHits: 0, damageTicks: 0,
    escapes: 0, escapeTicks: 0, escapeDebt: 0,
    hits: 0, collected: 0, warnings: 0, shake: 0,
    score: 0, debt: 0, done: false, boss: null, outcome: null,
    get sprint() { return waves.number },
    get total() { return waves.total },
    get announcing() { return waves.announcing },
    get seconds() { return ticks / tickRate },
    get victoryProgress() { return ending ? 1 - ending / finishTicks : Number(state.done && state.outcome === 'finished') },
    tick
  }
  let ticks = 0
  let ending = 0
  let nextParticle = 0

  function burst(bug) {
    state.shake = bug.type === blocker ? 16 : 5
    if (bug.type.child) waves.split(bug)
    if (bug.type !== blocker) bonuses.drop(bug)
    for (let i = 0; i < 10; i++) {
      const spark = state.particles[nextParticle++ % state.particles.length]
      spark.x = bug.x
      spark.y = bug.y
      spark.dx = Math.cos(i * 2.4) * 3
      spark.dy = Math.sin(i * 2.4) * 3
      spark.life = 20
    }
  }

  function tick() {
    if (state.done) return
    if (!ending) ticks++
    if (state.escapeTicks && --state.escapeTicks === 0) state.escapeDebt = 0
    if (state.damageTicks) state.damageTicks--
    if (state.shake) state.shake--
    for (const spark of state.particles) {
      if (!spark.life) continue
      spark.life--
      spark.x += spark.dx
      spark.y += spark.dy
    }
    if (ending) {
      state.done = --ending === 0
      return
    }
    movePlayer(state.player, input)
    if (!state.boss) {
      waves.update()
      if (waves.announcing) return
    }
    bonuses.update(state, waves.deploy)
    const boss = state.boss
    if (boss?.update(state.player, weapons.fire)) state.warnings++
    moveBugs(state.bugs, weapons.fire, random)
    weapons.update(state.player, state.bugs, state.drone)
    const remaining = resolveCombat(state, burst)
    if (boss && !boss.body.active) {
      state.outcome = 'finished'
      for (const shot of state.shots) shot.active = false
      ending = finishTicks
      return
    }
    if (state.debt >= 100) {
      state.outcome = 'lost'
      state.done = true
      return
    }
    if (boss || waves.spawnChildren() || remaining || waves.pending) return
    for (const shot of state.shots) shot.active = false
    if (state.pickups.some(isActive)) return
    if (waves.number === waves.total) state.boss = startBoss(state.bugs, bossLabel(projectName))
    else waves.advance()
  }
  return state
}

export function createClock(tick) {
  let remainder = 0
  return elapsedMs => {
    remainder += Math.min(elapsedMs, maxFrameMs)
    while (remainder + 1e-8 >= stepMs) {
      tick()
      remainder -= stepMs
    }
  }
}
