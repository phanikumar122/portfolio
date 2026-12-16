import { ArrowUpRight } from 'lucide-react'
import { portfolio } from '../data/portfolio'
import { TechnologyIcon } from './TechnologyIcon'

const proof: Record<string, { id: string; label: string }> = {
  Build: { id: 'docviewer', label: 'docviewer' },
  Data: { id: 'transport', label: 'Transport demand' },
  'Cloud & DevOps': { id: 'mentora', label: 'Mentora' },
  'Agentic AI': { id: 'syllabus-ai', label: 'Syllabus AI' },
}

export function Toolkit() {
  return <div className="capabilities" id="expertise">
    <div className="capabilities-heading">
      <div><p className="section-eyebrow">Tools of the trade</p><h3>Toolkit</h3></div>
      <p>From the first interface<br />to the systems behind it.</p>
    </div>
    <div className="capability-grid">
      {portfolio.skills.map(group => <div className="capability" key={group.title}>
        <div className="capability-intro">
          <span className="capability-index" aria-hidden="true">{group.index} /</span>
          <h4>{group.title === 'Agentic AI' ? 'Applied AI' : group.title}</h4>
          <p>{group.description}</p>
          <a href={'#project-' + proof[group.title].id}>{proof[group.title].label} <ArrowUpRight size={16} aria-hidden="true" /></a>
        </div>
        <ul aria-label={group.title + ' technologies'}>
          {group.skills.map(skill => <li key={skill} className="technology-item">
            <span className="technology-icon-wrap"><TechnologyIcon name={skill} /></span><span>{skill}</span>
          </li>)}
        </ul>
      </div>)}
    </div>
  </div>
}
