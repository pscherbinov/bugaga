import { blocker, tickRate, width } from './config.js'

const dash = [8, 10]

function drawWarning(ctx, boss) {
  const { x, y, halfHeight } = boss.body
  const top = y + halfHeight
  ctx.strokeStyle = '#ff689b99'
  ctx.lineWidth = 2
  ctx.setLineDash(dash)
  ctx.beginPath()
  const radius = boss.aimed ? 0 : 2
  for (let lane = -radius; lane <= radius; lane++) {
    const start = x + lane * blocker.spacing
    ctx.moveTo(start, top)
    ctx.lineTo(start + (boss.aimed ? Math.tan(boss.angle) * 600 : 0), top + 600)
    ctx.fillRect(start - 4, top, 8, 6)
  }
  ctx.stroke()
}

export function drawBoss(ctx, boss, title) {
  const { body } = boss
  if (!body.active) return
  ctx.save()
  const seconds = Math.ceil(boss.remaining / tickRate)
  ctx.fillStyle = '#ff7194'
  ctx.font = 'bold 16px monospace'
  ctx.fillText(title + ': ' + boss.label, width / 2, 104, width - 32)
  ctx.fillStyle = '#47213e'
  ctx.fillRect(25, 115, width - 50, 7)
  ctx.fillStyle = '#ff467d'
  ctx.fillRect(25, 115, (width - 50) * body.hp / blocker.hp, 7)
  ctx.fillStyle = seconds <= 10 ? '#ff7194' : '#fff'
  ctx.font = 'bold 19px monospace'
  ctx.fillText('00:' + String(seconds).padStart(2, '0'), width / 2, 151)
  ctx.fillStyle = '#ff7194'
  if (boss.warning) drawWarning(ctx, boss)
  if (boss.spawning) ctx.fillText('! +1', boss.spawnX, 295)
  ctx.translate(Math.round(body.x), body.y)
  ctx.fillStyle = body.flash ? '#fff' : '#ff477c'
  ctx.fillRect(-48, -29, 96, 58)
  ctx.fillRect(-60, -18, 120, 34)
  for (let side = -1; side <= 1; side += 2) {
    ctx.fillRect(34 * side, -35, 9 * side, 12)
    ctx.fillRect(24 * side, 28, 16 * side, 7)
  }
  ctx.fillStyle = '#270c29'
  ctx.fillRect(-44, -22, 88, 44)
  ctx.fillStyle = '#fff'
  ctx.fillRect(-33, -10, 22, 7)
  ctx.fillRect(11, -10, 22, 7)
  ctx.fillStyle = '#ff477c'
  for (let i = 0; i < boss.phase; i++) ctx.fillRect((i - boss.phase / 2) * 14 + 2, 9, 10, 6)
  ctx.restore()
}