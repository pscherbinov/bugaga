import test from 'node:test'
import assert from 'node:assert/strict'
import { createWeapons } from '../src/weapons.js'
import { createRun } from '../src/run.js'
import { collect, rollDrop } from '../src/bonuses.js'
import { resolveCombat } from '../src/combat.js'
import { createPlayer, movePlayer } from '../src/player.js'
import { effects, tickRate, drops, minor } from '../src/config.js'

const player = createPlayer()
const targets = [{ active: true, x: player.x, y: 200 }]
function fireTicks(gun, ticks, bugs = targets) {
  for (let i = 0; i < ticks; i++) gun.update(player, bugs)
}

for (const [model, cost, rate, count] of [['DeepSeek',1,8,1], ['GPT',3,4,3], ['Claude',6,2,1]]) {
  test(model + ' saves tokens between waves and resumes without catch-up shots', () => {
    const gun = createWeapons()
    gun.equip(model)
    fireTicks(gun, 15 * tickRate, [])
    assert.equal(gun.tokens, 100)
    assert.equal(gun.volleys, 0)
    fireTicks(gun, 1)
    assert.equal(gun.tokens, 100 - cost)
    fireTicks(gun, 15 * tickRate, [
      { active: false, y: 100 },
      { active: true, hidden: true, y: 200 },
      { active: true, y: player.y + 50 }
    ])
    assert.equal(gun.tokens, 100 - cost)
    assert.ok(gun.shots.every(s => !s.active))
    fireTicks(gun, 1)
    assert.equal(gun.volleys, 2)
    fireTicks(gun, 1)
    assert.equal(gun.tokens, 100 - 2 * cost)
  })

  test(model + ' charges per volley, drains and resumes commit', () => {
    const gun = createWeapons(() => 1)
    gun.equip(model)
    fireTicks(gun, 1)
    assert.equal(gun.shots.filter(s => s.active).length, count)
    assert.equal(gun.tokens, 100 - cost)
    fireTicks(gun, tickRate - 1)
    assert.equal(gun.tokens, 100 - cost * rate)
    fireTicks(gun, tickRate * 14)
    assert.equal(gun.model, null)
    assert.equal(gun.tokens, 0)
    assert.ok(gun.shots.some(s => s.active && !s.weapon))
  })
}

test('every AI pickup resets charge and token refills require a live model', () => {
  const gun = createWeapons()
  gun.refill()
  assert.equal(gun.tokens, 0)
  gun.equip('Claude')
  fireTicks(gun, 1)
  gun.equip('GPT')
  assert.equal(gun.tokens, 100)
  fireTicks(gun, 1)
  assert.equal(gun.tokens, 97)
  gun.equip('GPT')
  assert.equal(gun.tokens, 100)
  fireTicks(gun, 1)
  gun.refill()
  assert.equal(gun.tokens, 100)
})

test('hallucination starts at 19, with a strict 30% threshold', () => {
  for (const chance of [0.299, 0.3]) {
    const gun = createWeapons(() => chance)
    gun.equip('DeepSeek')
    fireTicks(gun, 600)
    assert.equal(gun.tokens, 20)
    fireTicks(gun, 1)
    assert.equal(gun.tokens, 19)
    assert.ok(gun.shots.every(s => !s.active || s.vx === 0))
    fireTicks(gun, 8)
    assert.equal(gun.shots.some(s => s.active && s.vx !== 0), chance < 0.3)
  }
})

test('Claude pierces two aligned targets once and GPT cannot triple-hit', () => {
  for (const model of ['Claude','GPT']) {
    const run = createRun('Demo')
    for (const bug of run.bugs) bug.active = false
    const [first, second] = run.bugs
    Object.assign(first, { active:true, x:195, y:695, hp:10 })
    Object.assign(second, { active:true, x:195, y:510, hp:10 })
    run.weapons.equip(model)
    run.weapons.update(run.player, run.bugs)
    resolveCombat(run, () => {})
    resolveCombat(run, () => {})
    assert.equal(first.hp, model === 'GPT' ? 9 : 5)
    assert.equal(second.hp, model === 'GPT' ? 10 : 5)
  }
})

test('drop probability boundaries, all weights and temporary refill boost', () => {
  const gun = createWeapons()
  const pick = (chance, weight, critical = false) => {
    const rolls = [chance, weight]
    return rollDrop(() => rolls.shift(), critical, gun)
  }
  assert.equal(pick(.06, 0), null)
  assert.equal(pick(.059, 0), 'DeepSeek')
  assert.equal(pick(.25, 0, true), null)
  assert.equal(pick(.249, 0, true), 'DeepSeek')
  assert.notEqual(pick(0, .999), 'refill')
  gun.equip('DeepSeek')
  const seen = new Set()
  for (let n = 0; n < 1000; n++) seen.add(pick(0, n/1000))
  assert.deepEqual(seen, new Set(Object.keys(drops.weights)))
  assert.equal(pick(0, .8), 'refill')
  fireTicks(gun, tickRate * 5)
  assert.notEqual(pick(0, .8), 'refill')
})

test('coffee refresh, repair cap, shield consumption and expiry', () => {
  const run = createRun('Demo', undefined, () => 0.5)
  run.debt = 8
  collect('refactor', run)
  assert.equal(run.debt, 0)
  collect('coffee', run)
  collect('coffee', run)
  const x = run.player.x
  movePlayer(run.player, { direction: 1 })
  assert.ok(Math.abs(run.player.x - x - 9.1) < 0.001)
  collect('tests', run)
  collect('tests', run)
  Object.assign(run.shots[0], { active:true, hostile:true, ...run.player })
  resolveCombat(run, () => {})
  assert.equal(run.player.tests, 0)
  assert.equal(run.debt, 0)
  run.player.tests = 1
  run.player.coffee = 1
  run.tick()
  assert.equal(run.player.tests + run.player.coffee, 0)
})

test('catching Friday Deploy spawns six Minors, and Wednesday Frog fires then expires', () => {
  const run = createRun('Demo', undefined, () => 0.5)
  const active = () => run.bugs.filter(b => b.active).length
  const before = active()
  Object.assign(run.pickups[0], { kind:'friday', active:true, x:195, y:730 })
  Object.assign(run.pickups[1], { kind:'frog', active:true, x:195, y:730 })
  run.tick()
  assert.equal(active(), before + 6)
  assert.equal(run.drone.life, effects.frog)
  assert.ok(run.shots.some(s => s.active && s.x === run.drone.x))
  run.drone.life = 1
  run.tick()
  assert.equal(run.drone.life, 0)
})

test('a final kill leaves its pickup catchable before the next Sprint', () => {
  const group = { type: minor, count: 1, shape: 'line', entry: 'top', top: 200, at: 0 }
  const input = { targetX: 70 }
  const run = createRun('Demo', input, () => 0, [[group], [group]])
  for (let i = 0; i < 120 && !run.pickups[0].active; i++) run.tick()
  assert.equal(run.score, 10)
  assert.equal(run.sprint, 1)
  assert.ok(run.pickups[0].active)
  assert.ok(run.shots.every(s => !s.active))
  for (let i = 0; i < 300 && run.sprint === 1; i++) run.tick()
  assert.ok(run.announcing)
  assert.equal(run.sprint, 2)
  assert.equal(run.weapons.model, 'DeepSeek')
})

test('expired models cannot reclaim an in-flight refill', () => {
  const run = createRun('Demo', undefined, () => 0.5)
  run.weapons.equip('Claude')
  Object.assign(run.pickups[0], { active:true, kind:'refill', x:195, y:730 })
  fireTicks(run.weapons, 500)
  run.tick()
  assert.equal(run.weapons.model, null)
  assert.equal(run.weapons.tokens, 0)
  assert.equal(run.pickups[0].active, false)
})