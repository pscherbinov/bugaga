// Original 32-bar chiptune in E minor. One step is a sixteenth note.
export const sampleRate = 24000
const roots = [
  40, 40, 36, 38, 40, 43, 38, 35,
  40, 40, 36, 38, 40, 43, 38, 35,
  36, 38, 40, 43, 36, 38, 35, 35,
  40, 36, 43, 38, 40, 36, 38, 35
]

// [start, MIDI pitch, length] with space for the rhythm guitar between phrases.
const riffs = [
  [[0,76,3],[3,79,1],[4,83,3],[8,81,2],[10,79,1],[12,76,3]],
  [[2,71,2],[4,74,2],[7,76,4],[12,74,1],[14,71,2]],
  [[0,72,3],[4,76,2],[6,79,4],[11,76,1],[12,74,2],[14,72,2]],
  [[0,74,3],[3,78,2],[6,81,3],[10,78,2],[12,76,2],[14,74,1]],
  [[0,76,6],[6,83,2],[8,86,3],[12,83,2],[14,79,2]],
  [[0,79,3],[3,83,2],[6,86,4],[12,83,2],[14,81,2]],
  [[0,81,4],[5,78,2],[8,74,3],[12,78,2],[14,81,2]],
  [[0,83,5],[6,78,2],[8,75,3],[12,71,2],[14,75,2]]
]
const chorus = [2,3,4,5,2,6,7,7,0,2,5,3,4,2,6,7]
const chugs = [[0,3],[3,1],[4,1],[6,2],[8,1],[9,1],[11,1],[12,3]]
const chords = [[0,5],[6,3],[10,2],[12,4]]

function instrument(kind, pitch, length, step) {
  const pcm = new Float32Array(length * step)
  const hz = 440 * 2 ** ((pitch - 69) / 12)
  let seed = 7
  let last = 0
  for (let i = 0; i < pcm.length; i++) {
    const t = i / sampleRate
    const phase = hz * t
    const envelope = Math.min(1, i / 55, (pcm.length - i) / 180)
    let value
    if (kind === 'kick') {
      value = Math.sin(2 * Math.PI * (53 * t + 3 * (1 - Math.exp(-65 * t)))) * Math.exp(-21 * t)
    } else if (kind === 'snare' || kind === 'hat') {
      seed = Math.imul(seed, 1664525) + 1013904223 | 0
      const noise = seed / 2147483648
      value = kind === 'hat' ? (noise - last) * Math.exp(-75 * t)
        : (noise + 0.45 * Math.sin(1131 * t)) * Math.exp(-20 * t)
      last = noise
    } else if (kind === 'bass') {
      value = 4 * Math.abs(phase % 1 - 0.5) - 1
    } else if (kind === 'guitar') {
      // Root, fifth and octave through a soft clipper.
      const power = phase % 1 + (phase * 1.5) % 1 + (phase * 2) % 1 - 1.5
      value = Math.tanh(power * 2.8) * Math.exp(-4 * t)
    } else {
      const vibrato = 0.1 * Math.sin(38 * t) * Math.min(1, t * 5)
      value = ((phase + vibrato) % 1 < 0.25 ? 1 : -0.33) * Math.exp(-1.7 * t)
    }
    pcm[i] = value * envelope
  }
  return pcm
}

// Render once. Browser audio looping keeps the beat independent of animation frames.
export function renderScore(bpm, bars, arrange) {
  const step = Math.round(sampleRate * 60 / bpm / 4)
  const track = new Float32Array(16 * step * bars)
  const samples = new Map()
  function note(kind, start, pitch, length, volume) {
    const key = [kind, pitch, length].join('/')
    if (!samples.has(key)) samples.set(key, instrument(kind, pitch, length, step))
    const pcm = samples.get(key)
    const offset = start * step
    for (let i = 0; i < pcm.length; i++) track[offset + i] += pcm[i] * volume
  }

  arrange(note)
  return track
}

export function renderTrack() {
  return renderScore(160, roots.length, arrangeSprint)
}

function arrangeSprint(note) {
  roots.forEach((root, index) => {
    const start = index * 16
    const fill = index % 8 === 7
    const hook = index >= 16
    const riff = hook ? chorus[index - 16] : index % 8
    for (let i = 0; i < 16; i += 2) {
      note('bass', start + i, root - (i === 14 ? 5 : 12), 2, 0.105)
      note('hat', start + i, 0, 1, i % 4 ? 0.044 : 0.026)
    }
    for (const i of hook ? [0,2,6,8,10] : [0,3,8,9,11]) note('kick', start + i, 0, 2, 0.21)
    for (const i of fill ? [4,10,12,13,14,15] : [4,12]) {
      note('snare', start + i, 0, fill ? 1 : 2, 0.135)
    }
    for (const [i, length] of hook ? chords : chugs) {
      note('guitar', start + i, root + 12, length, 0.085)
    }
    if (index >= 8 || index % 2 === 1) {
      for (const [i, pitch, length] of riffs[riff]) {
        note('lead', start + i, pitch, length, 0.085)
        if (hook) note('lead', start + i, pitch - 12, length, 0.045)
      }
    }
  })
}
