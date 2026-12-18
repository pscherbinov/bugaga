import { createWaves } from '../src/waves.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { createRun } from '../src/run.js'
import { major, minor, tickRate, waveTiming, referenceHeight } from '../src/config.js'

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
  assert.equal(run.bugs[0].hp, 3)
  run.bugs[0].active = false
  run.tick()
  assert.equal(run.sprint, 2)
  assert.ok(run.announcing)
  assert.ok(run.shots.every(s => !s.active))
  advance(run, waveTiming.bannerTicks)
  assert.equal(run.sprint, 2)
  assert.equal(run.bugs[0].hp, 1)
  assert.ok(!run.announcing)
})

test('timeout charges a surviving Major once and removes hostile shots', () => {
  const run = play([[group(major)], [group(minor)]])
  advance(run, waveTiming.cleanupTicks - 1)
  assert.equal(run.debt, 0)
  run.tick()
  assert.equal(run.debt, 8)
  assert.ok(run.shots.every(s => !s.active))
  advance(run, 30)
  assert.equal(run.debt, 8)
  assert.equal(run.sprint, 2)
})

test('timeout defeat takes priority over transition', () => {
  const run = play([[group(major)], [group(minor)]])
  run.debt = 95
  advance(run, waveTiming.cleanupTicks + 5)
  assert.equal(run.debt, 100)
  assert.ok(run.done)
  assert.equal(run.sprint, 1)
})

test('invulnerability cannot prevent escape debt', () => {
  const run = play([[group(minor)]])
  advance(run, 60)
  run.player.shieldTicks = 100
  run.bugs[0].y = referenceHeight + 20
  advance(run, 2)
  assert.equal(run.debt, 3)
})

test('play all five Sprints, dodge incoming shots and restart', () => {
  const input = { direction: 0 }
  const run = createRun('Test', input, () => 0.5)
  const seen = new Set()
  for (let i = 0; i < 15000 && !run.done; i++) {
    seen.add(run.sprint)
    const target = run.bugs.filter(b => b.active && !b.hidden).sort((a,b) => b.y - a.y)[0]
    if (target) input.targetX = target.x
    const threat = run.shots.find(s => s.active && s.hostile &&
      s.y > run.player.y - 80 && s.y < run.player.y + 10 && Math.abs(s.x - run.player.x) < 32)
    if (threat) input.targetX = threat.x + (threat.x < 195 ? 60 : -60)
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
