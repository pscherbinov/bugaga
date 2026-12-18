import { renderWiki } from './wiki.js'
import { translate } from './i18n.js'
import { bindSound } from './sound.js'
import { project, locale, bestScore } from './storage.js'
import { createClock, createRun, projectName } from './run.js'
import { createRenderer } from './render.js'
import { drawBeach } from './victory.js'
import { createHud } from './hud.js'
import { bindInput } from './input.js'

const select = selector => document.querySelector(selector)
const input = select('#project')
const fps = select('#fps')
const draw = createRenderer(select('canvas'))
const beach = select('#beach canvas')
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
const controls = bindInput(select('#playing'))
const updateHud = createHud(select('#playing'), translate)
let language = locale.read() === 'ru' ? 'ru' : 'en'
const t = key => translate(language, key)
const sound = bindSound(t)
let run
let advance
let previous, sampleStart, frames

function show(screen) {
  if (screen === 'wiki') select('#wikiBar').append(select('#tools'))
  if (screen === 'result') select('#resultLocale').append(select('#tools'))
  if (screen === 'menu') select('#menu').prepend(select('#tools'))
  for (const section of document.querySelectorAll('section')) {
    section.hidden = section.id !== screen
  }
  if (screen === 'result') select('#restart').focus({ preventScroll: true })
  if (screen === 'menu') select('nav [aria-pressed=true]').focus({ preventScroll: true })
}

function validate() {
  const valid = projectName(input.value) !== null
  input.setAttribute('aria-invalid', String(!valid))
  select('#hint').textContent = valid ? '' : t('error')
  return valid
}

function localize() {
  document.documentElement.lang = language
  for (const node of document.querySelectorAll('[data-copy]')) {
    node.textContent = t(node.dataset.copy)
  }
  for (const button of document.querySelectorAll('nav button')) {
    button.setAttribute('aria-pressed', String(button.lang === language))
  }
  if (!select('#wiki').hidden) renderWiki(select('#entries'), language)
  sound.refresh()
  input.placeholder = t('fallback')
  validate()
}

for (const button of document.querySelectorAll('nav button')) {
  button.onclick = () => {
    language = button.lang
    locale.write(language)
    localize()
  }
}
function updateRecord(score) {
  const best = bestScore(score)
  select('#best').textContent = best
  select('#record').hidden = !best
  select('#menuBest').textContent = best
}

updateRecord()
input.value = project.read()
input.oninput = validate
localize()

function start() {
  if (!validate()) return input.focus()
  const name = projectName(input.value)
  input.value = name
  project.write(name)
  input.blur()
  controls.reset()
  sound.start()
  run = createRun(name || t('fallback'), controls)
  advance = createClock(run.tick)
  updateHud(run, language)
  show('playing')
  resetTime()
}

select('form').onsubmit = event => {
  event.preventDefault()
  start()
}
select('#restart').onclick = start

function finish() {
  updateRecord(run.score)
  select('#result').dataset.outcome = run.outcome
  select('#reached').textContent = run.sprint + '/' + run.total
  select('#finalDebt').textContent = run.debt + '%'
  select('#total').textContent = run.score
  select('#result h2').dataset.copy = run.outcome
  localize()
  const minutes = Math.floor(run.seconds / 60)
  const seconds = Math.floor(run.seconds % 60)
  select('#duration').textContent = minutes + ':' + String(seconds).padStart(2, '0')
  run = advance = undefined
  show('result')
}
select('#back').onclick = () => show('menu')

select('#openWiki').onclick = () => {
  renderWiki(select('#entries'), language)
  show('wiki')
  select('#wiki').scrollTop = 0
  select('#closeWiki').focus()
}
function closeWiki() {
  show('menu')
  select('#openWiki').focus()
}
select('#closeWiki').onclick = closeWiki

window.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !select('#wiki').hidden) closeWiki()
  if (event.key === 'F3') {
    event.preventDefault()
    if (!event.repeat) fps.hidden = !fps.hidden
  }
})

function resetTime() {
  previous = sampleStart = undefined
  frames = 0
}

function frame(now) {
  requestAnimationFrame(frame)
  if (document.hidden) return
  previous ??= now
  sampleStart ??= now
  advance?.(now - previous)
  previous = now
  if (run) sound.update(run)
  if (run?.done) finish()
  if (run) updateHud(run, language)
  draw(run, language)
  if (!run && beach.clientWidth) drawBeach(beach, reducedMotion.matches ? 0 : now / 1000)
  if (now > sampleStart) frames++
  if (now - sampleStart >= 500) {
    fps.textContent = Math.round(frames * 1000 / (now - sampleStart)) + ' FPS'
    frames = 0
    sampleStart = now
  }
}

document.addEventListener('visibilitychange', resetTime)
resetTime()
requestAnimationFrame(frame)
