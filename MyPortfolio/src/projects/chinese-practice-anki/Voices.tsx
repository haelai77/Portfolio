/** The add-on's two voices, each reading a sentence. The word being said lights up, as it does in the add-on. */

import { useRef, useState } from 'react'
import { VOICES, type Said } from './spoken'
import './Voices.css'

/** Which word is being said at this moment, or none. */
const wordAt = (text: Said[], time: number) => text.filter(([, , , from]) => from !== undefined && from <= time).at(-1)?.[2]

const Voice = ({ name, model, lang, sound, text }: (typeof VOICES)[number]) => {
  const [word, setWord] = useState<number>()
  const frame = useRef(0)

  const follow = (audio: HTMLAudioElement) => {
    cancelAnimationFrame(frame.current)
    setWord(audio.paused ? undefined : wordAt(text, audio.currentTime))
    if (!audio.paused) frame.current = requestAnimationFrame(() => follow(audio))
  }

  return (
    <figure className="voice">
      <figcaption><strong>{name}</strong> · {model}</figcaption>
      <p lang={lang}>
        {text.map(([character, reading, its], i) =>
          reading ? <ruby key={i} data-said={its === word || undefined}>{character}<rt>{reading}</rt></ruby> : character,
        )}
      </p>
      <audio
        controls
        preload="none"
        src={sound}
        aria-label={`${name} voice`}
        onPlay={(e) => {
          document.querySelectorAll<HTMLAudioElement>('.voice audio').forEach((other) => other !== e.currentTarget && other.pause())
          follow(e.currentTarget)
        }}
        onPause={(e) => follow(e.currentTarget)}
      />
    </figure>
  )
}

const Voices = () => <div className="voices">{VOICES.map((voice) => <Voice key={voice.name} {...voice} />)}</div>

export default Voices
