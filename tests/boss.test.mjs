import test from 'node:test'
import assert from 'node:assert/strict'
import { createRun } from '../src/run.js'
import { blocker, race, leak, merge, heisen, minor, major, tickRate, finishTicks } from '../src/config.js'
import { moveBugs } from '../src/bugs.js'
import { resolveCombat } from '../src/combat.js'

const random = () => 0.5
function single(type, project = 'Build <b>&') {
  return createRun(project, { direction: 0 }, random, [[{
    at: 0, type, count: 1, shape: 'line', entry: 'top', top: 200, center: 195
  }]])
}

function fight(project) {
  const run = single(minor, project)
  run.bugs[0].active = false
  run.tick()
  return run
}

function hit(run, damage) {
  const target = run.bugs[0]
  Object.assign(run.shots[0], {
    x: target.x, y: target.y, halfWidth: 2, halfHeight: 7,
    active: true, hostile: false, vx: 0, vy: 0, damage
  })
}

for (const [type, child] of [[race,minor], [merge,major]]) {
  test(type.label + ' spawns two children before clear', () => {
    const run = single(type)
    hit(run, type.hp)
    run.tick()
    assert.equal(run.score, type.points)
    assert.equal(run.boss, null)
    const children = run.bugs.filter(b => b.active)
    assert.equal(children.length, 2)
    assert.ok(children.every(b => b.type === child && b.hp === child.hp))
  })
}

test('race teleports every two seconds and leak grows and accelerates', () => {
  const a = single(race)
  const b = single(leak)
  const shots = []
  const fire = bug => shots.push(bug.shotSpeed)
  for (let i = 1; i <= 600; i++) {
    moveBugs(a.bugs, fire, random)
    moveBugs(b.bugs, fire, random)
    if (i === 119) assert.equal(a.bugs[0].x, 195)
    if (i === 120) assert.notEqual(a.bugs[0].x, 195)
    if (i === 240) assert.equal(a.bugs[0].x, 195)
  }
  assert.ok(b.bugs[0].halfWidth > leak.halfWidth)
  assert.ok(shots.length >= 3 && shots.at(-1) > shots[0])
})

test('invisible Heisenbug lets shots through', () => {
  const run = single(heisen)
  for (let i = 0; i < heisen.visibleTicks; i++) moveBugs(run.bugs, null, random)
  hit(run, 1)
  resolveCombat(run, () => {})
  assert.equal(run.bugs[0].hp, 2)
  assert.ok(run.shots[0].active)
  for (let i = heisen.visibleTicks; i < heisen.period; i++) moveBugs(run.bugs, null, random)
  resolveCombat(run, () => {})
  assert.equal(run.bugs[0].hp, 1)
})

test('each attack has a half-second warning and aimed shots lock on at warning time', () => {
  const run = fight()
  const boss = run.boss
  assert.equal(boss.label, 'Build <b>&')
  const angles = []
  const step = () => boss.update(run.player, (_source, _hostile, angle) => angles.push(angle))
  for (let i = 0; i < 90; i++) step()
  assert.equal(boss.warning, tickRate / 2)
  assert.equal(angles.length, 0)
  for (let i = 0; i < 30; i++) step()
  assert.deepEqual(angles, [0,0,0,0,0])
  boss.body.hp = blocker.hp * 2 / 3
  for (let i = 0; i < 150; i++) step()
  assert.equal(boss.phase, 2)
  assert.equal(boss.spawning, 30)
  for (let i = 0; i < 30; i++) step()
  assert.ok(run.bugs.some(b => b.active && b.type === minor))
  boss.body.hp = blocker.hp / 3
  step()
  assert.equal(boss.phase, 3)
  assert.equal(boss.warning, 30)
  const angle = boss.angle
  run.player.x = 40
  for (let i = 0; i < 30; i++) step()
  assert.equal(angles.at(-1), angle)
})

test('45 seconds ends the run independently of debt', () => {
  const run = fight('Я'.repeat(40))
  assert.equal(run.boss.label, 'Я'.repeat(24) + '…')
  run.player.x = 22
  for (let i = 0; i < blocker.duration - 1; i++) run.tick()
  assert.equal(run.done, false)
  run.tick()
  assert.equal(run.outcome, 'timeout')
  assert.ok(run.done && run.debt < 100)
})

test('lethal hit wins on the last tick and awards points only once', () => {
  const run = fight()
  run.boss.remaining = 1
  hit(run, blocker.hp)
  for (let i = 0; i <= finishTicks; i++) run.tick()
  assert.equal(run.outcome, 'finished')
  assert.equal(run.score, 1000)
  assert.ok(run.done)
})