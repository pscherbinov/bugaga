import test from 'node:test'
import assert from 'node:assert/strict'
import { createRun } from '../src/run.js'
import { createAudio } from '../src/audio.js'
import { bestScore, mute } from '../src/storage.js'
import { blocker, finishTicks, minor } from '../src/config.js'

test('blocked storage keeps a session best and never prevents a run', () => {
  assert.equal(bestScore(140), 140)
  assert.equal(bestScore(60), 140)
  mute.write('true')
  assert.equal(mute.read(), '')
})

test('missing audio support allows silent play', () => {
  const audio = createAudio()
  audio.enable(true)
  audio.play('shot')
  audio.enable(false)
})

test('a replay has no prior equipment, timers, projectiles or score', () => {
  const first = createRun('Demo')
  first.weapons.equip('Claude')
  first.player.tests = 30
  first.drone.life = 50
  first.tick()
  const fresh = createRun(first.projectName)
  assert.equal(fresh.projectName, 'Demo')
  assert.deepEqual([fresh.score, fresh.debt, fresh.seconds, fresh.player.tests, fresh.drone.life], [0,0,0,0,0])
  assert.equal(fresh.weapons.model, null)
  for (const pool of [fresh.shots, fresh.pickups, fresh.particles]) {
    assert.ok(pool.every(item => !item.active && !item.life))
  }
})

test('victory effects do not inflate active play time', () => {
  const run = createRun('Demo', undefined, () => 0.5, [[{ at:0, count:0, type:minor }]])
  run.tick()
  assert.equal(run.boss.body.hp, blocker.hp)
  run.boss.body.hp = 1
  for (let i = 0; i < 120 && !run.outcome; i++) run.tick()
  assert.equal(run.outcome, 'finished')
  const elapsed = run.seconds
  for (let i = 0; i < finishTicks; i++) run.tick()
  assert.ok(run.done)
  assert.equal(run.seconds, elapsed)
})