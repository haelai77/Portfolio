/** Chinese Practice for Anki: an answer being marked, and how the add-on settles which reading of a character is meant. */

import corrections from '../../assets/projects/anki-corrections.webp'
import Shot from './Shot'

const AnkiPractice = () => (
  <>
    <Shot
      src={corrections}
      alt="Anki with a card for 请 on the left. On the right, a Chinese translation marked with three things to fix, each explained."
      size={[1180, 1110]}
    >
      The panel beside a card, with a sample answer. Wrong characters are crossed out and the changes are highlighted.
    </Shot>

    <section className="story">
      <h2 className="section-title">How it works</h2>
      <p>
        Gemini writes a short English text using words you have already reviewed. You translate it into Chinese, and Gemini
        returns the smallest correction with a reason for each change. The add-on compares the two and marks the differences.
      </p>
      <p>If a Gemini model runs out of free requests, the next one on the list takes over.</p>
    </section>

    <section className="story">
      <h2 className="section-title">Pronunciation without guessing</h2>
      <p>
        Many characters have more than one reading, and a language model can give the wrong one with confidence. Pinyin
        therefore comes from dictionaries, in three steps:
      </p>
      <ol>
        <li>The whole word is looked up. Most words have only one reading.</li>
        <li>If that leaves a choice, rules check the words around it.</li>
        <li>If it is still unclear, Gemini can choose, but only from the readings in the dictionary.</li>
      </ol>
      <p>A reading that is still uncertain is shown in orange.</p>
    </section>
  </>
)

export default AnkiPractice
