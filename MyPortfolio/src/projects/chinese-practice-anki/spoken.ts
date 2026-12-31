/** Two sentences read by the add-on's own voices, for the players on its page. Made by the add-on: the readings and the times are its own. */

import cantonese from './voices/cantonese.wav'
import mandarin from './voices/mandarin.wav'

/** A character, its reading, the word it belongs to and when it is said, in seconds. A comma or full stop has only itself. */
export type Said = [character: string, reading?: string, word?: number, from?: number]

export const VOICES: { name: string; model: string; lang: string; sound: string; text: Said[] }[] = [
  {
    name: 'Mandarin',
    model: 'MeloTTS',
    lang: 'zh-Hans',
    sound: mandarin,
    text: [
      ['今', 'jīn', 0, 0.08], ['天', 'tiān', 0, 0.34], ['我', 'wǒ', 1, 0.51], ['想', 'xiǎng', 2, 0.66], ['邀', 'yāo', 3, 0.84],
      ['请', 'qǐng', 3, 1.01], ['你', 'nǐ', 4, 1.23], ['在', 'zài', 5, 1.38], ['我', 'wǒ', 6, 1.56], ['家', 'jiā', 7, 1.70],
      ['吃', 'chī', 8, 1.90], ['晚', 'wǎn', 9, 2.06], ['饭', 'fàn', 9, 2.24], ['。'], ['请', 'qǐng', 10, 2.73],
      ['六', 'liù', 11, 3.04], ['点', 'diǎn', 12, 3.22], ['来', 'lái', 13, 3.46], ['。'], ['我', 'wǒ', 14, 3.94],
      ['们', 'men', 14, 4.09], ['一', 'yī', 15, 4.21], ['起', 'qǐ', 15, 4.35], ['吃', 'chī', 16, 4.57], ['好', 'hǎo', 17, 4.76],
      ['吃', 'chī', 17, 4.97], ['的', 'de', 18, 5.12], ['中', 'zhōng', 19, 5.25], ['国', 'guó', 19, 5.46], ['菜', 'cài', 20, 5.62],
      ['。'],
    ],
  },
  {
    name: 'Cantonese',
    model: 'Bert-VITS2 Cantonese',
    lang: 'zh-Hant',
    sound: cantonese,
    text: [
      ['今', 'gam1', 0, 0.07], ['日', 'jat6', 0, 0.27], ['我', 'ngo5', 1, 0.42], ['想', 'soeng2', 2, 0.60], ['請', 'ceng2', 3, 0.80],
      ['你', 'nei5', 4, 1.02], ['嚟', 'lai4', 5, 1.17], ['我', 'ngo5', 6, 1.37], ['屋', 'uk1', 7, 1.57], ['企', 'kei2', 7, 1.72],
      ['食', 'sik6', 8, 1.94], ['晚', 'maan5', 8, 2.10], ['飯', 'faan6', 8, 2.32], ['。'], ['請', 'cing2', 9, 3.19],
      ['六', 'luk6', 10, 3.43], ['點', 'dim2', 11, 3.58], ['嚟', 'lai4', 12, 3.79], ['。'], ['我', 'ngo5', 13, 4.56],
      ['哋', 'dei6', 13, 4.72], ['一', 'jat1', 14, 4.87], ['齊', 'cai4', 14, 5.00], ['食', 'sik6', 15, 5.23], ['好', 'hou2', 16, 5.39],
      ['味', 'mei6', 16, 5.66], ['嘅', 'ge3', 17, 5.80], ['中', 'zung1', 18, 5.94], ['國', 'gwok3', 18, 6.18], ['菜', 'coi3', 18, 6.33],
      ['。'],
    ],
  },
]
