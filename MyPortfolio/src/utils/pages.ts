/** Every page of the site. Each has a folder in src/pages or src/projects and describes itself there, in info.ts, so adding a
 *  page is adding a folder. The menu, the routes, the Projects page, the link previews and the chat all come from here. */

import type { ComponentType } from 'react'
import type { LandscapeChoice } from '@components/Landscape/useLandscape'
import type { PageAction } from './chat'

/** What the site gives every page. Each takes only what it needs. */
export type SiteProps = {
  landscape: LandscapeChoice
  loggedIn: boolean | undefined // undefined until the API has answered
  unlocked: boolean // the PIN was given: show amounts, and the chat may use my data
  setUnlocked: (unlocked: boolean) => void
  action: PageAction | null // what the chat last asked PennyPinch to show
}

/** What a page's info.ts says about it. */
export type Info = {
  path: string
  name: string
  /** Its name where there's little room. */
  short?: string
  /** One line about it, for link previews and for the chat to choose pages by. */
  summary: string
  /** What its card says, when that isn't the summary. */
  card?: string
  /** What it was made with, which puts it on the Projects page. */
  madeWith?: string
  repo?: string
  /** In the menu. */
  menu?: true
  /** Its place among all the pages. */
  order: number
  /** The address a link preview opens, when that isn't the path. */
  sharedAs?: string
  view: () => Promise<{ default: ComponentType<SiteProps> }>
}

const found = import.meta.glob<Info>(['../pages/*/info.ts', '../projects/*/info.ts'], { eager: true, import: 'default' })

export const ALL_PAGES = Object.values(found).sort((a, b) => a.order - b.order)
export const MENU = ALL_PAGES.filter((page) => page.menu)
export const PROJECTS = ALL_PAGES.filter((page) => page.madeWith)

export const PENNYPINCH = '/projects/pennypinch'

/** Addresses to give out in one place each, so Web Analytics shows how many visits came from there. They open the home page. */
export const SOURCES = ['/linkedin', '/github']
export const isSource = (path: string) => SOURCES.includes(path.replace(/\/$/, '').toLowerCase())
