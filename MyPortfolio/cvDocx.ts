/** Makes /cv.docx from the CV page's own words (src/utils/cv.ts), at every build and whenever it's opened in development, as
 *  cvPdf.ts does the PDF. The font goes inside it, as few people have it. */

import { strToU8, zipSync } from 'fflate'
import fs from 'node:fs'
import { createRequire } from 'node:module'
import type { Plugin } from 'vite'
import { cvWord, type Embedded } from './src/utils/cvWord'

const TYPE = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
const FONTS: (Embedded & { file: string })[] = [
  { as: 'Regular', key: '{5C1B2E90-7A34-4D0F-9B61-2F8E3A7D4C01}', file: '400Regular/FiraSans_400Regular.ttf' },
  { as: 'Bold', key: '{5C1B2E90-7A34-4D0F-9B61-2F8E3A7D4C02}', file: '700Bold/FiraSans_700Bold.ttf' },
  { as: 'Italic', key: '{5C1B2E90-7A34-4D0F-9B61-2F8E3A7D4C03}', file: '400Regular_Italic/FiraSans_400Regular_Italic.ttf' },
]
const require = createRequire(import.meta.url)

/** Word wants a font's first 32 bytes mixed with its key, read backwards. */
function scrambled({ key, file }: (typeof FONTS)[number]) {
  const font = new Uint8Array(fs.readFileSync(require.resolve(`@expo-google-fonts/fira-sans/${file}`)))
  const mix = Buffer.from(key.replace(/[{}-]/g, ''), 'hex').reverse()
  for (let i = 0; i < 32; i++) font[i] ^= mix[i % 16]
  return font
}

const docx = () =>
  zipSync(
    {
      ...Object.fromEntries(Object.entries(cvWord(FONTS)).map(([name, text]) => [name, strToU8(text)])),
      ...Object.fromEntries(FONTS.map((font) => [`word/fonts/${font.as}.odttf`, scrambled(font)])),
    },
    { level: 9, mtime: '2027-01-01' }, // the same words always make the same file
  )

export const cvDocx = (): Plugin => ({
  name: 'cv-docx',
  configureServer(server) {
    server.middlewares.use('/cv.docx', (_, res) => {
      res.setHeader('Content-Type', TYPE).end(docx())
    })
  },
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'cv.docx', source: docx() })
  },
})
