/** The logos in assets/techIcons, by file name. */

const files = import.meta.glob<string>('/src/assets/techIcons/*.svg', { eager: true, import: 'default' })

/** Where a logo is, or nothing if there isn't one by that name. */
export const logo = (file: string): string => files[`/src/assets/techIcons/${file}.svg`] ?? ''
