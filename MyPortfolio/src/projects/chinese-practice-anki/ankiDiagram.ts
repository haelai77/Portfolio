/** The Anki add-on's diagram, and the tables on its page. */

import type { Plan } from '@utils/diagram'

/** One exercise, as numbered steps. Each column is who does them. */
export const PLAN: Plan = {
  size: [940, 350],
  zones: [
    { name: 'You', at: [0, 0, 290, 350] },
    { name: 'Add-on', at: [325, 0, 290, 350] },
    { name: 'Gemini', at: [650, 0, 290, 350] },
  ],
  parts: {
    review: { step: 1, name: 'You review a card', note: 'for example 请, to invite', icon: 'person', at: [14, 50, 262] },
    ask: { step: 2, name: 'Add-on asks for an exercise', note: 'using words you have studied', icon: 'chip', at: [339, 50, 262] },
    write: { step: 3, name: 'Gemini writes the English', note: 'and a Chinese model answer', icon: 'spark', at: [664, 50, 262] },
    check: { step: 4, name: 'Add-on checks the Chinese', note: 'for words you haven’t studied', icon: 'chip', at: [339, 150, 262] },
    translate: { step: 5, name: 'You translate the English', note: 'and type it in Chinese', icon: 'person', at: [14, 150, 262] },
    mark: { step: 6, name: 'Gemini marks your Chinese', note: 'and explains each mistake', icon: 'spark', at: [664, 270, 262] },
    verify: { step: 7, name: 'Add-on checks the marking', note: 'and adds dictionary pinyin', icon: 'chip', at: [339, 270, 262] },
    read: { step: 8, name: 'You read the corrections', note: 'and can save new words', icon: 'person', at: [14, 270, 262] },
  },
  links: {
    reviewed: { along: [[276, 80], [339, 80]] },
    asked: { along: [[601, 80], [664, 80]] },
    written: { along: [[795, 110], [795, 180], [601, 180]] },
    shown: { along: [[339, 180], [276, 180]] },
    answered: { along: [[145, 210], [145, 240], [795, 240], [795, 270]] },
    marked: { along: [[664, 300], [601, 300]] },
    corrected: { along: [[339, 300], [276, 300]] },
  },
  labels: [],
}

/** Each level an exercise can be written at, and what the prompt asks for. */
export const LEVELS = [
  ['Words I know', 'Only studied words, numbers and basic particles'],
  ['A few new words', 'One or two useful words you haven’t studied'],
  ['Next level', 'Vocabulary and grammar one HSK level up'],
  ['Beyond HSK', 'Idiomatic Chinese, with no level limit'],
]

/** What the add-on makes of 落 in three phrases, and which step settled it. */
export const READINGS = [
  { phrase: '落后', means: 'to fall behind', reading: 'luò', by: 'The whole word is in the dictionaries' },
  { phrase: '把伞落在车上', means: 'to leave an umbrella in the car', reading: 'là', by: 'A rule for leaving a belonging in a place' },
  { phrase: '叶子落在地上', means: 'the leaves fall to the ground', reading: 'luò', by: 'No rule fits, so it is a guess until Gemini agrees' },
]

/** What goes wrong with a request, and what the client does. */
export const PROBLEMS = [
  ['Daily limit reached', 'Tries the next model, and skips the failed one until the limit resets'],
  ['Limit per minute reached', 'Tries the next model, and skips the failed one for 1 minute'],
  ['Google is overloaded', 'Tries the next model, and skips the failed one for 2 minutes'],
  ['No answer in 25 seconds', 'Tries the next model, and skips the failed one for 10 minutes'],
  ['Incomplete or invalid JSON', 'Tries the next model'],
  ['Key rejected, or no connection', 'Stops and shows why, as no other model would work'],
]
