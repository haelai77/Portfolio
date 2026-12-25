/** The projects, for the Projects page and each one's own page. PennyPinch is not here: it has a page to itself. */

export type Project = {
  /** Its address: /projects/<slug>. */
  slug: string
  title: string
  /** Its name where there's little room. */
  short: string
  summary: string
  /** More about it, where there is no story written for it (see pages/Project.tsx). */
  about?: string
  madeWith: string
  repo?: string
}

const GITHUB = 'https://github.com/haelai77'

export const CRACKS: Project = {
  slug: 'crack-segmentation',
  title: 'Crack and Pore Segmentation',
  short: 'Crack Segmentation',
  summary:
    'Semantic segmentation of cracks and pores in micrographs of 3D-printed metal. Raised the crack Dice score from 0.49 to 0.80, and handles images of over 300 megapixels.',
  madeWith: 'Python, PyTorch, DINOv2, Azure, Terraform',
}

export const PROJECTS: Project[] = [
  {
    slug: 'chinese-practice-anki',
    title: 'Gemini-Assisted Chinese Practice for Anki',
    short: 'Anki Add-on',
    summary: 'Add-on for the flashcard app Anki that turns the words you have studied into translation exercises, written and marked by Gemini.',
    madeWith: 'Python, JavaScript, Gemini API',
    repo: `${GITHUB}/Anki-Gemini-Addon`,
  },
  CRACKS,
  {
    slug: 'risc-cpu-simulator',
    title: 'Superscalar RISC CPU Simulator',
    short: 'CPU Simulator',
    summary: 'Cycle-by-cycle simulator of a superscalar, out-of-order processor, based on Tomasulo’s algorithm with register renaming and a reorder buffer.',
    madeWith: 'Python, pandas, NumPy',
    repo: `${GITHUB}/super_scalar_cpu`,
  },
  {
    slug: 'ant-colony-routing',
    title: 'Inverse Ant-Colony Car Routing',
    short: 'Ant-Colony Routing',
    summary: 'Decentralised traffic routing for self-driving cars using inverted ant colony optimisation, with parameters tuned by a genetic algorithm.',
    madeWith: 'Python, NumPy, Pygame',
    repo: `${GITHUB}/IACO-For-Autonomous-Cars/tree/ga_done`,
  },
  {
    slug: 'scotland-yard-ai',
    title: 'Scotland Yard AI',
    short: 'Scotland Yard AI',
    summary: 'Minimax AI with alpha-beta pruning that plays Mr X in the board game Scotland Yard, searching three moves ahead.',
    madeWith: 'Java',
    repo: `${GITHUB}/CourseWork-SCOTLAND_YARD-`,
  },
  {
    slug: 'alzheimers-staging',
    title: 'Staging Alzheimer’s with Synthetic Data',
    short: 'Alzheimer’s Staging',
    summary: 'Master’s dissertation: a neural network trained on simulated biomarkers to estimate disease stage, benchmarked against an event-based model.',
    madeWith: 'Python, PyTorch, NumPy, SciPy',
  },
  {
    slug: 'dartboard-detector',
    title: 'Dartboard Detector',
    short: 'Dartboard Detector',
    summary: 'Object detection with Viola-Jones and a circular Hough transform, which cut detections from 251 to 21 without losing any dartboard already found.',
    madeWith: 'Python, OpenCV, NumPy',
  },
  {
    slug: 'cyber-snail',
    title: 'Cyber Snail',
    short: 'Cyber Snail',
    summary: 'Browser puzzle game built by a team of four in a 36-hour game jam.',
    madeWith: 'JavaScript',
    repo: `${GITHUB}/css-gamejam-2022`,
  },
  {
    slug: 'distributed-cellular-automaton',
    title: 'Distributed Cellular Automaton',
    short: 'Game of Life',
    summary: 'Parallel and distributed implementations of Conway’s Game of Life, with halo exchange, and workers on AWS.',
    madeWith: 'Go, AWS',
  },
  {
    slug: 'pgm-compression',
    title: 'PGM Lossless Image Compression',
    short: 'PGM Compression',
    summary: 'Lossless compression for greyscale images, which stores each image as a sequence of drawing instructions.',
    about: 'The program reads a PGM image and writes the list of instructions that draws it. Running the list gives back the same image, pixel for pixel.',
    madeWith: 'Written in C',
  },
  {
    slug: 'sand-filter-digital-twin',
    title: 'Industrial Sand Filter Digital Twin',
    short: 'Sand Filter Twin',
    summary: 'Web app for viewing prototype filter designs and simulations, built with Nijhuis Saur Industries.',
    about:
      'It has a Django backend and draws the designs in the browser with JavaScript. IronPython gets the data out of Revit, the design software. GitHub Actions tests it and puts it on Google Cloud in Docker.',
    madeWith: 'Python, Django, JavaScript, SQLite, Docker, Google Cloud',
  },
]
