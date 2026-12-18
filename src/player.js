import { effects, width, referenceHeight, playerSpeed, tickRate } from './config.js'

export function createPlayer() {
  return { x: width / 2, y: referenceHeight - 108, halfWidth: 22, halfHeight: 21, shieldTicks: 0, tests: 0, coffee: 0 }
}

export function movePlayer(player, input) {
  const limit = playerSpeed / tickRate * (player.coffee ? effects.multiplier : 1)
  const delta = input.targetX == null ? input.direction * limit : (input.targetX - player.x) * 0.22
  const step = Math.max(-limit, Math.min(limit, delta))
  player.x = Math.min(width - player.halfWidth, Math.max(player.halfWidth, player.x + step))
  if (player.shieldTicks) player.shieldTicks--
}