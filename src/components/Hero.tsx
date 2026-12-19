import { ArrowDown, Github, Linkedin, Mail } from 'lucide-react'
import { portfolio } from '../data/portfolio'
import { LandingMountain } from './LandingMountain'

export function Hero({ renderLandscape = true }: { renderLandscape?: boolean }) {
  const { shortName, role, github, linkedin, email } = portfolio.person
  return (
    <section className="studio-hero" id="top" aria-labelledby="hero-title">
      {renderLandscape ? <LandingMountain className="hero-landscape" /> : <div className="hero-landscape" aria-hidden="true" />}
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
