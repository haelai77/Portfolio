/** The write-up's worked example. The payments are made up; the next dates, balances and range are what PennyPinch's own
 *  forecasting code gave for them, starting from £1,600 on 31 October. */

export type Stream = { name: string; rule: string; paid: string[]; next: string | null }

export const STREAMS: Stream[] = [
  {
    name: 'Rent',
    rule: 'Monthly, from 1st to 5th',
    paid: ['2026-03-05', '2026-04-05', '2026-05-01', '2026-06-03', '2026-07-02', '2026-08-04', '2026-09-01', '2026-10-03'],
    next: '2026-11-03',
  },
  {
    name: 'Pay',
    rule: 'Monthly, around the 28th',
    paid: ['2026-03-27', '2026-04-28', '2026-05-28', '2026-06-26', '2026-07-28', '2026-08-28', '2026-09-28', '2026-10-28'],
    next: '2026-11-27',
  },
  {
    name: 'Gym',
    rule: 'Every 28 days',
    paid: ['2026-03-30', '2026-04-27', '2026-05-25', '2026-06-22', '2026-07-20', '2026-08-17', '2026-09-14', '2026-10-12'],
    next: '2026-11-09',
  },
  {
    name: 'Café',
    rule: 'Irregular gaps, so not recurring',
    paid: ['2026-05-09', '2026-05-30', '2026-06-12', '2026-07-21', '2026-08-06', '2026-08-27', '2026-09-18', '2026-10-09'],
    next: null,
  },
]

/** The balance in pounds at the end of each day, from 31 October to 30 November, and its 80% range. */
export const BALANCE = [
  1600, 1577, 1554, 731, 708, 685, 662, 639, 616, 553, 530, 506, 483, 460, 437, 414, 391, 368, 345, 322, 299, 276, 253, 230,
  207, 184, 161, 2138, 2115, 2092, 2069,
]
export const LOW = [
  1600, 1554, 1516, 657, 614, 565, 498, 489, 484, 372, 344, 286, 252, 222, 182, 186, 134, 91, 87, 23, -39, -59, -55, -97, -166,
  -167, -188, 1741, 1704, 1704, 1667,
]
export const HIGH = [
  1600, 1602, 1602, 792, 782, 769, 753, 741, 744, 707, 673, 666, 638, 621, 604, 616, 615, 570, 578, 535, 513, 501, 496, 480, 467,
  469, 421, 2417, 2420, 2470, 2465,
]
