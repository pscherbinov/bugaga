import { renderBossTrack } from './boss-music.js'
import { renderTrack, sampleRate } from './music.js'

// Frequencies in Hz, duration in seconds.
const tones = {
  shot: [630, 290, 0.045, 0.028],
  damage: [480, 58, 0.32, 0.15],
  hit: [180, 65, 0.075, 0.06],
  boom: [240, 32, 1.5, 0.22],
  pickup: [480, 1250, 0.16, 0.07],
  warning: [260, 530, 0.27, 0.085],
  lost: [320, 55, 0.55, 0.09],
  finished: [392, 1568, 0.6, 0.075]
}

export function createAudio() {
  let context, master, music, musicGain
  const tracks = new Map()
  let selected = null

  function startMusic() {
    if (music || !master?.gain.value) return
    let track = tracks.get(selected)
    if (!track) {
      const samples = selected()
      track = context.createBuffer(1, samples.length, sampleRate)
      track.copyToChannel(samples, 0)
      tracks.set(selected, track)
    }
    music = context.createBufferSource()
    music.buffer = track
    music.loop = true
    musicGain = context.createGain()
    musicGain.gain.value = 0.42
    music.connect(musicGain).connect(master)
    music.start()
  }

  function gameplay(active, boss = false) {
    const next = active ? (boss ? renderBossTrack : renderTrack) : null
    if (selected === next) return
    selected = next
    if (music) {
      const end = context.currentTime + 0.18
      musicGain.gain.setTargetAtTime(0, context.currentTime, 0.035)
      music.stop(end)
      music = null
    }
    if (selected) startMusic()
  }

  function visibility(hidden) {
    if (!context) return
    if (hidden) context.suspend().catch(() => {})
    else if (master.gain.value) context.resume().catch(() => {})
  }

  function enable(enabled) {
    if (!enabled) {
      if (master) master.gain.value = 0
      return
    }
    try {
      if (!context) {
        context = new AudioContext()
        master = context.createGain()
        master.connect(context.destination)
      }
      master.gain.value = 1
      if (selected) startMusic()
      if (context.state !== 'running') context.resume().catch(() => {})
    } catch { /* Continue silently if Web Audio is unavailable. */ }
  }

  function play(name) {
    if (!master?.gain.value || context.state !== 'running') return
    const [from, to, length, volume] = tones[name]
    const voice = context.createOscillator()
    const envelope = context.createGain()
    const now = context.currentTime
    voice.type = name === 'damage' ? 'square' : 'triangle'
    voice.frequency.setValueAtTime(from, now)
    voice.frequency.exponentialRampToValueAtTime(to, now + length)
    envelope.gain.setValueAtTime(0, now)
    envelope.gain.linearRampToValueAtTime(volume, now + 0.005)
    envelope.gain.exponentialRampToValueAtTime(0.0001, now + length)
    voice.connect(envelope).connect(master)
    voice.start(now)
    voice.stop(now + length)
  }
  return { enable, play, gameplay, visibility }
}
