import { drawBoss } from './boss-art.js'
import { blocker } from './config.js'
import { drawLaptop } from './avatar.js'
import { icons } from './icons.js'
import { translate } from './i18n.js'
import { width, referenceHeight } from './config.js'

export function viewport(w, h, ratio) {
  return {
    height: width * h / w,
    pixelsX: Math.round(w * ratio),
    pixelsY: Math.round(h * ratio)
  }
}

export function createRenderer(canvas) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const ctx = canvas.getContext('2d')
  const stars = Array.from({ length: 110 }, () => ({
    x: Math.random() * width, y: Math.random(), size: Math.random() * 1.7 + 0.6
  }))
  let height, sky

  function resize() {
    const bounds = canvas.getBoundingClientRect()
    if (!bounds.width || !bounds.height) return
    const view = viewport(bounds.width, bounds.height, window.devicePixelRatio || 1)
    canvas.width = view.pixelsX
    canvas.height = view.pixelsY
    height = view.height
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0)
    sky = ctx.createLinearGradient(0, 0, 0, height)
    sky.addColorStop(0, '#09091c')
    sky.addColorStop(0.42, '#21134a')
    sky.addColorStop(1, '#09091b')
  }

  resize()
  new ResizeObserver(resize).observe(canvas)
  window.addEventListener('resize', resize)
  return (run, language) => {
    if (!height) return
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, width, height)
    ctx.fillStyle = '#b7aaff99'
    for (const star of stars) {
      const y = (star.y + (run?.seconds ?? 0) * star.size * 20 / referenceHeight) % 1
      ctx.fillRect(star.x, y * height, star.size, star.size)
    }
    if (!run) return
    ctx.save()
    if (run.shake && !reducedMotion.matches) {
      const amplitude = Math.min(3, run.shake / 2)
      ctx.translate(Math.sin(run.shake * 4) * amplitude, Math.cos(run.shake * 3) * amplitude)
    }
    drawFormation(ctx, run, height / referenceHeight, language)
    ctx.restore()
  }
}

function drawFormation(ctx, run, scaleY, language) {
  ctx.save()
  ctx.scale(1, scaleY)
  ctx.textAlign = 'center'
  ctx.font = 'bold 14px monospace'
  if (run.boss) drawBoss(ctx, run.boss, translate(language, 'boss'))
  for (const bug of run.bugs) {
    if (!bug.active || bug.hidden || bug.type === blocker) continue
    const color = bug.flash ? '#fff' : bug.type.critical ? '#ffb058' :
      bug.type.label ? '#c1a0ff' : bug.type.hp > 1 ? '#ff8cb4' : '#71ebff'
    const left = bug.x - bug.halfWidth
    const half = bug.halfHeight
    ctx.fillStyle = '#191432'
    ctx.fillRect(left, bug.y - half, bug.halfWidth * 2, half * 2)
    ctx.fillStyle = color
    for (let side = -1; side <= 1; side += 2) {
      const edge = bug.x + side * bug.halfWidth
      ctx.fillRect(edge, bug.y - half, -side * 3, half * 2)
      ctx.fillRect(edge, bug.y - half, -side * 9, 3)
      ctx.fillRect(edge, bug.y + half - 3, -side * 9, 3)
    }
    if (bug.scale > 1) {
      ctx.save()
      ctx.translate(bug.x, bug.y)
      ctx.scale(bug.scale, bug.scale)
      ctx.fillText(bug.label, 0, 5)
      ctx.restore()
    } else ctx.fillText(bug.label, bug.x, bug.y + 5)
    if (bug.type.hp > 1) {
      for (let i = 0; i < bug.hp; i++) ctx.fillRect(bug.x - (bug.type.hp * 11 - 3) / 2 + i * 11, bug.y + half - 4, 8, 3)
    }
  }
  for (const shot of run.shots) {
    if (!shot.active) continue
    if (shot.beam) {
      ctx.beginPath()
      ctx.moveTo(shot.x, shot.y)
      ctx.lineTo(shot.x + shot.vx * 100, shot.y + shot.vy * 100)
      ctx.lineWidth = shot.life + 2
      ctx.strokeStyle = '#ff884c'
      ctx.stroke()
      ctx.lineWidth = 2
      ctx.strokeStyle = '#fff6db'
      ctx.stroke()
      continue
    }
    ctx.fillStyle = shot.hostile ? '#ff729d' : shot.weapon === 'GPT' ? '#fff' :
      shot.weapon === 'DeepSeek' ? '#70beff' : '#bcff61'
    ctx.fillRect(shot.x - shot.halfWidth, shot.y - 7, shot.halfWidth * 2, 14)
  }
  ctx.fillStyle = '#fff594'
  for (const spark of run.particles) {
    if (spark.life) ctx.fillRect(spark.x, spark.y, 4, 4)
  }
  if (run.drone.life) drawFrog(ctx, run.drone.x, run.drone.y)
  drawPickups(ctx, run.pickups, language)
  drawPlayer(ctx, run.player, run.weapons, run.seconds)
  ctx.restore()
}

function drawPlayer(ctx, player, weapons, seconds) {
  ctx.translate(Math.round(player.x), player.y)
  if (player.tests) {
    ctx.beginPath()
    ctx.arc(0, 0, 35, 0, Math.PI * 2)
    ctx.strokeStyle = '#85e7ff'
    ctx.lineWidth = 2
    ctx.stroke()
  }
  if (player.shieldTicks % 12 > 5) ctx.globalAlpha = 0.4
  drawLaptop(ctx, weapons.model, weapons.tokens, seconds)
}

function drawFrog(ctx, x, y) {
  ctx.save()
  ctx.translate(Math.round(x), Math.round(y))
  ctx.fillStyle = '#50c964'
  ctx.fillRect(-10, -3, 20, 10)
  ctx.fillRect(-8, 6, 16, 3)
  ctx.fillStyle = '#a4f86b'
  ctx.fillRect(-10, -3, 20, 7)
  ctx.fillStyle = '#ecffac'
  ctx.fillRect(-6, 4, 12, 4)
  for (let side = -1; side <= 1; side += 2) {
    ctx.fillStyle = '#a4f86b'
    ctx.fillRect(side * 2, -9, side * 8, 8)
    ctx.fillRect(side * 6, 7, side * 6, 3)
    ctx.fillStyle = '#fff'
    ctx.fillRect(side * 3, -8, side * 6, 6)
    ctx.fillStyle = '#10142b'
    ctx.fillRect(side * 4, -7, side * 3, 4)
    ctx.fillRect(side * 4, 0, side * 2, 2)
    ctx.fillStyle = '#ff99a3'
    ctx.fillRect(side * 7, 1, side * 3, 2)
  }
  ctx.fillStyle = '#10142b'
  ctx.fillRect(-4, 2, 8, 2)
  ctx.restore()
}

function drawPickups(ctx, items, language) {
  ctx.save()
  ctx.font = 'bold 12px monospace'
  for (const item of items) {
    if (!item.active) continue
    const { x, y, kind } = item
    const icon = icons[kind]
    const color = kind === 'friday' ? '#ff759b' : (icon || kind === 'frog') ? '#bbff65' : '#ffdb71'
    ctx.fillStyle = color
    ctx.fillRect(x - 17, y - 17, 34, 34)
    ctx.fillStyle = icon ? '#fff' : '#191131'
    ctx.fillRect(x - 15, y - 15, 30, 30)
    if (kind === 'frog') drawFrog(ctx, x, y)
    else if (icon?.naturalWidth) ctx.drawImage(icon, x - 13, y - 13, 26, 26)
    else {
      ctx.fillStyle = icon ? '#191131' : color
      ctx.fillText(symbols[kind] ?? kind[0], x, y + 4)
    }
    ctx.fillStyle = '#100a29'
    ctx.fillRect(x - 42, y + 17, 84, 16)
    ctx.fillStyle = color
    ctx.fillText(icon ? kind : translate(language, kind), x, y + 29, 80)
  }
  ctx.restore()
}

const symbols = { coffee: '>>', tests: '✓', refactor: '-15', friday: '!+6', refill: '100' }
