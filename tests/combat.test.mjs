import test from 'node:test'
import assert from 'node:assert/strict'
import { createRun } from '../src/run.js'
import { resolveCombat } from '../src/combat.js'
import { createWeapons } from '../src/weapons.js'

import { major, minor } from '../src/config.js'

const mixed = [[
  { at: 0, type: major, count: 3, top: 120, shape: 'line', entry: 'top' },
  { at: 0, type: minor, count: 9, top: 180, shape: 'grid', entry: 'left' }
]]

test('one and three hits score exactly once', () => {
  const state = createRun('Demo', undefined, Math.random, mixed)
  const shot = state.shots[0]
  const hit = bug => {
    Object.assign(shot, { x: bug.x, y: bug.y, halfWidth: 2, halfHeight: 7, active: true })
    resolveCombat(state, () => {})
  }
  hit(state.bugs[3])
  assert.equal(state.score, 10)
  const major = state.bugs[0]
  hit(major)
  hit(major)
  assert.equal(major.hp, 1)
  hit(major)
  hit(major)
  assert.equal(state.score, 40)
})

test('contact consumes the bug and blocks simultaneous hits', () => {
  const state = createRun('Demo')
  for (const bug of state.bugs.slice(0, 2)) {
    bug.x = state.player.x
    bug.y = state.player.y
  }
  resolveCombat(state, () => {})
  assert.equal(state.debt, 10)
  assert.equal(state.player.shieldTicks, 120)
  assert.equal(state.bugs[0].active, false)
  assert.equal(state.score, 0)
})

test('four pooled shots in a second', () => {
  const weapons = createWeapons()
  const player = createRun('Demo').player
  let fired = 0
  for (let i = 0; i < 60; i++) {
    weapons.update(player)
    for (const shot of weapons.shots) {
      if (shot.active) fired++
      shot.active = false
    }
  }
  assert.equal(fired, 4)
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