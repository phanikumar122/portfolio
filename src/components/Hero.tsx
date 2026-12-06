import { ArrowDown, ArrowUpRight } from 'lucide-react'
import { portfolio } from '../data/portfolio'
import { HeroKnot } from './HeroKnot'

export function Hero() {
  return (
    <section className="studio-hero section-shell" id="top" aria-labelledby="hero-title">
      <div className="hero-intro">
        <p className="hero-role"><span>{portfolio.person.shortName}</span> / {portfolio.person.role}</p>
        <h1 id="hero-title">Interfaces.<br />Systems.<br /><em>Made to work.</em></h1>
        <p className="hero-statement">Full-stack · Cloud · Applied AI</p>
        <div className="hero-actions">
          <a className="studio-button studio-button--primary" href="#work">Explore my work <ArrowDown size={17} aria-hidden="true" /></a>
          <a className="hero-contact-link" href={portfolio.person.resumeUrl} target="_blank" rel="noreferrer">View résumé <ArrowUpRight size={17} aria-hidden="true" /></a>
        </div>
      </div>
      <HeroKnot />
      <div className="hero-footnote"><span>Phani Kumar / Portfolio</span><a href="#work">Scroll to explore <ArrowDown size={14} aria-hidden="true" /></a></div>
    </section>
  )
}
