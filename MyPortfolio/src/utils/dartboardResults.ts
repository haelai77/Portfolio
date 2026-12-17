/** The dartboard detector's results on its 16 test photos, from running its code again. */

export type Photo = { photo: number; boards: number; found: number; before: number; after: number }

/** For each photo: the boards in it, how many were found, and the boxes before and after the Hough filter. The filter never
 *  lost a board, so `found` is the same for both. */
export const PHOTOS: Photo[] = [
  { photo: 1, boards: 1, found: 1, before: 15, after: 1 },
  { photo: 2, boards: 1, found: 1, before: 7, after: 1 },
  { photo: 3, boards: 1, found: 1, before: 13, after: 1 },
  { photo: 4, boards: 1, found: 1, before: 8, after: 5 },
  { photo: 5, boards: 1, found: 1, before: 8, after: 1 },
  { photo: 6, boards: 1, found: 1, before: 17, after: 1 },
  { photo: 7, boards: 1, found: 0, before: 18, after: 1 },
  { photo: 8, boards: 1, found: 1, before: 14, after: 1 },
  { photo: 9, boards: 2, found: 1, before: 21, after: 1 },
  { photo: 10, boards: 1, found: 1, before: 8, after: 1 },
  { photo: 11, boards: 3, found: 0, before: 27, after: 1 },
  { photo: 12, boards: 2, found: 1, before: 14, after: 2 },
  { photo: 13, boards: 1, found: 0, before: 1, after: 1 },
  { photo: 14, boards: 1, found: 1, before: 14, after: 1 },
  { photo: 15, boards: 2, found: 1, before: 61, after: 1 },
  { photo: 16, boards: 1, found: 1, before: 5, after: 1 },
]

/** F1, the balance of precision and recall. With one right box per board found, it comes down to this. */
export const f1 = (found: number, boxes: number, boards: number) => (2 * found) / (boxes + boards)

/** The peak votes of each region in two photos, and which region is the dartboard. */
export const PEAKS = [
  { photo: 2, what: 'ground truth box 155\u00a0px wide', board: 0, votes: [169, 28, 27, 21, 17, 12, 2] },
  { photo: 4, what: 'ground truth box 59\u00a0px wide', board: 2, votes: [39, 36, 35, 35, 34, 15, 11, 7] },
]

/** A region is kept if its peak is at least this share of the photo's highest. */
export const KEEP = 220 / 255
