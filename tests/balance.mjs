import { createRun } from '../src/run.js'
import { blocker, minor, tickRate } from '../src/config.js'

function simulate(seed, reaction, model) {
  let n = seed
  const random = () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296
  const input = { direction: 0 }
  const short = [[{ at: 0, count: 0, type: minor }]]
  const run = createRun('Demo', input, random, model ? short : undefined)
  let reached = null
  let debt = null
  for (let frame = 0; frame < 300 * tickRate && !run.done; frame++) {
    if (run.boss && reached === null) {
      reached = run.seconds
      debt = run.debt
      if (model && model !== 'commit') run.weapons.equip(model)
    }
    if (frame % reaction === 0) {
      const pickup = run.pickups.find(item => item.active && item.kind !== 'friday' && item.y > 560)
      const target = run.bugs.filter(b => b.active && !b.hidden).sort((a,b) => b.y - a.y)[0]
      input.targetX = pickup?.x ?? target?.x ?? run.player.x
    }
    run.tick()
  }
  if (!run.done) throw Error('Run stalled')
  const fight = run.boss ? (blocker.duration - run.boss.remaining) / tickRate : null
  console.log([model ?? seed, reaction, debt ?? '-', fight?.toFixed(1) ?? '-', run.seconds.toFixed(1), run.outcome, run.debt].join(' | '))
}

console.log('Seed / weapon | Reaction ticks | Entry debt | Fight s | Run s | Outcome | Final debt')
for (let seed = 1; seed <= 10; seed++) simulate(seed, 6 + seed * 2)
for (const model of ['commit', 'DeepSeek', 'GPT', 'Claude']) simulate(1, 1, model)