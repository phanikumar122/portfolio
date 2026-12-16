import { ArrowDown, Github, Linkedin, Mail } from 'lucide-react'
import { portfolio } from '../data/portfolio'
import landscape from '../assets/range-depth.webp'
import mobileLandscape from '../assets/range-mobile-depth.webp'
import { Flock } from './Flock'

export function Hero() {
  const { shortName, role, github, linkedin, email } = portfolio.person
  return (
    <section className="studio-hero" id="top" aria-labelledby="hero-title">
      <div className="hero-landscape landscape" aria-hidden="true">
        <div className="hero-camera">
          <div className="hero-sun"><span className="sun-orbit" /></div>
          <picture className="hero-terrain">
            <source media="(max-width: 700px)" srcSet={mobileLandscape} />
            <img src={landscape} alt="" width="2160" height="1050" />
          </picture>
          <div className="hero-atmosphere" />
          <div className="mist" />
          <div className="mist mist-low" />
          <div className="flock-depth"><Flock /></div>
          <svg className="hero-foreground" viewBox="0 0 1600 240" preserveAspectRatio="none" focusable="false">
            <path d="M0 237Q150 223 252 234T490 219Q645 170 766 196T1021 151Q1220 93 1390 145L1600 69V240H0Z" fill="var(--charcoal)" opacity=".12" />
            <path d="M0 240H1600V173Q1480 151 1344 195T1110 205Q925 168 768 225T420 232Z" fill="var(--charcoal)" opacity=".3" />
          </svg>
        </div>
      </div>
      <div className="hero-intro section-shell">
        <p className="hero-role">{role}</p>
        <h1 id="hero-title">{shortName.split(' ').map((word, index) => <span className="hero-word-clip" key={word}><span className="hero-word" data-text={word}>{word}</span>{index === 0 ? ' ' : null}</span>)}</h1>
        <p className="hero-statement">I build full-stack applications, from campus messaging tools to AI-powered study planners.</p>
        <div className="hero-links">
          <a className="studio-button studio-button--primary hero-work-link" href="#work">
            View selected work <ArrowDown size={18} aria-hidden="true" />
          </a>
          <div className="hero-socials">
            <a href={github} target="_blank" rel="noreferrer" aria-label="GitHub"><Github /></a>
            <a href={linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><Linkedin /></a>
            <a href={`mailto:${email}`} aria-label="Email Phani"><Mail /></a>
          </div>
        </div>
      </div>
      <div className="hero-scene-note section-shell" aria-hidden="true"><span>01 / A place to begin</span><span className="scroll-cue">Scroll to explore <span /></span></div>
    </section>
  )
}
