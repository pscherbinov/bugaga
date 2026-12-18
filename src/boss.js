import { blocker, width, tickRate } from './config.js'

export const ringStep = 2 * Math.PI / blocker.burstCount

export function startBoss(bugs, label) {
  const body = bugs[0]
  Object.assign(body, {
    type: blocker, active: true, hidden: false, lastSpread: -1, flash: 0,
    x: width / 2, y: 205, halfWidth: 60, halfHeight: 34, hp: blocker.hp
  })
  const muzzle = { x: 0, y: 0, halfHeight: 0, shotSpeed: 0 }
  let direction = 1
  const boss = {
    body, label, phase: 1, elapsed: 0, angle: 0, rotation: 0,
    lines: 0, aim: 0, burst: 0, update
  }

  function update(player, fire) {
    const time = ++boss.elapsed
    boss.phase = time >= blocker.burstAt ? 3 : time >= blocker.aimAt ? 2 : 1
    if (body.flash) body.flash--
    // Lock the muzzle position from the start of each warning until firing.
    if (!boss.lines && !boss.aim && !boss.burst) {
      body.x += direction * (boss.phase === 3 ? blocker.fastSpeed : blocker.speed) / tickRate
      if (body.x <= 94 || body.x >= width - 94) direction *= -1
    }

    const top = body.y + body.halfHeight
    if (boss.lines && --boss.lines === 0) {
      muzzle.shotSpeed = blocker.lineSpeed
      muzzle.y = top
      for (let lane = -2; lane <= 2; lane++) {
        muzzle.x = body.x + lane * blocker.spacing
        fire(muzzle, true, 0)
      }
    }
    if (boss.aim && --boss.aim === 0) {
      muzzle.shotSpeed = blocker.aimedSpeed
      muzzle.x = body.x
      muzzle.y = top
      fire(muzzle, true, boss.angle)
    }
    if (boss.burst && --boss.burst === 0) {
      muzzle.shotSpeed = blocker.burstSpeed
      muzzle.x = body.x
      muzzle.y = body.y
      for (let i = 0; i < blocker.burstCount; i++) {
        fire(muzzle, true, boss.rotation + i * ringStep, 'burst')
      }
    }

    // Independent schedules keep earlier attacks active in later phases.
    if ((time + blocker.warning) % blocker.lineInterval === 0) boss.lines = blocker.warning
    if (boss.phase >= 2 && (time - blocker.aimAt) % blocker.aimedInterval === 0) {
      boss.aim = blocker.warning
      boss.angle = Math.atan2(player.x - body.x, player.y - top)
    }
    if (boss.phase === 3 && (time - blocker.burstAt) % blocker.burstInterval === 0) {
      boss.burst = blocker.warning
      const ring = (time - blocker.burstAt) / blocker.burstInterval
      boss.rotation = ring % 2 * ringStep / 2
    }
    return boss.lines === blocker.warning || boss.aim === blocker.warning || boss.burst === blocker.warning
  }
  return boss
}