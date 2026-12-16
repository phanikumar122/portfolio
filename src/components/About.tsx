import { ArrowUpRight } from 'lucide-react'
import { MountainLake } from './MountainLake'
import { portfolio } from '../data/portfolio'
import { Toolkit } from './Toolkit'

export function About() {
  return (
    <section className="studio-about section-padding" id="about" aria-labelledby="about-title">
      <div className="section-shell">
        <div className="about-introduction">
          <div className="about-copy">
            <h2 className="studio-heading" id="about-title">About me.</h2>
            <p className="about-lead">I’m Phani, a Computer Science undergraduate building web apps for students and educators.</p>
            <p>I helped build Mentora’s assignment and attendance tools. For Syllabus AI, I designed a planner that turns course outlines into editable study plans.</p>
            <div className="about-links">
              <a href={portfolio.person.github} target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={16} aria-hidden="true" /></a>
              <a href={portfolio.person.linkedin} target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight size={16} aria-hidden="true" /></a>
              <a href={portfolio.person.resumeUrl} target="_blank" rel="noreferrer">Résumé <ArrowUpRight size={16} aria-hidden="true" /></a>
            </div>
          </div>
          <MountainLake />
        </div>
        <Toolkit />
      </div>
    </section>
  )
}
