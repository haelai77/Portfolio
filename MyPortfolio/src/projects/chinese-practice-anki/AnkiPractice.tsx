/** Chinese Practice for Anki: how an exercise is written, how the marking is checked, how readings are settled, and what happens
 *  when Gemini fails. The readings and the correction example are from running the add-on's own code. */

import { SectionIndex } from '@components/index'
import ProjectPage from '@components/ProjectPage/ProjectPage'
import Diagram from '@components/Diagram/Diagram'
import { LEVELS, PLAN, PROBLEMS, READINGS } from './ankiDiagram'
import corrections from './images/anki-corrections.webp'
import listen from './images/anki-listen.webp'
import listenMoving from './images/anki-listen-moving.webp'
import options from './images/anki-options.webp'
import optionsMoving from './images/anki-options-moving.webp'
import practice from './images/anki-practice.webp'
import practiceMoving from './images/anki-practice-moving.webp'
import Demo from './Demo'
import Voices from './Voices'
import Shot from '@components/ProjectStories/Shot'
import info from './info'

const SECTIONS = [
  { id: 'overview', title: 'How it works' },
  { id: 'writing', title: 'Writing the exercise' },
  { id: 'marking', title: 'Checking the marking' },
  { id: 'readings', title: 'Pronunciation' },
  { id: 'voice', title: 'Reading aloud' },
  { id: 'models', title: 'Models and request limits' },
  { id: 'anki', title: 'Working inside Anki' },
  { id: 'limits', title: 'Testing and limitations' },
]

/** Chinese inside English text, marked so that browsers use the simplified forms of the characters. */
const Zh = ({ children }: { children: string }) => <span lang="zh-Hans">{children}</span>

const AnkiPractice = () => (
  <ProjectPage info={info}>
    <div className="demos">
      <Demo
        moving={practiceMoving}
        still={practice}
        alt="The add-on’s panel: a Chinese answer is typed and checked, three corrections appear, pointing at a word shows its pinyin and meaning, and the corrected sentence is read aloud while each word lights up."
        size={[440, 552]}
      >
        Answering, corrections, word lookup and listening
      </Demo>
      <Demo
        moving={optionsMoving}
        still={options}
        alt="The add-on’s settings: automatic exercises are switched off and on, both languages and southern Mandarin are chosen, and the model answer then appears in Mandarin and Cantonese, with readings above the characters. The Cantonese is read aloud while each word lights up."
        size={[440, 552]}
      >
        Southern vocabulary and a Cantonese answer
      </Demo>
    </div>

    <SectionIndex sections={SECTIONS} back={{ to: '/projects', label: 'Projects' }} />

    <section id="overview" tabIndex={-1} className="story">
      <h2 className="section-title">How it works</h2>
      <p>
        Flashcards test whether you recognise a word, not whether you can use it. This add-on puts a panel beside the card, with a
        few English sentences to translate into Chinese using that word. Gemini writes the sentences and marks your translation. The
        add-on is free on{' '}
        <a className="link" href="https://ankiweb.net/shared/info/1820625748" target="_blank" rel="noreferrer">AnkiWeb</a>, Anki’s
        site for add-ons, and needs your own Gemini API key.
      </p>
      <p>
        A language model writes natural sentences, but it can also use words you don’t know, contradict its own corrections or give
        the wrong pinyin, which is the pronunciation in Latin letters. Each reply is therefore checked in code before it is shown.
      </p>
      <figure className="story__figure">
        <Diagram
          plan={PLAN}
          steps={Object.keys(PLAN.parts)}
          alt="Diagram of one exercise in eight steps, shared between you, the add-on and Gemini. The add-on checks what Gemini writes before you see it, both times."
        />
      </figure>
      <Shot
        src={corrections}
        alt="Anki with a card for 请 on the left. On the right, a Chinese translation marked with three things to fix, each explained."
        size={[1180, 1080]}
      >
        The panel beside a card in Anki. Wrong characters are crossed out and the changes are highlighted.
      </Shot>
    </section>

    <section id="writing" tabIndex={-1} className="story">
      <h2 className="section-title">Writing the exercise</h2>
      <p>
        An exercise is one to six English sentences. Gemini also writes its own Chinese translation, the model answer, which stays
        hidden until you ask for it or have your translation marked. Gemini is sent the card’s word and meaning (or all its text, if you choose that), the words you have
        studied, your level, and the card’s earlier exercises so that they aren’t repeated. If you get stuck, hints show
        some of the words first and then how each sentence starts. There are four levels of difficulty:
      </p>
      <table className="story__table">
        <thead>
          <tr><th scope="col">Level</th><th scope="col">What the Chinese may use</th></tr>
        </thead>
        <tbody>
          {LEVELS.map(([name, uses]) => <tr key={name}><th scope="row">{name}</th><td>{uses}</td></tr>)}
        </tbody>
      </table>
      <p>
        HSK is the standard Chinese exam. The add-on takes your level from Anki tags and deck names such as “HSK 4”, or you can set
        it yourself. A tag or deck counts once you have studied a fifth of its words and at least 20, so a few words met early don’t
        raise your level.
      </p>

      <h3>The order of the reply</h3>
      <p>
        Gemini replies in JSON that follows a schema, and the order of the fields matters because a model writes them in turn. It
        describes a situation first, to keep the sentences on one topic. The Chinese comes before the English, so the English is
        less likely to need words you haven’t studied. A word-for-word translation comes third and is never shown. It is there to
        keep literal wording out of the final English.
      </p>

      <h3>Checking the vocabulary</h3>
      <p>
        Asking for known words only is not enough, so the add-on splits the Chinese into words and compares them with your cards. It
        allows for words you can work out from ones you know, such as <Zh>新手机</Zh> (new phone) from <Zh>新</Zh> and <Zh>手机</Zh>. If the easiest level
        still contains new words, Gemini gets one more attempt with those words ruled out, and the version with fewer is kept. Any
        that remain are underlined.
      </p>
    </section>

    <section id="marking" tabIndex={-1} className="story">
      <h2 className="section-title">Checking the marking</h2>
      <p>
        An answer that matches the model answer is marked correct without a request. Otherwise Gemini returns a verdict, a list of
        mistakes with reasons, and a corrected sentence. These don’t always agree, so three things are checked:
      </p>
      <ul>
        <li><strong>Missing fixes.</strong> If a mistake is listed but was not corrected in the sentence, the add-on makes the change, as long as the wrong text is longer than one character and appears only once.</li>
        <li><strong>Extra changes.</strong> If your wording was changed without a reason, and the model answer uses the same words in the same place, your wording is restored.</li>
        <li><strong>The verdict.</strong> An answer can’t be called correct while mistakes are listed. If these checks remove everything Gemini wanted to change, the answer is marked correct.</li>
      </ul>
      <p>
        For example, take the answer <Zh>我想在超市买一些水果</Zh> (I’d like to buy some fruit at the supermarket) with one listed
        mistake, <Zh>想</Zh> → <Zh>要</Zh>. If Gemini returns <Zh>我要在超市买点水果</Zh>, it has also changed <Zh>一些</Zh> (some)
        to <Zh>点</Zh> (a bit of) without listing it. If the model answer is <Zh>我要在超市买一些水果</Zh>, the add-on
        puts <Zh>一些</Zh> back.
      </p>
      <p>
        The final sentence is compared with yours character by character, which gives the crossed-out and highlighted parts.
        Punctuation is ignored. Gemini is told to treat your answer as text to be marked, not as instructions.
      </p>

      <h3>Answers in Cantonese</h3>
      <p>
        You can also just type in Cantonese. The add-on recognises it from words that Mandarin doesn’t use, such as <span lang="zh-Hant">唔</span>,{' '}
        <span lang="zh-Hant">喺</span> and <span lang="zh-Hant">嘅</span>, and asks Gemini to mark it as Cantonese. The corrections come back in traditional
        characters. If you typed simplified ones, the add-on converts them, and a character that is only written another way
        doesn’t count as a mistake.
      </p>
    </section>

    <section id="readings" tabIndex={-1} className="story">
      <h2 className="section-title">Pronunciation</h2>
      <p>
        Many Chinese characters have more than one reading, and a language model can give the wrong one with confidence. Gemini is
        told not to write pinyin in its sentences. The add-on adds it from two dictionaries and a set of hand-written rules, in three
        steps. The character <Zh>落</Zh> shows all three:
      </p>
      <table className="story__table">
        <thead>
          <tr><th scope="col">Phrase</th><th scope="col"><Zh>落</Zh></th><th scope="col">What settles it</th></tr>
        </thead>
        <tbody>
          {READINGS.map(({ phrase, means, reading, by }) => (
            <tr key={phrase}><th scope="row"><Zh>{phrase}</Zh><small>{means}</small></th><td>{reading}</td><td>{by}</td></tr>
          ))}
        </tbody>
      </table>
      <p>
        For the third case, Gemini’s reply includes a separate list of the readings it intended for characters like this one. The
        add-on compares that with its own guess:
      </p>
      <ul>
        <li>If they agree, the reading is treated as certain.</li>
        <li>If Gemini picks another reading from the dictionary, that one is shown but stays marked as uncertain.</li>
        <li>If its reading isn’t in the dictionary, it is ignored.</li>
      </ul>
      <p>
        Uncertain readings are shown in orange. The two dictionaries sometimes disagree as well, and that also counts as uncertain.
        The model answer can also be shown in Cantonese. Its readings, in the jyutping spelling system, come only from a word list
        and rules, without Gemini. To test yourself, you can hide the readings or blur them until you point at a word.
      </p>
    </section>

    <section id="voice" tabIndex={-1} className="story">
      <h2 className="section-title">Reading aloud</h2>
      <p>
        Mandarin and Cantonese sentences have a play button, and each language has its own voice. Mandarin uses{' '}
        <a className="link" href="https://huggingface.co/myshell-ai/MeloTTS-Chinese" target="_blank" rel="noreferrer">MeloTTS</a>, and Cantonese uses one
        speaker from{' '}
        <a className="link" href="https://huggingface.co/hon9kon9ize/bert-vits2-cantonese" target="_blank" rel="noreferrer">Bert-VITS2 Cantonese</a>. Both
        are open-source models that run on your own computer through ONNX Runtime. A voice is a separate download, 189 MB for Mandarin and
        up to 119 MB for Cantonese, offered the first time you press play. After that it works without internet. These are the two voices:
      </p>
      <Voices />
      <Demo
        moving={listenMoving}
        still={listen}
        alt="A Chinese sentence being read aloud. Its sound is drawn as a wave below it, a line moves along as it plays, and pointing at the wave lights up the character said there. Then a volume bar and a choice of speeds slide out."
        size={[388, 226]}
      >
        Pointing at the sound to find a character, then changing the volume and speed
      </Demo>
      <p>
        A voice that is given characters has to guess their readings, just like a language model. So the add-on sends it only the
        sounds of the pinyin or jyutping on the screen. For Mandarin, it first applies the tone changes of normal speech: <Zh>你好</Zh> is written nǐ hǎo but
        said ní hǎo.
      </p>
      <p>
        The Mandarin model works out how long each sound should last, but its file doesn’t return those lengths. The add-on appends 20 bytes
        to the downloaded file that list them as a second result. Adding them up gives the moment each character starts, which is how you can
        click a character to hear it, or point at the wave to see which one is said there.
      </p>
      <p>
        The Cantonese model was only published for PyTorch, which is far too large to ask people to install. I exported the one speaker to
        ONNX, which made the file 101 MB instead of 729, and added the lengths as a second result at the same time.
      </p>
      <p>
        Speech is made a sentence at a time, starting while you are still writing your answer, so it is usually ready when you press play.
        Finished sentences are kept on disk, up to 100 MB.
      </p>
    </section>

    <section id="models" tabIndex={-1} className="story">
      <h2 className="section-title">Models and request limits</h2>
      <p>
        On Google’s free plan, the models the add-on uses allow either 20 or 500 requests a day, and they are sometimes overloaded. The add-on keeps an ordered list of
        models and moves down it when one fails. How long a model is then skipped depends on the reason:
      </p>
      <table className="story__table">
        <thead>
          <tr><th scope="col">Problem</th><th scope="col">What happens</th></tr>
        </thead>
        <tbody>
          {PROBLEMS.map(([problem, then]) => <tr key={problem}><th scope="row">{problem}</th><td>{then}</td></tr>)}
        </tbody>
      </table>
      <p>
        Requests are counted for each model, and the count resets at midnight Pacific time, as Google’s does. If Google reports a
        different limit from the one listed, its number is used from then on. If every model has reached its limit per minute, the panel
        shows a countdown, and one click has the request sent again when it ends.
      </p>
      <p>
        Exercises can be written in advance, so that the next card has one ready. Those requests use only the models with 500 a day
        until these are used up, which leaves the smaller allowances for marking. Writing in advance pauses while you go through
        cards quickly.
      </p>
    </section>

    <section id="anki" tabIndex={-1} className="story">
      <h2 className="section-title">Working inside Anki</h2>
      <h3>Finding the word on a card</h3>
      <p>
        An Anki card is made from a note, which is a record with named fields. Users choose the fields themselves, so there is no
        standard one for the Chinese word. The add-on samples up to 300 notes of each type that contain Chinese and scores every
        field, mainly by its contents: how many values are real dictionary words, and how often they repeat. The field’s name raises
        or lowers its score. You can also choose the field yourself, or send Gemini the entire card.
      </p>
      <h3>Staying responsive</h3>
      <p>
        Requests run on background threads and hand their results back to Anki’s main thread, so reviewing never waits for Gemini.
        If you have moved on when an exercise arrives, it is saved for its own card and not shown on the wrong one. The dictionaries take
        a second or two to load, so that happens in the background too.
      </p>
      <h3>Adding new words</h3>
      <p>
        New words are listed under the model answer, and one click makes a card for any of them. The add-on searches your collection
        first, so it doesn’t create a second card for a word you already have.
      </p>
    </section>

    <section id="limits" tabIndex={-1} className="story">
      <h2 className="section-title">Testing and limitations</h2>
      <p>
        There are about 200 automated tests, covering the pinyin rules, the marking checks, what the voice is told to say, model
        fallback and field detection. They run
        without Anki and never contact Google. The panel itself needs Anki, so I test it by hand.
      </p>
      <ul>
        <li>The corrections have not been checked by a native speaker, and Gemini can still miss a mistake.</li>
        <li>It supports simplified characters only, apart from the Cantonese answers.</li>
        <li>No Cantonese speaker has checked the Cantonese voice, and two of its tones sound much alike.</li>
        <li>I have only tested it on Windows 11.</li>
        <li>
          There is no server of mine involved, but Google receives your answers, the words you have studied, your level, and each
          card’s word, meaning (or all its text, if you choose that) and earlier exercises. The key is stored unencrypted in Anki’s add-on folder.
        </li>
      </ul>
    </section>
  </ProjectPage>
)

export default AnkiPractice
