/** The three characters on the seal, stroke by stroke in seal script, and what each part of them means. */

export type Part = { name: string; strokes: string }
export type Character = { now: string; sound: string; meaning: string; parts: Part[] }

/** In reading order: down the right side, then down the left. Strokes are drawn in a box 100 wide and 100 tall. */
export const CHARACTERS: Character[] = [
  {
    now: '黎',
    sound: 'Lai in Cantonese, Lí in Mandarin',
    meaning: 'My surname. As a word it means “many” or “dark”, and it’s in the word for daybreak.',
    parts: [
      { name: 'Grain, drooping at the top', strokes: 'M12 3H28V48M8 8V20H48V8M2 43 28 31 54 43M1 62 28 48 55 62' },
      { name: 'Water. With the grain, it makes millet', strokes: 'M28 62V100M11 68V79M11 87V100M45 68V79M45 87V100' },
      { name: 'An old form of 利, for the sound', strokes: 'M86 1 65 19V33H98V100M65 33V64M81.5 33V100' },
    ],
  },
  {
    now: '佩',
    sound: 'Pui in Cantonese, Pèi in Mandarin',
    meaning: 'An ornament hung from a belt. Now it means to wear, or to admire.',
    parts: [
      { name: 'A person', strokes: 'M0 3H24V100M7 3V100' },
      { name: '凡, “every”', strokes: 'M42 52V3H94V26L80 37 99 53M57 19H79' },
      { name: 'A piece of cloth', strokes: 'M69 55V100M43 100V70H95V100' },
    ],
  },
  {
    now: '德',
    sound: 'Dak in Cantonese, Dé in Mandarin',
    meaning: 'Virtue, or good character.',
    parts: [
      { name: 'Walking', strokes: 'M12 0V22M1 38H15V100' },
      { name: 'Straight, with an eye on its side', strokes: 'M67 0V24M35 9H99M38 24H96V42H38ZM57 24V42M77 24V42M35 56H99' },
      { name: 'A heart', strokes: 'M37 67V83H56M56 67V99H98M77 67V83H97V67' },
    ],
  },
]
