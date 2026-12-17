/** How the crack and pore model runs in Azure, for its diagram. */

import type { Plan } from '@utils/diagram'

export const PLAN: Plan = {
  size: [904, 358],
  zones: [
    { name: 'Lab app', at: [1, 1, 214, 264] },
    { name: 'Azure Storage', logo: 'azure', at: [260, 1, 210, 264] },
    { name: 'Azure Container Apps', logo: 'azure', at: [520, 1, 383, 264] },
  ],
  parts: {
    upload: { name: 'Upload', note: 'New image', icon: 'picture', at: [13, 42, 190] },
    queue: { name: 'Queue', note: 'One message each', icon: 'queue', at: [272, 42, 186] },
    scaler: { name: 'KEDA', note: 'Starts the jobs', icon: 'gauge', at: [532, 42, 170] },
    images: { name: 'Images', note: 'Up to 317 MP', icon: 'picture', at: [272, 116, 186] },
    job: { name: 'GPU job', note: 'One per image', icon: 'pytorch', at: [748, 42, 143, 208] },
    results: { name: 'Results', note: 'Marked images', icon: 'save', at: [272, 190, 186] },
    figures: { name: 'Measurements', note: 'Crack and pore area', icon: 'chart', at: [13, 190, 190] },
    image: { name: 'Docker image', note: 'Same build in test and production', icon: 'docker', at: [606, 297, 297] },
    terraform: { name: 'Terraform', note: 'Provisions the job, access and limits', icon: 'terraform', at: [260, 297, 330] },
  },
  links: {
    'upload-queue': { along: [[203, 64], [270, 64]] },
    'upload-images': { along: [[203, 84], [238, 84], [238, 146], [270, 146]] },
    'queue-scaler': { along: [[458, 72], [530, 72]] },
    'scaler-job': { along: [[702, 72], [746, 72]] },
    'images-job': { along: [[458, 146], [746, 146]] },
    'job-results': { along: [[748, 220], [460, 220]] },
    'results-figures': { along: [[272, 220], [205, 220]] },
    'image-job': { along: [[819, 297], [819, 252]] },
    'terraform-apps': { along: [[555, 297], [555, 267]] },
  },
  labels: [],
}

export const STEPS = ['upload', 'images', 'queue', 'scaler', 'job', 'results', 'figures']
