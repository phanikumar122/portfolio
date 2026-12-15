import { ArrowDown, Github, Linkedin, Mail } from 'lucide-react'
import { portfolio } from '../data/portfolio'
import landscape from '../assets/range.webp'
import mobileLandscape from '../assets/range-mobile.webp'
import { Flock } from './Flock'

export function Hero() {
  const { shortName, role, github, linkedin, email } = portfolio.person
  return (
    <section className="studio-hero" id="top" aria-labelledby="hero-title">
      <div className="hero-landscape landscape" aria-hidden="true">
        <picture>
          <source media="(max-width: 700px)" srcSet={mobileLandscape} />
          <img src={landscape} alt="" width="2160" height="1050" />
        </picture>
        <div className="mist" />
        <div className="mist mist-low" />
        <Flock />
      </div>
      <div className="hero-intro section-shell">
        <p className="hero-role">{role}</p>
        <h1 id="hero-title">{shortName}</h1>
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
    </section>
  )
}
