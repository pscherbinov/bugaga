import { commit, major, tickRate, referenceHeight, width, models, tokens,
  spreadDegrees, beamTicks, effects } from './config.js'

const radians = Math.PI / 180

function hasTarget(player, bugs) {
  const muzzle = player.y - player.halfHeight
  for (const bug of bugs) {
    if (bug.active && !bug.hidden && bug.y < muzzle) return true
  }
  return false
}

function aim(player, bugs) {
  let nearest = Infinity
  let angle = 0
  for (const bug of bugs) {
    if (!bug.active || bug.hidden) continue
    const dx = bug.x - player.x
    const dy = player.y - player.halfHeight - bug.y
    const distance = dx * dx + dy * dy
    if (dy > 0 && distance < nearest) {
      nearest = distance
      angle = Math.atan2(dx, dy)
    }
  }
  return angle
}

export function createWeapons(random = Math.random) {
  const shots = Array.from({ length: 64 }, () => ({ active: false }))
  let cooldown = 0
  let model = null
  let charge = 0
  let boost = 0
  let volley = 0

  function equip(name) {
    charge = tokens.max
    model = name
    boost = tokens.boostTicks
    cooldown = 0
  }

  function checkCharge() {
    if (charge < models[model].cost) {
      model = null
      charge = boost = 0
    }
  }

  function fire(source, hostile, angle = 0, weapon = null) {
    for (const shot of shots) {
      if (shot.active) continue
      shot.active = true
      shot.hostile = hostile
      shot.weapon = weapon
      shot.volley = volley
      shot.damage = models[weapon]?.damage ?? commit.damage
      shot.x = source.x
      shot.y = source.y + (hostile ? source.halfHeight : -source.halfHeight)
      shot.halfWidth = weapon === 'burst' ? 7 : hostile ? 4 : 2
      shot.halfHeight = 7
      const speed = (hostile ? source.shotSpeed ?? major.shotSpeed : commit.speed) / tickRate
      shot.vx = Math.sin(angle) * speed
      shot.vy = Math.cos(angle) * speed * (hostile ? 1 : -1)
      shot.beam = weapon === 'Claude'
      shot.life = beamTicks
      shot.resolved = false
      return
    }
  }

  function shoot(player, bugs) {
    volley++
    let angle = model === 'Claude' ? aim(player, bugs) : 0
    if (model && charge < tokens.low && random() < tokens.chance) {
      angle += (random() * 2 - 1) * tokens.deviation * radians
    }
    fire(player, false, angle, model)
    if (model === 'GPT') {
      fire(player, false, angle - spreadDegrees * radians, model)
      fire(player, false, angle + spreadDegrees * radians, model)
    }
    cooldown += (models[model] ?? commit).interval
    if (model) {
      charge -= models[model].cost
      checkCharge()
    }
  }

  return {
    shots, fire, equip,
    get volleys() { return volley },
    get model() { return model },
    get tokens() { return charge },
    get boosted() { return boost > 0 },
    refill() { if (model) charge = tokens.max },
    update(player, bugs, drone) {
      if (boost) boost--
      // Keep shots in flight moving, but never bank volleys while waiting.
      if (cooldown <= 0 && (!model || hasTarget(player, bugs))) shoot(player, bugs)
      if (cooldown > 0) cooldown--
      if (drone?.life && drone.life % effects.frogInterval === 0) fire(drone, false)
      for (const shot of shots) {
        if (!shot.active) continue
        if (shot.beam) {
          if (--shot.life <= 0) shot.active = false
          continue
        }
        shot.x += shot.vx
        shot.y += shot.vy
        if (shot.y < 48 || shot.y > referenceHeight || shot.x < 0 || shot.x > width) shot.active = false
      }
    }
  }
}