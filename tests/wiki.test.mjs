import test from 'node:test'
import assert from 'node:assert/strict'
import { enemies } from '../src/wiki.js'
import { sprints } from '../src/waves.js'
import { spawnGroup } from '../src/bugs.js'
import { blocker } from '../src/config.js'

test('wiki covers the actual Sprint labels, split enemies and Blocker', () => {
  const expected = new Map([['Blocker', blocker]])
  for (const group of sprints.flat()) {
    const bugs = Array.from({ length: group.count }, () => ({}))
    spawnGroup(bugs, group, () => 0.5)
    for (const bug of bugs) expected.set(bug.label, bug.type)
    for (const label of group.childLabels ?? []) expected.set(label, group.type.child)
  }
  assert.equal(enemies.length, expected.size)
  assert.deepEqual(new Map(enemies.map(e => [e.name, e.type])), expected)
})

test('every wiki entry has a definition and a gameplay tip in both languages', () => {
  for (const enemy of enemies) {
    for (const copy of [enemy, enemy.tip]) {
      assert.match(copy.en, /[a-z]/i, enemy.name)
      assert.match(copy.ru, /[а-я]/i, enemy.name)
    }
  }
})
