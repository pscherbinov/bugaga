const messages = {
  en: {
    wiki: 'Bug Wiki', inGame: 'In game', points: 'pts',
    escape: 'Escape',
    deployJoke: 'Friday 17:59 · “Just one tiny fix”',
    best: 'Best score', time: 'Time', restart: 'Play again', mute: 'Mute sound', unmute: 'Enable sound',
    coffee: 'Coffee', tests: 'Unit Tests', frog: 'Wednesday Frog', refactor: 'Refactor',
    friday: 'Friday Deploy', refill: 'Tokens', low: 'Low tokens',
    tag: 'Move to aim. Fire automatically.',
    label: 'Your hardest project at work',
    fallback: 'Legacy Monolith',
    error: 'Enter 2–40 characters or leave it blank.',
    start: 'Start game', sprint: 'Sprint', boss: 'BLOCKER',
    score: 'Score', debt: 'Tech Debt', lost: 'Game over', finished: 'Blocker fixed!', back: 'Main menu', seconds: 's'
  },
  ru: {
    wiki: 'Вики багов', inGame: 'В игре', points: 'очк.',
    escape: 'Прорыв',
    deployJoke: 'Пятница 17:59 · «Там одна правка»',
    best: 'Рекорд', time: 'Время', restart: 'Ещё раз', mute: 'Выключить звук', unmute: 'Включить звук',
    coffee: 'Кофе', tests: 'Тесты', frog: 'Средовая Жаба', refactor: 'Рефакторинг',
    friday: 'Релиз в пятницу', refill: 'Токены', low: 'Мало токенов',
    tag: 'Двигайся и целься. Огонь автоматический.',
    label: 'Самый сложный проект на работе',
    fallback: 'Старый монолит',
    error: 'Введи от 2 до 40 символов или оставь поле пустым.',
    start: 'Начать игру', sprint: 'Спринт', boss: 'БЛОКЕР',
    score: 'Очки', debt: 'Техдолг', lost: 'Игра окончена', finished: 'Блокер устранён!', back: 'В меню', seconds: 'с'
  }
}

export function translate(language, key) {
  return messages[language]?.[key] ?? messages.en[key]
}