import { blocker, minor, width, tickRate } from './config.js'
import { spawnGroup } from './bugs.js'

function makeReinforcement() { return { type: minor, count: 1, top: 295, entry: 'top', shape: 'line', center: 195 } }

export function startBoss(bugs, label, random) {
  const reinforcement = makeReinforcement()
  const body = bugs[0]
  Object.assign(body, {
    type: blocker, active: true, hidden: false, lastSpread: -1, flash: 0,
    x: width / 2, y: 205, halfWidth: 60, halfHeight: 34, hp: blocker.hp
  })
  const muzzle = { x: 0, y: 0, halfHeight: 0, shotSpeed: blocker.lineSpeed }
  let direction = 1
  let attackIn = blocker.lineInterval
  let spawnIn = blocker.spawnInterval
  const boss = {
    body, label, phase: 1, remaining: blocker.duration,
    warning: 0, spawning: 0, aimed: false, angle: 0, update
  }

  function update(player, fire) {
    boss.remaining--
    if (body.flash) body.flash--
    const phase = body.hp <= blocker.hp / 3 ? 3 : body.hp <= blocker.hp * 2 / 3 ? 2 : 1
    if (phase === 3 && boss.phase !== 3 && !boss.warning) attackIn = blocker.warning + 1
    boss.phase = phase
    if (!boss.warning) {
      body.x += direction * (phase === 3 ? blocker.fastSpeed : blocker.speed) / tickRate
      if (body.x <= 94 || body.x >= width - 94) direction *= -1
    }
    if (--attackIn === blocker.warning) {
      boss.aimed = phase === 3
      muzzle.y = body.y + body.halfHeight
      boss.angle = Math.atan2(player.x - body.x, player.y - muzzle.y)
    }
    boss.warning = attackIn <= blocker.warning ? attackIn : 0
    if (attackIn === 0) {
      muzzle.shotSpeed = boss.aimed ? blocker.aimedSpeed : blocker.lineSpeed
      const radius = boss.aimed ? 0 : 2
      for (let lane = -radius; lane <= radius; lane++) {
        muzzle.x = body.x + lane * blocker.spacing
        fire(muzzle, true, boss.aimed ? boss.angle : 0)
      }
      attackIn = phase === 3 ? blocker.aimedInterval : blocker.lineInterval
    }
    if (phase >= 2) {
      if (--spawnIn === blocker.warning) boss.spawnX = body.x
      boss.spawning = spawnIn <= blocker.warning ? spawnIn : 0
      if (spawnIn === 0) {
        reinforcement.center = boss.spawnX
        spawnGroup(bugs, reinforcement, random)
        spawnIn = blocker.spawnInterval
      }
    }
  }
  return boss
}