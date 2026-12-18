import { drawLaptop } from './avatar.js'

const colors = ['#ff467d', '#ff8844', '#ffdf62', '#fff9d6', '#76faff']
const blasts = [[0, 0, 0, 120], [-55, -25, .12, 72], [52, 18, .2, 84], [0, 0, .32, 215]]

export function drawExplosion(ctx, body, progress, reduced) {
  ctx.save()
  ctx.translate(body.x, body.y)
  ctx.globalCompositeOperation = 'lighter'
  for (const [x, y, delay, size] of blasts) {
    const t = (progress - delay) / .68
    if (t < 0 || t >= 1) continue
    const radius = size * (reduced ? .36 : 1 - (1 - t) ** 3)
    const glow = ctx.createRadialGradient(x, y, 0, x, y, radius + 1)
    glow.addColorStop(0, '#fffacb')
    glow.addColorStop(.33, '#ff862d')
    glow.addColorStop(1, '#ff154500')
    ctx.globalAlpha = (1 - t) * (reduced ? .4 : 1)
    ctx.fillStyle = glow
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2)
    if (reduced) continue
    ctx.strokeStyle = delay ? '#ffb859' : '#69edff'
    ctx.lineWidth = 1 + 6 * (1 - t)
    ctx.beginPath()
    ctx.arc(x, y, radius, 0, Math.PI * 2)
    ctx.stroke()
    for (let i = 0; i < 40; i++) {
      const angle = i * 2.4 + delay
      const distance = radius * (.35 + i % 9 * .13)
      const side = (3 + i % 7) * (1 - t)
      ctx.fillStyle = colors[i % colors.length]
      ctx.fillRect(x + Math.sin(angle) * distance, y + Math.cos(angle) * distance + t * t * 225, side, side)
    }
  }
  ctx.restore()
}

// A low-resolution canvas keeps the shoreline and laptop on the same pixel grid.
export function drawBeach(canvas, time) {
  const w = 240
  const h = Math.round(w * canvas.clientHeight / canvas.clientWidth)
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w
    canvas.height = h
  }
  const ctx = canvas.getContext('2d')
  const horizon = Math.round(h * .36)
  const shore = Math.round(h * .69)
  function box(color, x, y, width, height) {
    ctx.fillStyle = color
    ctx.fillRect(Math.round(x), Math.round(y), width, height)
  }
  function band(y, end, top, bottom) {
    const gradient = ctx.createLinearGradient(0, y, 0, end)
    gradient.addColorStop(0, top)
    gradient.addColorStop(1, bottom)
    box(gradient, 0, y, w, end - y)
  }

  band(0, horizon, '#368efa', '#baf7ff')
  const sun = Math.min(20, Math.floor(horizon * .38))
  for (let y = -sun; y <= sun; y++) {
    const r = Math.round(Math.sqrt(sun ** 2 - y ** 2))
    box('#fff7ad', 183 - r, horizon * .5 + y, 2 * r, 1)
  }
  for (const [x, y] of [[35, .43], [80, .73], [211, .68]]) {
    box('#ddf8ff', x - 16, horizon * y, 36, 3)
    box('#ffffff', x - 11, horizon * y - 3, 24, 5)
    box('#ffffff', x - 4, horizon * y - 6, 11, 4)
  }
  band(horizon, shore + 8, '#0757c9', '#42f7df')
  for (let i = 0; i < 108; i++) {
    const depth = (i * 37 % 109) / 109
    const x = (i * 83 + 4 * Math.sin(time + i)) % w
    const shine = Math.abs(x - 183) < 10 + depth * 20
    box(shine ? '#ffffcb' : '#c1ffff88', x, horizon + depth * (shore - horizon), 2 + i % 7, 1)
  }
  for (let x = 0; x < w; x++) {
    const y = Math.round(shore + 3 * Math.sin(x / 23 + time) + 1.5 * Math.cos(x / 8 - time * 2))
    box('#ffdf93', x, y, 1, h - y)
    box('#f3b870', x, y, 1, 6)
    box('#fffce3', x, y - 2, 1, 3)
    if (x % 5 < 3) box('#fffce3', x, y - 5, 1, 1)
  }
  for (let i = 0; i < 60; i++) {
    box(i % 2 ? '#f2b570' : '#fff1be', i * 53 % w, shore + 10 + i * 17 % (h - shore - 10), 2, 1)
  }

  // Striped beach towel and contact shadow.
  const scale = Math.min(2, h / 78)
  const base = Math.round(h * .88)
  ctx.save()
  ctx.translate(w / 2, base)
  ctx.scale(scale, scale)
  box('#d69861', -37, -4, 74, 12)
  box('#fff5df', -37, -5, 74, 12)
  for (let x = -36; x < 36; x += 8) box('#ff6875', x, -5, 4, 12)
  box('#74406588', -29, -3, 58, 6)
  ctx.translate(0, -22)
  drawLaptop(ctx, null, 0, time)
  // Sleepy terminal face.
  box('#02160e', -20, -17, 40, 23)
  for (const x of [-13, 5]) {
    box('#62ff91', x, -8, 8, 2)
    box('#ff8c9b', x, -4, 4, 2)
  }
  box('#62ff91', -3, -3, 6, 2)
  box('#62ff91', -4, -5, 2, 2)
  box('#62ff91', 2, -5, 2, 2)
  ctx.restore()
}
