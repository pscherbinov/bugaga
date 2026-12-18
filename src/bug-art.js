export function drawBug(ctx, bug) {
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
