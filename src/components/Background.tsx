import { ArrowUpRight } from 'lucide-react'
import { portfolio } from '../data/portfolio'

export function Background() {
  return (
    <section className="studio-background section-shell section-padding" id="background" aria-labelledby="background-title">
      <div className="background-heading"><p className="section-eyebrow">03 / Background</p><h2 className="studio-heading" id="background-title">Background.</h2></div>
      <div className="background-grid">
        <div className="background-education" id="education">
          <h3>Education</h3>
          <p className="education-subject">Computer Science</p>
          <p>{portfolio.education.institution}</p>
          <span className="background-note">Undergraduate</span>
        </div>
        <div className="background-credentials" id="credentials">
          <h3>Certifications</h3>
          <ul className="credential-list">
            {portfolio.credentials.map(credential => (
              <li key={credential.url}>
                <div><h4>{credential.title}</h4><p>{credential.issuer}</p></div>
                <a href={credential.url} target="_blank" rel="noreferrer" aria-label={'Verify ' + credential.title}>Verify <ArrowUpRight size={15} aria-hidden="true" /></a>
              </li>
            ))}
          </ul>
        </div>
        <div className="background-awards" id="achievements">
          <h3>Awards</h3>
          {portfolio.achievements.map(award => (
            <div className="award-entry" key={award.url}>
              <h4>{award.title}</h4><p>{award.subtitle}</p>
              <a href={award.url} target="_blank" rel="noreferrer" aria-label={award.subtitle + ' certificate'}>View certificate <ArrowUpRight size={15} aria-hidden="true" /></a>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
