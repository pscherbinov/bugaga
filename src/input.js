import { width } from './config.js'

export function bindInput(surface) {
  const keys = new Set()
  const movement = ['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD']
  let pointer, targetX = null

  function reset() {
    keys.clear()
    pointer = undefined
    targetX = null
  }

  function aim(event) {
    const rect = surface.getBoundingClientRect()
    targetX = (event.clientX - rect.left) * width / rect.width
  }

  surface.onpointerdown = event => {
    if (event.target.closest('button') || !event.isPrimary || event.button !== 0) return
    pointer = event.pointerId
    surface.setPointerCapture(pointer)
    aim(event)
  }
  surface.onpointermove = event => {
    if (event.pointerId === pointer || (event.pointerType === 'mouse' && !event.target.closest('button'))) aim(event)
  }
  surface.onpointercancel = reset
  surface.onlostpointercapture = () => { pointer = undefined }
  window.addEventListener('keydown', event => {
    if (surface.hidden || !movement.includes(event.code)) return
    event.preventDefault()
    keys.add(event.code)
    targetX = null
  })
  window.addEventListener('keyup', event => keys.delete(event.code))
  window.addEventListener('blur', reset)
  document.addEventListener('visibilitychange', reset)
  return {
    reset,
    get targetX() { return targetX },
    get direction() {
      return Number(keys.has('ArrowRight') || keys.has('KeyD')) -
        Number(keys.has('ArrowLeft') || keys.has('KeyA'))
    }
  }
}