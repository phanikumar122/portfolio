import { ArrowUpRight } from 'lucide-react'
import { MountainLake } from './MountainLake'
import { portfolio } from '../data/portfolio'

const proof: Record<string, { id: string; label: string }> = {
  Build: { id: 'docviewer', label: 'docviewer' },
  Data: { id: 'transport', label: 'Transport demand' },
  'Cloud & DevOps': { id: 'mentora', label: 'Mentora' },
  'Agentic AI': { id: 'syllabus-ai', label: 'Syllabus AI' },
}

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
        <div className="capabilities" id="expertise">
          <div className="capabilities-heading"><h3>Toolkit</h3></div>
          <div className="capability-grid">
            {portfolio.skills.map(group => (
              <div className="capability" key={group.title}>
                <span className="capability-index" aria-hidden="true">{group.index}</span>
                <h4>{group.title === 'Agentic AI' ? 'Applied AI' : group.title}</h4>
                <ul aria-label={group.title + ' technologies'}>{group.skills.map(skill => <li key={skill}>{skill}</li>)}</ul>
                <a href={'#project-' + proof[group.title].id}>{proof[group.title].label} <ArrowUpRight size={15} aria-hidden="true" /></a>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
