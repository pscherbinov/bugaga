import { drops, effects, models, tickRate, width } from './config.js'

const kinds = Object.keys(drops.weights)

export function rollDrop(random, critical, weapons) {
  if (random() >= (critical ? drops.criticalChance : drops.chance)) return null
  const refill = !weapons.model ? 0 : weapons.boosted ? drops.boostedWeight : drops.weights.refill
  let total = refill
  for (const kind of kinds) if (kind !== 'refill') total += drops.weights[kind]
  let roll = random() * total
  for (const kind of kinds) {
    roll -= kind === 'refill' ? refill : drops.weights[kind]
    if (roll < 0) return kind
  }
  return null
}

export function collect(kind, state, deploy) {
  if (models[kind]) state.weapons.equip(kind)
  else if (kind === 'refill') state.weapons.refill()
  else if (kind === 'coffee') state.player.coffee = effects.coffee
  else if (kind === 'tests') state.player.tests = effects.tests
  else if (kind === 'frog') state.drone.life = effects.frog
  else if (kind === 'refactor') state.debt = Math.max(0, state.debt - effects.repair)
  else if (kind === 'friday') deploy()
}

export function createBonuses(random, weapons) {
  const items = Array.from({ length: 48 }, () => ({ active: false }))
  const drone = { x: 0, y: 0, halfHeight: 8, life: 0 }
  return {
    items, drone,
    drop(bug) {
      const kind = rollDrop(random, bug.type.critical, weapons)
      if (!kind) return
      for (const item of items) {
        if (item.active) continue
        item.active = true
        item.kind = kind
        item.x = Math.min(width - 43, Math.max(43, bug.x))
        item.y = bug.y
        return
      }
    },
    update(state, deploy) {
      const player = state.player
      if (player.coffee) player.coffee--
      if (player.tests) player.tests--
      if (drone.life) drone.life--
      drone.x = player.x + (player.x > width - 58 ? -43 : 43)
      drone.y = player.y - 6
      for (const item of items) {
        if (!item.active) continue
        item.y += drops.speed / tickRate
        if (item.kind === 'refill' && !weapons.model) item.active = false
        else if (Math.abs(item.x - player.x) <= player.halfWidth + 18 &&
                 Math.abs(item.y - player.y) <= player.halfHeight + 15) {
          item.active = false
          state.collected++
          collect(item.kind, state, deploy)
        } else if (item.y > player.y + player.halfHeight + 15) item.active = false
      }
    }
  }
}