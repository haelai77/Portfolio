import type { Info } from '@utils/pages'

export default {
  path: '/projects/crack-segmentation',
  name: 'Crack and Pore Segmentation',
  short: 'Crack Segmentation',
  summary:
    'Semantic segmentation of cracks and pores in micrographs of 3D-printed metal. Raised the crack Dice score from 0.49 to 0.80, and handles images of over 300 megapixels.',
  madeWith: 'Python, PyTorch, DINOv2, Azure, Terraform',
  order: 120,
  view: () => import('./CrackSegmentation'),
} satisfies Info
