import test from 'node:test'
import assert from 'node:assert/strict'
import { createRun } from '../src/run.js'
import { resolveCombat } from '../src/combat.js'
import { createWeapons } from '../src/weapons.js'

import { major, minor, commit, tickRate, damageCueTicks, hitDebt } from '../src/config.js'

const mixed = [[
  { at: 0, type: major, count: 3, top: 120, shape: 'line', entry: 'top' },
  { at: 0, type: minor, count: 9, top: 180, shape: 'grid', entry: 'left' }
]]

test('defeating a Minor and a Major scores exactly once each', () => {
  const state = createRun('Demo', undefined, Math.random, mixed)
  const shot = state.shots[0]
  const hit = bug => {
    Object.assign(shot, { x: bug.x, y: bug.y, halfWidth: 2, halfHeight: 7, active: true })
    resolveCombat(state, () => {})
  }
  for (let i = 0; i < minor.hp; i++) hit(state.bugs[3])
  assert.equal(state.score, minor.points)
  const target = state.bugs[0]
  for (let i = 1; i < major.hp; i++) hit(target)
  assert.equal(target.hp, 1)
  hit(target)
  hit(target)
  assert.equal(state.score, minor.points + major.points)
})

test('only damaging bullets trigger impact feedback, once per hit', () => {
  const run = createRun('Demo')
  function shoot() {
    Object.assign(run.shots[0], { active: true, hostile: true, x: run.player.x,
      y: run.player.y, halfWidth: 4, halfHeight: 7 })
    resolveCombat(run, () => {})
  }
  run.player.tests = 60
  shoot()
  assert.equal(run.damageHits, 0)
  assert.equal(run.damageTicks, 0)
  run.player.shieldTicks = 0
  shoot()
  assert.equal(run.damageTicks, damageCueTicks)
  run.tick()
  shoot()
  assert.equal(run.damageHits, 1)
  assert.equal(run.debt, hitDebt)
  assert.equal(run.damageTicks, damageCueTicks - 1)
  for (let i = 1; i < damageCueTicks; i++) run.tick()
  assert.equal(run.damageTicks, 0)
})

test('contact returns bugs to formation and blocks simultaneous hits', () => {
  const state = createRun('Demo')
  for (const bug of state.bugs.slice(0, 2)) {
    bug.x = state.player.x
    bug.y = state.player.y
  }
  resolveCombat(state, () => {})
  assert.equal(state.debt, 10)
  assert.equal(state.player.shieldTicks, 120)
  for (const bug of state.bugs.slice(0, 2)) {
    assert.ok(bug.active)
    assert.equal(bug.y, bug.top)
  }
  assert.equal(state.score, 0)
})

test('pooled shots follow the configured fire rate', () => {
  const weapons = createWeapons()
  const player = createRun('Demo').player
  let fired = 0
  for (let i = 0; i < tickRate; i++) {
    weapons.update(player)
    for (const shot of weapons.shots) {
      if (shot.active) fired++
      shot.active = false
    }
  }
  assert.equal(fired, Math.ceil(tickRate / commit.interval))
})

for (const mode of ['pointer', 'keyboard']) {
  test(mode + ' can clear the mixed formation', () => {
    const input = { direction: 0 }
    const run = createRun('Demo', input, () => 0.5, mixed)
    for (let i = 0; i < 1800 && !run.boss && !run.done; i++) {
      const target = run.bugs.find(b => b.active)
      if (target) {
        const delta = target.x - run.player.x
        if (mode === 'pointer') input.targetX = target.x
        else input.direction = Math.abs(delta) > 4 ? Math.sign(delta) : 0
      }
      run.tick()
      assert.ok(run.player.x >= 22 && run.player.x <= 368)
    }
    assert.ok(run.boss && run.debt < 100)
    assert.ok(run.score >= 90)
    assert.ok(run.bugs.every(b => !b.active || b === run.boss.body))
  })
}
