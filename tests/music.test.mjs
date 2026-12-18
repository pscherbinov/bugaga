import test from 'node:test'
import assert from 'node:assert/strict'
import { createAudio } from '../src/audio.js'
import { sampleRate } from '../src/music.js'

test('music loops only during gameplay and reuses the rendered track', () => {
  const sources = []
  let buffers = 0
  let context
  const original = globalThis.AudioContext
  globalThis.AudioContext = class {
    constructor() { context = this }
    state = 'running'
    currentTime = 0
    async suspend() { this.state = 'suspended' }
    async resume() { this.state = 'running' }
    createGain() {
      return { gain: { setTargetAtTime() {} }, connect() {} }
    }
    createBuffer(channels, size, rate) {
      buffers++
      assert.equal(channels, 1)
      assert.equal(rate, sampleRate)
      assert.equal(size, 48 * rate)
      return { copyToChannel(samples) {
        assert.ok(samples.every(v => Math.abs(v) < 1))
        assert.ok(samples.some(v => Math.abs(v) > 0.1))
      } }
    }
    createBufferSource() {
      return {
        connect(node) { return node },
        start() { sources.push(this) },
        stop() { this.stopped = true }
      }
    }
  }
  try {
    const audio = createAudio()
    audio.enable(false)
    audio.gameplay(true)
    assert.equal(sources.length, 0)
    audio.enable(true)
    assert.ok(sources[0].loop)
    audio.enable(false)
    audio.enable(true)
    assert.equal(sources.length, 1)
    audio.visibility(true)
    assert.equal(context.state, 'suspended')
    audio.visibility(false)
    assert.equal(context.state, 'running')
    audio.gameplay(false)
    assert.ok(sources[0].stopped)
    audio.gameplay(true)
    assert.equal(sources.length, 2)
    assert.equal(buffers, 1)
    audio.gameplay(true, true)
    audio.gameplay(true, true)
    assert.equal(sources.length, 3)
    assert.ok(sources[1].stopped)
    assert.ok(sources[2].loop)
    assert.notEqual(sources[2].buffer, sources[1].buffer)
    audio.gameplay(false)
    assert.ok(sources[2].stopped)
    audio.gameplay(true)
    assert.equal(sources[3].buffer, sources[0].buffer)
    assert.equal(buffers, 2)
  } finally {
    if (original) globalThis.AudioContext = original
    else delete globalThis.AudioContext
  }
})
