import { ArrowDown, Github, Linkedin, Mail } from 'lucide-react'
import { portfolio } from '../data/portfolio'
import { LandingMountain } from './LandingMountain'

export function Hero() {
  const { shortName, role, github, linkedin, email } = portfolio.person
  return (
    <section className="studio-hero" id="top" aria-labelledby="hero-title">
      <LandingMountain />
      <div className="hero-intro section-shell">
        <p className="hero-role">{role}</p>
        <h1 id="hero-title" aria-label={shortName}>
          {shortName.split(' ').map((word, line) => (
            <span className="hero-word-clip" key={word} aria-hidden="true">
              <span className="hero-word">
                {Array.from(word, (letter, i) => (
                  <span key={i} style={{ animationDelay: `${line * 155 + i * 38}ms` }}>{letter}</span>
                ))}
              </span>
            </span>
          ))}
        </h1>
        <p className="hero-statement">I build campus messaging apps and AI study planners for students.</p>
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
    </section>
  )
}
