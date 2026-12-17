/** Makes /cv.pdf from the CV page's own words (src/utils/cv.ts), at every build and whenever it's opened in development. It is
 *  never kept in the repo, so it can't fall behind the page. Needs Tectonic, a small LaTeX: on the PATH, or named by TECTONIC. */

import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import type { Plugin } from 'vite'
import { cvLatex } from './src/utils/cvLatex'

/** Typeset the CV. */
function typeset() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cv-'))
  try {
    fs.writeFileSync(path.join(dir, 'cv.tex'), cvLatex())
    execFileSync(process.env.TECTONIC ?? 'tectonic', ['--untrusted', 'cv.tex'], { cwd: dir, stdio: 'pipe' })
    return fs.readFileSync(path.join(dir, 'cv.pdf'))
  } finally {
    fs.rmSync(dir, { recursive: true })
  }
}

export const cvPdf = (): Plugin => ({
  name: 'cv-pdf',
  configureServer(server) {
    server.middlewares.use('/cv.pdf', (_, res, next) => {
      try {
        res.setHeader('Content-Type', 'application/pdf').end(typeset())
      } catch (error) {
        next(error)
      }
    })
  },
  generateBundle() {
    try {
      this.emitFile({ type: 'asset', fileName: 'cv.pdf', source: typeset() })
    } catch (error) {
      if (process.env.CI) throw error // the live site must never go out without it
      this.warn(`No cv.pdf in this build: ${error}`)
    }
  },
})
