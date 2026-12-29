/** Two pictures of the same thing, for a card: the first on the left half, the second on the right, and all of the second under
 *  the mouse. */

const BeforeAfter = ({ before, after, position }: { before: string; after: string; position?: string }) => (
  <>
    <img src={before} alt="" style={{ objectPosition: position }} />
    <img src={after} alt="" style={{ objectPosition: position }} />
  </>
)

export default BeforeAfter
