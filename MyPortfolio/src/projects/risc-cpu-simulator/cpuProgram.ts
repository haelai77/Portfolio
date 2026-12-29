/** The CPU simulator's figures, all from runs of its own code: 4 arithmetic units, 2 load/store units and 2 branch units. */

/** A short program, and the cycles each instruction was fetched, started, finished and committed. 4 instructions wide, without
 *  the reservation station bypass. */
export const PROGRAM = [
  ['R1 = 84', 1, 5, 7, 9],
  ['R2 = 7', 1, 5, 7, 9],
  ['R3 = R1 ÷ R2', 1, 8, 14, 16],
  ['R4 = R3 + 1', 1, 15, 16, 18],
  ['R5 = R1 + 1', 2, 8, 9, 18],
  ['R6 = R5 + 1', 2, 10, 11, 18],
] as const

/** The cycle the last one commits in. The simulator counts one more, for the HALT that ends the program. */
export const CYCLES = 18

/** The reorder buffer at the end of cycle 10 of that program: entry, instruction, destination, result and state. */
export const REORDER_BUFFER = [
  ['rob2', 'R3 = R1 ÷ R2', 'P3', '–', 'Running'],
  ['rob3', 'R4 = R3 + 1', 'P4', '–', 'Waiting'],
  ['rob4', 'R5 = R1 + 1', 'P5', '85', 'Done'],
  ['rob5', 'R6 = R5 + 1', 'P6', '–', 'Running'],
  ['rob6', 'HALT', '–', '–', 'Waiting'],
]

/** The arithmetic reservation stations at the same moment: instruction, first operand and second operand. */
export const STATIONS = [
  ['R4 = R3 + 1', 'tag rob2', '1'],
  ['HALT', '–', '–'],
]

/** The alias tables at the same moment: logical register, speculative mapping and committed mapping. */
export const ALIASES = [
  ['R1', 'P1', 'P1'],
  ['R2', 'P2', 'P2'],
  ['R3', 'P3', '–'],
  ['R4', 'P4', '–'],
  ['R5', 'P5', '–'],
  ['R6', 'P6', '–'],
]

/** Instructions per cycle on 3x3 matrix squaring, by reorder buffer size. 4 wide. */
export const BUFFER_SIZES: [size: number, ipc: number][] = [
  [2, 0.433], [4, 0.644], [8, 0.867], [12, 0.942], [16, 1.048], [20, 1.102], [24, 1.161], [26, 1.182], [32, 1.182],
]

/** Bubble sort by branch predictor: mispredictions out of 275 conditional branches, and cycles. 2 wide. */
export const PREDICTORS = [
  ['Always taken', '211', '2,629'],
  ['None: fetch stalls', '–', '2,056'],
  ['Backward taken, forward not', '129', '1,979'],
  ['Never taken', '64', '1,315'],
  ['1-bit dynamic', '37', '1,104'],
  ['2-bit dynamic', '35', '1,071'],
]
