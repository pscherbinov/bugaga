import { tokens } from './config.js'

// The screen fits the 44px collision box. Only the keyboard lip extends past it.
export function drawLaptop(ctx, model, charge, seconds, icon) {
  ctx.save()
  const cursor = seconds % 1 < 0.62
  const low = model && charge < tokens.low
  const ink = low && cursor ? '#ffb65c' : '#62ff91'

  // Stepped lid, inset panel and camera.
  ctx.fillStyle = '#100d22'
  ctx.fillRect(-24, -21, 48, 32)
  ctx.fillStyle = '#b7acf9'
  ctx.fillRect(-23, -20, 46, 30)
  ctx.fillRect(-21, -22, 42, 2)
  ctx.fillStyle = '#f2edff'
  ctx.fillRect(-21, -22, 42, 1)
  ctx.fillStyle = '#433771'
  ctx.fillRect(-1, -21, 2, 2)
  ctx.fillStyle = '#02160e'
  ctx.fillRect(-21, -18, 42, 25)

  if (icon?.naturalWidth) {
    ctx.fillStyle = '#fff'
    ctx.fillRect(-10, -16, 20, 20)
    ctx.drawImage(icon, -9, -15, 18, 18)
  } else {
    ctx.fillStyle = ink
    ctx.textAlign = 'center'
    if (model) {
      ctx.font = 'bold 12px monospace'
      ctx.fillText(model, 0, -4, 40)
      ctx.fillStyle = '#174d38'
      ctx.fillRect(-17, 0, 34, 3)
      ctx.fillStyle = ink
      ctx.fillRect(-17, 0, Math.ceil(34 * charge / tokens.max), 3)
    } else {
      ctx.font = 'bold 19px monospace'
      ctx.fillText('>', -5, 0)
      if (cursor) ctx.fillRect(2, -2, 9, 3)
    }
  }

  // Hinge and a widening keyboard deck with a recessed trackpad.
  ctx.fillStyle = '#514883'
  ctx.fillRect(-22, 8, 44, 2)
  ctx.fillStyle = '#d9d3ff'
  ctx.fillRect(-23, 10, 46, 3)
  ctx.fillRect(-25, 13, 50, 3)
  ctx.fillRect(-27, 16, 54, 4)
  ctx.fillStyle = '#453f70'
  for (let x = -19; x < 20; x += 5) ctx.fillRect(x, 11, 4, 2)
  for (let x = -21; x < 21; x += 5) ctx.fillRect(x, 14, 4, 2)
  ctx.fillStyle = '#9289ce'
  ctx.fillRect(-6, 17, 12, 3)
  ctx.fillStyle = '#7764bd'
  ctx.fillRect(-26, 20, 52, 2)
  ctx.fillStyle = ink
  ctx.fillRect(19, 20, 4, 2)
  ctx.restore()
}