import '@css/Home.css'
import { Link } from 'react-router-dom'
import { PENNYPINCH } from '@utils/pages'
import Landscape from '@components/Landscape/Landscape'
import LandscapePicker from '@components/Landscape/LandscapePicker'
import LandscapeStory from '@components/Landscape/LandscapeStory'
import type { LandscapeChoice } from '@components/Landscape/useLandscape'
import Seal from '@components/Seal/Seal'
import TechIcon from '@components/LabelledTechIcons/techIcon'
import { later } from '@utils/later'
import { work } from '@utils/work'

const Fishing = later(() => import('@components/Fishing/Fishing')) // the fish are a lot of data, and can come after the picture

const history = [
  { when: '2025 – now', what: 'Software and ML engineer', where: 'Alloyed, Oxford' },
  { when: '2024 – 25', what: 'MSc Data Science and Machine Learning, Distinction', where: 'UCL' },
  { when: '2024', what: 'DevOps intern, High Performance Computing Group', where: 'University of Bristol' },
  { when: '2021 – 24', what: 'BSc Computer Science, First Class Honours', where: 'University of Bristol' },
]

/** Slide the page down past the landscape. */
function scrollPastHero(hero: HTMLElement | null) {
  const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
  hero?.nextElementSibling?.scrollIntoView({ block: 'start', behavior })
}

const Home = ({ landscape }: { landscape: LandscapeChoice }) => {
  return (
    <main>
      <header className="hero">
        <div className="hero-scene">
          <Landscape landscape={landscape} className="hero-picture" />
          <Fishing landscape={landscape} />
        </div>
        <LandscapePicker landscape={landscape} />
        <div className="hero-words">
          <div className="hero-title">
            <h1 className="hero-name">Leo Lai</h1>
            <Seal />
          </div>
          <p>Software engineer working across <span className="whitespace-nowrap">full-stack</span> development, machine learning and AI engineering.</p>
          <div className="btn-row">
            <Link className="btn btn--primary" to="/cv">View CV</Link>
            <Link className="btn btn--ghost" to="/projects">See projects</Link>
          </div>
        </div>
        <div className="hero-credit">
          <LandscapeStory look={landscape} />
          <p>
            Procedurally generated from a seed, inspired by{' '}
            <a href="https://github.com/LingDong-/shan-shui-inf" target="_blank" rel="noreferrer">
              {'{Shan, Shui}*'}
            </a>{' '}
            by Lingdong Huang
          </p>
        </div>
        <button
          type="button"
          className="hero-more"
          onClick={(e) => scrollPastHero(e.currentTarget.parentElement)}
        >
          About me
          <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
      </header>

      <div className="page home">
        <section className="home-about fade-up">
          <div>
            <h2 className="section-title">About me</h2>
            <div className="prose">
              <p>
                I'm Welsh Chinese, and a software engineer at Alloyed, an additive manufacturing company that designs
                its own alloys and 3D prints metal parts for industries like aerospace. I work across the whole stack:
                web apps, APIs, databases, and the cloud setup and pipelines behind them.
              </p>
              <p>
                I do the machine learning side too. At the moment that's an AI agent for the company's data, and models
                that find defects in microscope images.
              </p>
              <p>
                Outside work I climb, and build things like{' '}
                <Link className="link" to={PENNYPINCH}>PennyPinch</Link>, which forecasts my bank balance.
              </p>
            </div>
          </div>
          <dl className="home-history">
            {history.map(({ when, what, where }) => (
              <div key={what}>
                <dt>{when}</dt>
                <dd>
                  {what}
                  <span>{where}</span>
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="section fade-up">
          <h2 className="section-title">What I work on</h2>
          {work.map(({ title, about, tools }) => (
            <div key={title} className="work">
              <div>
                <h3 className="work-title">{title}</h3>
                <p>{about}</p>
              </div>
              <div className="tech-grid">
                {tools.map(({ iconSrc, label }) => (
                  <TechIcon key={label} iconSrc={iconSrc} label={label} />
                ))}
              </div>
            </div>
          ))}
        </section>

        <nav className="home-next fade-up" aria-labelledby="home-next-title">
          <h2 id="home-next-title">More on this site</h2>
          <div className="btn-row">
            <Link className="btn btn--primary" to="/cv">View CV</Link>
            <Link className="btn btn--ghost" to="/projects">See projects</Link>
          </div>
        </nav>
      </div>
    </main>
  )
}

export default Home
