// Browser fixture only. Start each real run just before a different outcome.
import { createRun as fresh } from '../src/run.js?real'
import { minor } from '../src/config.js'
export { createClock, projectName } from '../src/run.js?real'

let sequence = 0
export function createRun(name, input) {
  const run = fresh(name, input, () => 0.5, [[{ at: 0, count: 0, type: minor }]])
  run.tick()
  switch (sequence++) {
    case 0:
      run.boss.body.hp = 1
      break
    case 1:
      run.debt = 95
      Object.assign(run.shots[0], { active:true, hostile:true, x:195, y:600, vx:0, vy:3, halfWidth:4, halfHeight:7 })
      break
    case 2:
      run.boss.remaining = 45
      break
    default: return fresh(name, input)
  }
  return run
}