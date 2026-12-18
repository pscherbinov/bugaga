import test from 'node:test'
import assert from 'node:assert/strict'
import { projectName, bossLabel, createClock, createRun } from '../src/run.js'
import { viewport } from '../src/render.js'
import { translate } from '../src/i18n.js'

test('trim, validate and preserve literal Unicode project names', () => {
  assert.equal(projectName('  '), '')
  assert.equal(projectName(' <b>& '), '<b>&')
  for (const n of [1,2,24,25,40,41]) {
    const name = '🚀'.repeat(n)
    assert.equal(projectName(name), n === 1 || n > 40 ? null : name)
    assert.equal(bossLabel(name), n > 24 ? '🚀'.repeat(24) + '…' : name)
  }
})
test('fixed steps, capped catch-up and fresh restart', () => {
  const run = createRun('Проект')
  const advance = createClock(run.tick)
  for (let i = 0; i < 120; i++) advance(1000 / 120)
  assert.equal(run.seconds, 1)
  advance(60000)
  assert.equal(run.seconds, 1.1)
  assert.equal(createRun('New').seconds, 0)
})
test('viewport adapts without stretching', () => {
  assert.deepEqual(viewport(390,844,3), {height:844,pixelsX:1170,pixelsY:2532})
  assert.equal(viewport(360,800,2).height, 390 * 800 / 360)
  assert.equal(viewport(260,400,2).height, 600)
})
test('English fallback and Russian default name', () => {
  assert.equal(translate('ru','fallback'), 'Старый монолит')
  assert.equal(translate('fr','fallback'), 'Legacy Monolith')
})
