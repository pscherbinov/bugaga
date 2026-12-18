import { tokens, tickRate } from './config.js'
import { icons } from './icons.js'

export function createHud(root, translate) {
  const score = root.querySelector('#score')
  const debt = root.querySelector('#debt')
  const meter = root.querySelector('#meter')
  const sprint = root.querySelector('#sprint')
  const banner = root.querySelector('#banner')
  const weapon = root.querySelector('#weapon')
  const icon = root.querySelector('#icon')
  const charge = root.querySelector('#charge')
  const count = root.querySelector('#count')
  const bar = root.querySelector('#tokens')
  const timers = ['coffee', 'tests', 'frog'].map(key => ({
    key, label: root.querySelector('#' + key), seconds: -1
  }))
  let lastModel, lastTokens
  let lastBoss = null
  let lastScore, lastDebt, lastSprint, lastLanguage

  return (run, language) => {
    const gun = run.weapons
    if (gun.model !== lastModel) {
      lastModel = gun.model
      weapon.textContent = gun.model ?? 'commit'
      icon.replaceChildren()
      if (gun.model) icon.append(icons[gun.model])
      charge.hidden = !gun.model
    }
    if (lastTokens !== gun.tokens || lastLanguage !== language) {
      lastTokens = gun.tokens
      const low = gun.tokens < tokens.low
      bar.value = gun.tokens
      bar.setAttribute('aria-label', translate(language, low ? 'low' : 'refill'))
      charge.classList.toggle('low', low)
      count.textContent = (low ? '! ' : '') + gun.tokens + '/' + tokens.max
    }
    for (const timer of timers) {
      const life = timer.key === 'frog' ? run.drone.life : run.player[timer.key]
      const seconds = Math.ceil(life / tickRate)
      if (seconds === timer.seconds && lastLanguage === language) continue
      timer.seconds = seconds
      timer.label.textContent = seconds ? translate(language, timer.key) + ' ' + seconds + translate(language, 'seconds') : ''
    }
    if (lastScore !== run.score) {
      lastScore = run.score
      score.textContent = run.score
    }
    debt.parentElement.classList.toggle('damaged', run.damageTicks > 0 || run.escapeTicks > 0)
    if (lastDebt !== run.debt) {
      lastDebt = run.debt
      debt.textContent = run.debt + '%'
      meter.value = run.debt
      meter.classList.toggle('danger', run.debt >= 75)
    }
    if (lastBoss !== run.boss || lastSprint !== run.sprint || lastLanguage !== language) {
      lastBoss = run.boss
      lastLanguage = language
      lastSprint = run.sprint
      const title = translate(language, 'sprint') + ' ' + run.sprint
      sprint.textContent = run.boss ? translate(language, 'boss') : title + '/' + run.total
      banner.textContent = title
      if (run.sprint === 5 && !run.boss) {
        const joke = document.createElement('small')
        joke.textContent = translate(language, 'deployJoke')
        banner.append(joke)
      }
    }
    if (banner.hidden === run.announcing) banner.hidden = !run.announcing
  }
}