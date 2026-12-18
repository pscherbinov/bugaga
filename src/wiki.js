import { bugHalfWidth } from './bugs.js'
import { minor, major, race, leak, merge, heisen, blocker } from './config.js'
import { translate } from './i18n.js'
import { drawBug } from './bug-art.js'
import { drawBlocker } from './boss-art.js'

const dive = {
  en: 'Intercept it before it dives past you. Escapes add Tech Debt and the bug returns.',
  ru: 'Сбейте его до прорыва. Если пропустите, техдолг вырастет, а баг вернётся.'
}
const shooter = {
  en: 'It sways and fires straight down. Step aside when it shoots, then move back to attack.',
  ru: 'Качается из стороны в сторону и стреляет вниз. После выстрела уклонитесь и вернитесь на линию огня.'
}

function entry(type, name, en, ru, tip) {
  return { type, name, en, ru, tip }
}

export const enemies = [
  entry(minor, 'undefined',
    'In JavaScript, reading a missing property gives you undefined. Check the property name before you use its value.',
    'В JavaScript при чтении отсутствующего свойства вы получите undefined. Проверьте имя свойства, прежде чем использовать значение.', dive),
  entry(minor, 'Typo',
    'One mistyped letter can change a program. A request for user.nmae can leave a perfectly good name blank.',
    'Одна опечатка меняет поведение программы. Напишите user.nmae вместо user.name, и имя на экране может исчезнуть.', dive),
  entry(major, 'NullPointer',
    'A reference points to no object. Asking for the name of a user who has not signed in can trigger this error.',
    'Ссылка не указывает на объект. Например, программа пытается прочитать имя пользователя, который ещё не вошёл в систему.', shooter),
  entry(major, 'Off-by-one',
    'A loop runs once too often or stops one step early. In an array of ten items numbered from zero, the last index is 9.',
    'Цикл делает лишний шаг или заканчивается на шаг раньше. Если нумерация начинается с нуля, у десятого элемента индекс 9.', shooter),
  entry(heisen, heisen.label,
    'A bug that changes or disappears when you investigate it. Even adding a log message can change the timing enough to hide it.',
    'Баг меняется или исчезает при попытке его изучить. Даже запись в лог может изменить время выполнения и скрыть ошибку.',
    { en: 'Shots pass through it while it is invisible. Line up before it reappears.',
      ru: 'Пока баг невидим, пули проходят насквозь. Займите позицию до его появления.' }),
  entry(race, race.label,
    'The outcome depends on which operation happens first. Two buyers might both reserve the last seat if each sees it as free.',
    'Результат зависит от порядка операций. Два покупателя могут забронировать последнее место, если оба успеют увидеть его свободным.',
    { en: 'It keeps teleporting back to the middle. Hold the center and watch for two smaller bugs when it splits.',
      ru: 'После прыжка на край баг возвращается в центр. Держите центр и будьте готовы к появлению двух мелких багов.' }),
  entry(leak, leak.label,
    'A program keeps memory it no longer needs. A chat that keeps every closed conversation in memory can slow down over time.',
    'Программа удерживает память, которая ей уже не нужна. Например, чат хранит все закрытые диалоги в памяти и постепенно замедляется.',
    { en: 'Take it out early. As it grows, it fires faster bullets more often.',
      ru: 'Устраните его как можно раньше. Чем он больше, тем чаще стреляет и тем быстрее летят пули.' }),
  entry(merge, merge.label,
    'Git needs help combining incompatible edits, such as two different changes to the same line. Check both versions before choosing what to keep.',
    'Git не может сам совместить правки, например два разных изменения одной строки. Сравните обе версии перед слиянием.',
    { en: 'It splits into two shooters. Leave room to dodge both.',
      ru: 'Распадается на двух стрелков. Оставьте место для манёвра.' }),
  entry(merge, 'git push -f',
    'A forced push can replace shared branch history and bury a teammate’s commits. Check the remote branch before rewriting it.',
    'Принудительная отправка в Git может переписать историю общей ветки и убрать из неё чужие коммиты. Сначала проверьте удалённую ветку.',
    { en: 'Defeat it and two urgent fixes appear, hotfix and hotfix_2.',
      ru: 'После победы появятся два срочных исправления, hotfix и hotfix_2.' }),
  entry(major, 'hotfix',
    'An urgent patch for a live system. A broken checkout might need a hotfix before the next scheduled release.',
    'Срочное исправление в работающей системе. Если покупатели не могут оплатить заказ, ждать очередного релиза некогда.', shooter),
  entry(major, 'hotfix_2',
    'A fix for the fix. A test that reproduces the original failure helps catch it if it comes back.',
    'Исправление исправления. Тест, который воспроизводит исходную ошибку, поможет заметить её возвращение.', shooter),
  entry(minor, 'TODO',
    'A comment marking unfinished work. A useful TODO says what remains and links to a task so it can be tracked.',
    'Пометка о незавершённой работе. В полезном TODO есть конкретный следующий шаг и ссылка на задачу.', dive),
  entry(minor, 'FIXME',
    'A warning in the code about a known problem. For example, a date calculation might fail in leap years.',
    'Пометка об известной проблеме в коде. Например, расчёт даты может давать сбой в високосные годы.', dive),
  entry(minor, 'HACK',
    'A workaround for a tricky problem. Document why it exists and when it can be removed.',
    'Обходное решение сложной проблемы. Полезно записать, зачем оно понадобилось и когда его можно убрать.', dive),
  entry(blocker, 'Blocker',
    'A problem that stops a release or prevents the team from moving forward. A build that fails for everyone is a classic example.',
    'Проблема, которая мешает выпуску версии или останавливает работу команды. Например, проект перестал собираться у всех разработчиков.',
    { en: 'Watch the warning marks. Aimed shots and circular bursts join the first volleys as the fight goes on.',
      ru: 'Следите за метками перед выстрелом. Со временем к первым залпам добавятся прицельные выстрелы и круговые очереди.' })
]

function portrait({ type, name }) {
  const canvas = document.createElement('canvas')
  canvas.width = 288
  canvas.height = type === blocker ? 152 : 80
  canvas.setAttribute('aria-hidden', 'true')
  const ctx = canvas.getContext('2d')
  ctx.scale(2, 2)
  ctx.textAlign = 'center'
  ctx.font = 'bold 14px monospace'
  if (type === blocker) drawBlocker(ctx, { x: 72, y: 38 }, 3)
  else drawBug(ctx, {
    type, label: name, hp: type.hp, x: 72, y: 20,
    halfWidth: bugHalfWidth(type), halfHeight: 15
  })
  return canvas
}

export function renderWiki(root, language) {
  const t = key => translate(language, key)
  root.replaceChildren(...enemies.map(enemy => {
    const { type, name, tip } = enemy
    const card = document.createElement('article')
    const heading = document.createElement('h3')
    const stats = type.hp + ' HP · ' + type.points + ' ' + t('points')
    heading.setAttribute('aria-label', name + ', ' + stats)
    heading.append(portrait(enemy), stats)
    const description = document.createElement('p')
    description.textContent = (type === blocker ? name + ' · ' : '') + enemy[language]
    const advice = document.createElement('p')
    const label = document.createElement('b')
    label.textContent = t('inGame')
    advice.append(label, tip[language])
    card.append(heading, description, advice)
    return card
  }))
}
