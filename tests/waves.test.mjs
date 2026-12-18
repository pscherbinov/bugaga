import { createWaves } from '../src/waves.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { createRun } from '../src/run.js'
import { major, minor, tickRate, waveTiming, damageCueTicks, referenceHeight } from '../src/config.js'

function group(type, at = 0) {
  return { type, at, count: 1, shape: 'line', entry: 'top', top: 120 }
}
function play(schedule) {
  return createRun('Test', { direction: 1 }, () => 0.5, schedule)
}
function advance(run, count) {
  for (let i = 0; i < count; i++) run.tick()
}

test('clearing a group waits for pending spawns, then advances once', () => {
  const run = play([[group(minor), group(major, 30)], [group(minor)]])
  run.bugs[0].active = false
  advance(run, 29)
  assert.equal(run.sprint, 1)
  run.tick()
  assert.equal(run.bugs[0].hp, major.hp)
  run.bugs[0].active = false
  run.tick()
  assert.equal(run.sprint, 2)
  assert.ok(run.announcing)
  assert.ok(run.shots.every(s => !s.active))
  advance(run, waveTiming.bannerTicks)
  assert.equal(run.sprint, 2)
  assert.equal(run.bugs[0].hp, minor.hp)
  assert.ok(!run.announcing)
})

test('a surviving Major blocks advancement indefinitely until killed', () => {
  const run = play([[group(major)], [group(minor)]])
  advance(run, 30 * tickRate)
  assert.equal(run.sprint, 1)
  assert.equal(run.debt, 0)
  const target = run.bugs[0]
  assert.ok(target.active)
  Object.assign(run.shots[0], { active: true, hostile: false, x: target.x, y: target.y,
    vx: 0, vy: 0, halfWidth: 2, halfHeight: 7, damage: major.hp })
  run.tick()
  assert.equal(run.sprint, 2)
  assert.ok(run.shots.every(s => !s.active))
})

test('an escape can still end the run through debt', () => {
  const run = play([[group(minor)], [group(minor)]])
  advance(run, 60)
  run.debt = 100 - minor.debt
  run.bugs[0].y = referenceHeight + 20
  run.tick()
  assert.equal(run.debt, 100)
  assert.ok(run.done)
  assert.equal(run.sprint, 1)
})

test('invulnerability cannot prevent escape debt', () => {
  const run = play([[group(minor)]])
  advance(run, 60)
  run.player.shieldTicks = 100
  run.bugs[0].hp = 1
  run.bugs[0].y = referenceHeight + 20
  advance(run, 2)
  assert.equal(run.debt, minor.debt)
  assert.equal(run.boss, null)
  assert.ok(run.bugs[0].active)
  assert.equal(run.bugs[0].hp, 1)
})

test('multiple escapes share a temporary debt notice without a player hit', () => {
  const run = play([[{ ...group(minor), count: 2 }]])
  advance(run, tickRate)
  for (const bug of run.bugs.slice(0, 2)) bug.y = referenceHeight + 20
  run.tick()
  assert.equal(run.escapes, 2)
  assert.equal(run.escapeDebt, 2 * minor.debt)
  assert.equal(run.escapeTicks, damageCueTicks)
  assert.equal(run.damageTicks, 0)
  advance(run, damageCueTicks)
  assert.equal(run.escapeTicks, 0)
  assert.equal(run.escapeDebt, 0)
  assert.equal(run.debt, 2 * minor.debt)
})

test('play all five Sprints, dodge incoming shots and restart', () => {
  const input = { direction: 0 }
  const run = createRun('Test', input, () => 0.5)
  const seen = new Set()
  for (let i = 0; i < 600 * tickRate && !run.done; i++) {
    seen.add(run.sprint)
    const target = run.bugs.filter(b => b.active && !b.hidden).sort((a,b) => b.y - a.y)[0]
    if (target) input.targetX = target.x
    // Choose a clear lane before the volley reaches the laptop.
    const incoming = run.shots.filter(s => s.active && s.hostile && s.vy > 0 &&
      s.y >= run.player.y - 30 * s.vy && s.y <= run.player.y + 30)
    if (incoming.length) {
      let best = Infinity
      for (let x = 25; x <= 365; x += 5) {
        if (incoming.some(s => Math.abs(s.x + s.vx * (run.player.y - s.y) / s.vy - x) < 35)) continue
        const cost = Math.abs(x - run.player.x) + 0.5 * Math.abs(x - (target?.x ?? 195))
        if (cost < best) {
          input.targetX = x
          best = cost
        }
      }
    }
    run.tick()
  }
  assert.deepEqual([...seen], [1,2,3,4,5])
  assert.equal(run.outcome, 'finished')
  assert.ok(run.done && run.debt < 100)
  assert.ok(run.score > 0)
  const fresh = createRun('Test')
  assert.deepEqual([fresh.debt, fresh.score, fresh.sprint], [0,0,1])
})

test('Sprint 5 force push splits into two named hotfixes and ends with a V', () => {
  const waves = createWaves(() => 0.5)
  for (let i = 1; i < 5; i++) waves.advance()
  for (let i = 0; i < waveTiming.bannerTicks - 1 + 19 * tickRate; i++) waves.update()
  const push = waves.bugs.find(b => b.active && b.label === 'git push -f')
  assert.ok(push)
  push.active = false
  waves.split(push)
  waves.spawnChildren()
  const fixes = waves.bugs.filter(b => b.active && b.label.startsWith('hotfix'))
  assert.deepEqual(fixes.map(b => b.label), ['hotfix', 'hotfix_2'])
  assert.ok(fixes.every(b => b.type === major))
  for (let i = 0; i < 14 * tickRate; i++) waves.update()
  const [left, middle, right] = ['TODO', 'FIXME', 'HACK'].map(name =>
    waves.bugs.find(b => b.active && b.label === name))
  assert.ok(left.x < middle.x && middle.x < right.x)
  assert.ok(middle.y > left.y && middle.y > right.y)
})
