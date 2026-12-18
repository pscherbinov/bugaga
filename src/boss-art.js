import { ringStep } from './boss.js'
import { blocker, width } from './config.js'

const dash = [8, 10]

function drawWarning(ctx, boss) {
  const { x, y, halfHeight } = boss.body
  const top = y + halfHeight
  ctx.strokeStyle = '#ff689b99'
  ctx.lineWidth = 2
  ctx.setLineDash(dash)
  ctx.beginPath()
  if (boss.lines) {
    for (let lane = -2; lane <= 2; lane++) {
      const start = x + lane * blocker.spacing
      ctx.moveTo(start, top)
      ctx.lineTo(start, top + 600)
      ctx.fillRect(start - 4, top, 8, 6)
    }
  }
  if (boss.aim) {
    ctx.strokeStyle = '#ffbd62'
    ctx.moveTo(x, top)
    ctx.lineTo(x + Math.tan(boss.angle) * 600, top + 600)
  }
  ctx.stroke()
  if (boss.burst) {
    const r = 65 + 30 * (1 - boss.burst / blocker.warning)
    ctx.fillStyle = '#ffbd42'
    for (let i = 0; i < blocker.burstCount; i++) {
      const angle = boss.rotation + ringStep * i
      ctx.fillRect(x + Math.sin(angle) * r - 2, y + Math.cos(angle) * r - 2, 5, 5)
    }
  }
}

export function drawBoss(ctx, boss, title) {
  const { body } = boss
  if (!body.active) return
  ctx.save()
  ctx.fillStyle = '#ff7194'
  ctx.font = 'bold 16px monospace'
  ctx.fillText(title + ': ' + boss.label, width / 2, 104, width - 32)
  ctx.fillStyle = '#47213e'
  ctx.fillRect(25, 115, width - 50, 7)
  ctx.fillStyle = '#ff467d'
  ctx.fillRect(25, 115, (width - 50) * body.hp / blocker.hp, 7)
  ctx.fillStyle = '#ff7194'
  if (boss.lines || boss.aim || boss.burst) drawWarning(ctx, boss)
  drawBlocker(ctx, body, boss.phase)
  ctx.restore()
}

export function drawBlocker(ctx, body, phase) {
  ctx.save()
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
  for (let i = 0; i < phase; i++) ctx.fillRect((i - phase / 2) * 14 + 2, 9, 10, 6)
  ctx.restore()
}