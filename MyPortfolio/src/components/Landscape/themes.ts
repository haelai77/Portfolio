/** The colour sets: for each, the page's own colours and the paints for the landscape, so the two always match. */

type Page = {
  /** The side panel. */
  rail: string
  paper: string
  text: string
  accent: string
  onAccent: string
  /** The CV's PDF button: red, or gold where the accent is already red. */
  pdf: string
}

/** Lists run from dark to light, or from the top of the sky down. */
type Paint = Record<'sky' | 'sun' | 'cloud' | 'leaf' | 'bark' | 'sail', string[]> &
  Record<
    'glow' | 'haze' | 'far' | 'near' | 'far2' | 'near2' | 'ink' | 'rim' | 'tint' | 'glint' | 'warm',
    string
  > & {
    /** The boat's dragon, flags' red and straw, where the usual ones would fight with the picture. */
    dragon?: string[]
    red?: string
    straw?: string
    /** How much of its own colour sunlit rock keeps, 0 to 1. */
    solid?: number
    /** The sun is a moon, with stars out, or has a pale ring round it. */
    moon?: boolean
    halo?: boolean
    /** A softer sun or moon, with a wider glow. The sun's foot fades into the mist, with thin clouds across it. */
    misty?: boolean
    /** Paper lanterns float on the water. */
    lanterns?: boolean
  }

export type Theme = { name: string; dark?: boolean; page: Page; paint: Paint }

export type ThemeName = 'jade' | 'ember' | 'night' | 'silk' | 'mist' | 'porcelain' | 'ink' | 'clear'

/** Day, dusk and night first, then the extras. */
export const THEMES: Record<ThemeName, Theme> = {
  jade: {
    name: 'Jade',
    page: { rail: '#1d473d', paper: '#f1e7cf', text: '#1c2d31', accent: '#b23a2a', onAccent: '#ffffff', pdf: '#8a5a00' },
    paint: {
      sail: ['#4a1d1a', '#8f3524', '#bd5233', '#e08a58'],
      bark: ['#1a1915', '#3d352b', '#615242', '#8d785a', '#bba27c'],
      leaf: ['#12301f', '#2f6238', '#8fae4e'],
      sky: ['#e3d3ac', '#ecdfbf', '#f3e9d0', '#f7eed8'],
      sun: ['#cf3f2c', '#de5535', '#ee7d47', '#f8ac66'],
      misty: true,
      glow: '#f8c890',
      cloud: ['#ede2c6', '#f6efdc', '#fbf6e8', '#fdf9ee'],
      haze: '#efe6cb',
      far: '#a9c7a6',
      near: '#1f5a4c',
      far2: '#a5bfc2',
      near2: '#234c60',
      ink: '#0d1c21',
      rim: '#e8a860',
      tint: '#b9c9b6',
      glint: '#fffdf0',
      warm: '#f08a55',
    },
  },
  ember: {
    name: 'Ember',
    dark: true,
    page: { rail: '#5b3442', paper: '#20212b', text: '#f6ebe4', accent: '#f2634b', onAccent: '#21130f', pdf: '#f0c96a' },
    paint: {
      sail: ['#2c1420', '#642638', '#9c4040', '#dc7a5c'],
      bark: ['#120c0f', '#352521', '#6a4a3d', '#b98a6a'],
      leaf: ['#0b1216', '#15281f', '#33492c', '#7c7c40', '#d3a45c'],
      sky: ['#3a3c4b', '#555363', '#9a7580', '#e79a84', '#fbb98a'],
      sun: ['#fff6dc', '#fff0cc', '#ffdcab'],
      glow: '#ffcf9a',
      cloud: ['#4a4856', '#8f5664', '#e5675a', '#ff8a68'],
      haze: '#f3a08a',
      far: '#c98388',
      near: '#434250',
      far2: '#b87c8a',
      near2: '#494453',
      ink: '#0d0e13',
      rim: '#ff5a41',
      tint: '#3a3946',
      glint: '#ffe9dc',
      warm: '#ffd9a8',
    },
  },
  night: {
    name: 'Night',
    dark: true,
    page: { rail: '#2a3658', paper: '#121624', text: '#d5dcf0', accent: '#f0c96a', onAccent: '#1b1a14', pdf: '#ff8a7a' },
    paint: {
      sail: ['#151527', '#2c2c4a', '#46456b', '#6f6c93'],
      bark: ['#04060b', '#182033', '#46547a'],
      leaf: ['#05070d', '#121d2d', '#3d5878'],
      sky: ['#0f1320', '#1a2136', '#2b3654', '#46557a'],
      sun: ['#fffbea', '#f1ecdc', '#cdcdd0', '#9aa2ba'],
      moon: true,
      misty: true,
      halo: true,
      lanterns: true,
      glow: '#7482a4',
      cloud: ['#1b2236', '#33405f', '#52628a', '#6b7ba2'],
      haze: '#4d5d83',
      far: '#4b5b82',
      near: '#222d4a',
      far2: '#3a5070',
      near2: '#1e3348',
      ink: '#05070d',
      rim: '#a9b6da',
      tint: '#141a2b',
      glint: '#b9c5e4',
      warm: '#f6e3ae',
    },
  },
  silk: {
    name: 'Silk',
    page: { rail: '#233850', paper: '#f1e0c3', text: '#232b36', accent: '#a5412a', onAccent: '#ffffff', pdf: '#8a5a00' },
    paint: {
      sail: ['#43201f', '#80372a', '#a9523a', '#cf8660'],
      bark: ['#14171b', '#2b2c2e', '#55504a', '#8a7c68'],
      leaf: ['#121b26', '#203040', '#39505c', '#6d8083'],
      sky: ['#e9d3ad', '#eedab8', '#f2e1c3', '#f5e6cc'],
      sun: ['#b94a30', '#c65a3a', '#df9468'],
      glow: '#f7e2bd',
      cloud: ['#b9b3a6', '#c3bbab', '#b0aca4', '#a3a39f'],
      haze: '#f3e3c8',
      far: '#93a4ad',
      near: '#4a5b6b',
      far2: '#93a4ad',
      near2: '#4a5b6b',
      ink: '#141c27',
      rim: '#f2d9a8',
      tint: '#5b7790',
      glint: '#f8ecd6',
      warm: '#f9e3bb',
    },
  },
  mist: {
    name: 'Mist',
    page: { rail: '#2c4648', paper: '#e9eeea', text: '#22343a', accent: '#a8322a', onAccent: '#ffffff', pdf: '#8a5a00' },
    paint: {
      sail: ['#35282a', '#664641', '#8c655a', '#b79482'],
      bark: ['#141a1c', '#555a56', '#a7a596'],
      leaf: ['#15262a', '#345248', '#7f9c84'],
      sky: ['#c6d3d0', '#d6e0db', '#e6ece7', '#f2f4ee'],
      sun: ['#fffef6', '#fdf6e0', '#f5e7c6'],
      halo: true,
      glow: '#fbf9ee',
      cloud: ['#d9e2dd', '#e9eeea', '#f7f8f3', '#fbfbf6'],
      haze: '#e8ede8',
      far: '#b3c5c1',
      near: '#34494f',
      far2: '#bccac0',
      near2: '#3a5149',
      ink: '#10191e',
      rim: '#f6ead0',
      tint: '#9fb3b1',
      glint: '#ffffff',
      warm: '#fffdf2',
    },
  },
  porcelain: {
    name: 'Porcelain',
    page: { rail: '#1f4b94', paper: '#f4f7fc', text: '#163469', accent: '#1f4b94', onAccent: '#ffffff', pdf: '#b3261e' },
    paint: {
      // Cobalt throughout, dragon included, as on blue-and-white porcelain. The only red is in the sun and the small flags: the
      // copper red that real pieces were painted with beside the blue.
      sail: ['#234a92', '#5b84c8', '#9dbbe6', '#e3edf9'],
      dragon: ['#12306e', '#2a58ab', '#6f9add'],
      red: '#b8505a',
      straw: '#dccfb2',
      bark: ['#0d2254', '#3a5fa0', '#9dbbe6'],
      leaf: ['#0d2254', '#234a92', '#6c97d8'],
      sky: ['#c9dbf3', '#dde9f8', '#eef4fc', '#fafcfe'],
      sun: ['#a83e48', '#bb545a', '#cf7f7e', '#e6b3ad'],
      misty: true,
      glow: '#fbe6e0',
      cloud: ['#e6effa', '#f4f8fd', '#ffffff', '#ffffff'],
      haze: '#eff5fc',
      far: '#b5cdee',
      near: '#2a56a3',
      far2: '#c0d3ef',
      near2: '#234a92',
      ink: '#0d2254',
      rim: '#ffffff',
      tint: '#8fb0de',
      glint: '#ffffff',
      warm: '#e8b4b0',
    },
  },
  // Ink on pale paper, with washes of muted teal and a little ochre at the foot of the hills.
  ink: {
    name: 'Ink',
    page: { rail: '#23292c', paper: '#e9edec', text: '#1b2023', accent: '#a8322a', onAccent: '#ffffff', pdf: '#8a5a00' },
    paint: {
      sail: ['#1f1d1c', '#4a3a33', '#7d6353', '#b3998a'],
      bark: ['#0c0e10', '#34383a', '#82857f'],
      leaf: ['#0b0e10', '#262f32', '#66757a'],
      sky: ['#dde4e4', '#e6ebeb', '#eef1f0', '#f3f5f3'],
      sun: ['#a8483c', '#b9604f', '#cf8d78'],
      glow: '#f6ece2',
      cloud: ['#e4e9e9', '#f0f3f2', '#fafbfa', '#ffffff'],
      haze: '#e9eeed',
      solid: 0.52,
      far: '#a9bdc3',
      near: '#2f6a70',
      far2: '#bdbcb0',
      near2: '#757a6a',
      ink: '#0a0d10',
      rim: '#ffffff',
      tint: '#b4c4ca',
      glint: '#ffffff',
      warm: '#e3c8bb',
    },
  },
  // A clear midday: deep blue overhead paling to the horizon, white clouds, grey limestone with cool blue shadows.
  clear: {
    name: 'Clear',
    page: { rail: '#24557f', paper: '#eef4f8', text: '#15283a', accent: '#b8432d', onAccent: '#ffffff', pdf: '#8a5a00' },
    paint: {
      sail: ['#4a1d1a', '#8f3524', '#bd5233', '#e08a58'],
      bark: ['#1a1a18', '#5c5448', '#b3a58c'],
      leaf: ['#102a1f', '#2a6338', '#86b356'],
      sky: ['#3e7db4', '#5e98c8', '#93bcdc', '#cfe3ef'],
      sun: ['#fffef4', '#fffbe6', '#fdf1c8'],
      glow: '#f4f9fc',
      cloud: ['#b9cfe0', '#dde9f2', '#f6fafc', '#ffffff'],
      haze: '#d3e5f0',
      solid: 0.55,
      far: '#8fb0cc',
      near: '#3f5868',
      far2: '#a9bccb',
      near2: '#6b6a62',
      ink: '#0d1a24',
      rim: '#fff4dc',
      tint: '#9dbfd8',
      glint: '#ffffff',
      warm: '#f3d9a8',
    },
  },
}

/** The colours for the time of day: jade from 6 in the morning, ember from 7 in the evening, night from 10. */
export function themeForNow(): ThemeName {
  const hour = new Date().getHours()
  if (hour >= 6 && hour < 19) return 'jade'
  return hour >= 19 && hour < 22 ? 'ember' : 'night'
}
