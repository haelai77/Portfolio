/* The enso the sun is painted in with, as a mask: a brush-drawn enso (refs/owner-enso-mask.png) cropped to a square 1.06 times its
   outer radius each way from its centre, averaged down to GRID x GRID cells and cut into four levels of ink: ' ' none, '.' light,
   '+' mid, '#' full (coverage under 0.15, 0.45, 0.75, and above). Baked once with pillow; the outer edge of the ring is EDGE cells
   from the centre. */

const GRID = 80,
  EDGE = 37.74,
  START = 95, // where the stroke sets down, low on the left: degrees from the right, clockwise on screen
  TURNS = 1.75 // how many times the swirl winds round on its way in to the centre

const ROWS = [
  '                                                                                ',
  '                                                                                ',
  '                                ..+++#+......                                   ',
  '                             .++#############++.                                ',
  '                          .+######################+.                            ',
  '                        .+###########################+.                         ',
  '                       +###############################+                        ',
  '                     .###################################+                      ',
  '                   .#######################################.                    ',
  '                  +#########################################+                   ',
  '                 ################################++###########.                 ',
  '                +###################################+++#######+.                ',
  '               +#####################+++.......++#####+.+#######+               ',
  '              +###########+######+++####+++..   .. .+###..+######.              ',
  '             +##########++####++##+++++.......   ... .++#+..######.             ',
  '            +##########++###+##+. .....       .       ...++..+#####.            ',
  '           .########+#..##+##....+.                     ......+####+.           ',
  '          .########++..+++#.                              ......+###+.          ',
  '          +#########+.++++                                 . . ..+###+          ',
  '         +#########..+.+.+.                                  .....+##+..        ',
  '        .#########..+.++#.                                    .. ..###++        ',
  '        +########..+.++#+                                     ...  .##++.       ',
  '       .########+.+.+++.                                         .  +##.+       ',
  '       #########++.+..                                         ..   .+#++..     ',
  '      .########++.+...                                      .  .. .  .+#++.     ',
  '      +########++.+..                                       +.    ....++++..    ',
  '      #########+.#..                                         +    ..  .++...    ',
  '     .########++++                                           .   ..   .++.+.    ',
  '     +########+.+.                                                .    #++.+.   ',
  '     #########+.+                                                  .   .+#.+.   ',
  '    .#########+++                                                  .   .++++.   ',
  '    +#########++.                                                       ++++.   ',
  '    +#########.+                                                   .    .+++..  ',
  '    ##########++.                                                  .. . .+++..  ',
  '    #########++..                                                  .    .++++.  ',
  '    ##########+ ..                                               . .     ++#+.  ',
  '   .#########++ +                                                      . ++##.  ',
  '   .##########+ .                                                 .      ++##.  ',
  '   .##########+ .                                                 .   .  .+##.  ',
  '   .##########+ .                                                 .  ..  .+##.  ',
  '   +##########+..                                                 . ...  .+##.. ',
  '   +###########..                                                  ..... .+##.  ',
  '   +###########..                                                 ..+..  .##+.  ',
  '   .###########.+                                                 ....   +###.  ',
  '   .#############                                                 .++.   +##+.  ',
  '   .#############                                                 ..+..  ###+.  ',
  '    #############+.                                               +++..  ###+.  ',
  '    ##############.                                               ##+.. .###+.  ',
  '    +#############+                                              .##..  +###+.  ',
  '    +##############.                                            .+##..  ####+   ',
  '    .###############                                            .+#+....###+.   ',
  '     ###############+                                          .+##+.  +###+.   ',
  '     +###############.                                         .+##.. .###++.   ',
  '     .################.                                       ..+#+.. +###+.    ',
  '     .#################..                                    .+.#+.. .####.+    ',
  '     .+#################+#.                                  +.+++...+###+..    ',
  '       ####################+                                ...#+....####..     ',
  '       +####################+                              .. +++..++###+.      ',
  '        ######################                               .++..++####..      ',
  '       ..#####################.                             .++...+####+        ',
  '       . +####################.                            ......#+####         ',
  '        +.####################+                               ...+####.         ',
  '        .++###################+                         .. .  ...####+ .        ',
  '         +.+###################+                      . ...   .+####+ .         ',
  '          +.####################+                  ...        +####+            ',
  '           +.##################+.                         . .#####+             ',
  '            .+#################.                        ...+#####+              ',
  '            .+###############+                         ..+#####++               ',
  '             .###############. ..                     .#######..                ',
  '              +###############+...                 .+#######+.                  ',
  '               +#############+.+++.              .+######++.                    ',
  '                +#############+.+##...       ..++++.......                      ',
  '                 .+################+. ............                              ',
  '                  .+.+###############..                                         ',
  '                   .+..+##########+###+                                         ',
  '                     .. .#########++###                                         ',
  '                         .++#######+..+.                                        ',
  '                          .+..+###+...+.                                        ',
  '                                 ....++                                         ',
  '                                     .                                          ',
]

/* How far round the circle clockwise from the stroke's start a point `dx`, `dy` from the centre lies, 0 to 1. */
const round = (dx, dy) => (((Math.atan2(dy, dx) * 180) / Math.PI - START + 720) % 360) / 360

/* The enso laid over a sun of radius `r`, worked out once for the square of `side` pixels round its centre, the centre at
   `mid`, `mid`: each pixel's ink, 0 to 3, sampled from the mask at that size; when the brush reaches it on its way round, 0 to 1,
   with the outer edge a little ahead; and when the swirl that fills the middle reaches it, 0 to 1, winding inward from the
   ring's inner edge. */
export function ensoOver(r) {
  const half = Math.ceil(r * 1.06),
    side = half * 2 + 1,
    scale = EDGE / r,
    ink = new Uint8Array(side * side),
    stroke = new Float32Array(side * side),
    swirl = new Float32Array(side * side),
    inner = new Float32Array(72).fill(r) // the ring's inner edge every 5 degrees round
  for (let y = 0; y < side; y++)
    for (let x = 0; x < side; x++) {
      const o = y * side + x
      let sum = 0
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 3; i++) {
          const gx = Math.floor(GRID / 2 + (x - half + (i - 1) / 3) * scale),
            gy = Math.floor(GRID / 2 + (y - half + (j - 1) / 3) * scale)
          sum += gx >= 0 && gy >= 0 && gx < GRID && gy < GRID ? ' .+#'.indexOf(ROWS[gy][gx]) : 0
        }
      const dx = x - half,
        dy = y - half,
        d = Math.hypot(dx, dy),
        a = round(dx, dy)
      ink[o] = Math.round(sum / 9)
      stroke[o] = Math.min(1, a + 0.05 * (1 - d / r) + ((Math.imul(x * 73856093 ^ y * 19349663, 2654435761) >>> 0) / 2 ** 32) * 0.015) // the outer edge leads, a little ragged
      const bin = Math.floor(a * 72) % 72
      if (ink[o] >= 2 && d < inner[bin]) inner[bin] = d
    }
  for (let y = 0; y < side; y++)
    for (let x = 0; x < side; x++) {
      const dx = x - half,
        dy = y - half,
        a = round(dx, dy),
        b = Math.floor(a * 72) % 72,
        edge = (inner[(b + 71) % 72] + inner[b] * 2 + inner[(b + 1) % 72]) / 4,
        deep = Math.max(0, 1 - Math.hypot(dx, dy) / Math.max(1, edge))
      swirl[y * side + x] = (a + TURNS * deep) / (1 + TURNS)
    }
  return { side, mid: half, ink, stroke, swirl }
}
