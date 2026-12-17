/** The fish there are to catch: how each is built and coloured, and what its card says. */

import { americas } from './americas'
import { asia } from './asia'
import { europe } from './europe'
import { originals } from './originals'
import { sea } from './sea'
import { southern } from './southern'

export const SPECIES = [...originals, ...europe, ...asia, ...americas, ...southern, ...sea]
