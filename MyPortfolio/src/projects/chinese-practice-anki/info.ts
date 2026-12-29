import type { Info } from '@utils/pages'

export default {
  path: '/projects/chinese-practice-anki',
  name: 'Gemini-Assisted Chinese Practice for Anki',
  short: 'Anki Add-on',
  summary:
    'Add-on for the flashcard app Anki that turns the words you have studied into translation exercises, written and marked by Gemini.',
  madeWith: 'Python, JavaScript, Gemini API',
  repo: 'https://github.com/haelai77/Anki-Gemini-Addon',
  order: 100,
  view: () => import('./AnkiPractice'),
} satisfies Info
