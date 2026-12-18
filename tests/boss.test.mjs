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

test('race teleports on schedule and leak grows and accelerates', () => {
  const a = single(race)
  const b = single(leak)
  const shots = []
  const fire = bug => shots.push(bug.shotSpeed)
  for (let i = 1; i <= 600; i++) {
    moveBugs(a.bugs, fire, random)
    moveBugs(b.bugs, fire, random)
    if (i === race.teleportTicks - 1) assert.equal(a.bugs[0].x, 195)
    if (i === race.teleportTicks) assert.notEqual(a.bugs[0].x, 195)
    if (i === 2 * race.teleportTicks) assert.equal(a.bugs[0].x, 195)
  }
  assert.ok(b.bugs[0].halfWidth > leak.halfWidth)
  assert.ok(shots.length >= 3 && shots.at(-1) > shots[0])
})

test('invisible Heisenbug lets shots through', () => {
  const run = single(heisen)
  for (let i = 0; i < heisen.visibleTicks; i++) moveBugs(run.bugs, null, random)
  hit(run, 1)
  resolveCombat(run, () => {})
  assert.equal(run.bugs[0].hp, heisen.hp)
  assert.ok(run.shots[0].active)
  for (let i = heisen.visibleTicks; i < heisen.period; i++) moveBugs(run.bugs, null, random)
  resolveCombat(run, () => {})
  assert.equal(run.bugs[0].hp, heisen.hp - 1)
})

test('weapons stack over time at full HP and lock their warning paths', () => {
  const { boss, player } = fight()
  const shots = []
  function advance(seconds) {
    while (boss.elapsed < seconds * tickRate) {
      boss.update(player, (source, hostile, angle, kind) => {
        shots.push({ angle, kind, speed: source.shotSpeed })
      })
    }
  }
  advance(1.5)
  assert.equal(boss.lines, tickRate / 2)
  assert.equal(shots.length, 0)
  advance(6.5)
  assert.equal(boss.phase, 1)
  assert.deepEqual(shots.map(s => s.angle), Array(15).fill(0))
  advance(7)
  assert.equal(boss.phase, 2)
  assert.equal(boss.aim, tickRate / 2)
  const angle = boss.angle
  player.x = 40
  advance(7.5)
  assert.equal(shots.at(-1).angle, angle)
  advance(8)
  assert.equal(shots.length, 21)
  advance(14)
  assert.equal(boss.phase, 3)
  assert.equal(boss.burst, tickRate / 2)
  assert.ok(shots.every(s => s.kind !== 'burst'))
  shots.length = 0
  advance(14.5)
  assert.equal(shots.length, 24)
  shots.forEach(({ angle, kind }, i) => {
    assert.equal(kind, 'burst')
    assert.ok(Math.abs(angle - i * Math.PI / 12) < 1e-10)
  })
  advance(18.5)
  assert.equal(shots.filter(s => s.speed === blocker.lineSpeed).length, 10)
  assert.equal(shots.filter(s => s.speed === blocker.aimedSpeed).length, 2)
  assert.equal(shots.filter(s => s.kind === 'burst')[24].angle, Math.PI / 24)
})

test('the boss has no deadline and tech debt can still end the fight', () => {
  const run = fight('Я'.repeat(40))
  assert.equal(run.boss.label, 'Я'.repeat(24) + '…')
  run.player.x = 22
  run.player.shieldTicks = 60 * tickRate
  for (let i = 0; i < 46 * tickRate; i++) run.tick()
  assert.equal(run.done, false)
  run.debt = 100
  run.tick()
  assert.equal(run.outcome, 'lost')
  assert.ok(run.done)
})

test('lethal hit wins and awards points only once', () => {
  const run = fight()
  hit(run, blocker.hp)
  for (let i = 0; i <= finishTicks; i++) run.tick()
  assert.equal(run.outcome, 'finished')
  assert.equal(run.score, 1000)
  assert.ok(run.done)
})
