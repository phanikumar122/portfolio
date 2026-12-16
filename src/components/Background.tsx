import { ArrowUpRight } from 'lucide-react'
import { portfolio } from '../data/portfolio'

function AwardSeal({ first }: { first: boolean }) {
  return <svg className="award-seal" viewBox="0 0 160 190" fill="none" aria-hidden="true" focusable="false">
    <g className="award-ribbons" stroke="var(--charcoal)" strokeWidth="2">
      <path d="m43 100-10 72 26-12 19 21 10-69" fill="var(--vermilion)" />
      <path d="m80 112 16 69 17-21 28 8-21-70" fill="var(--vermilion)" />
      <path d="m55 125-5 29m56-29 7 27" stroke="var(--ivory)" />
    </g>
    <circle cx="80" cy="70" r="62" fill={first ? '#edcf8e' : '#c8d1cc'} stroke="var(--charcoal)" strokeWidth="2" />
    <circle cx="80" cy="70" r="53" stroke="var(--charcoal)" strokeDasharray="1 5" strokeWidth="2" />
    <circle cx="80" cy="70" r="43" fill="var(--ivory)" stroke="var(--charcoal)" />
    <path d="m80 19 2 5 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1Z" fill="var(--charcoal)" />
    <text x="80" y="87" textAnchor="middle" fill="var(--charcoal)" fontFamily="var(--poster)" fontSize="49">{first ? '1' : '2'}</text>
    <path d="m51 96 9 8 20 4 20-4 9-8" stroke="var(--charcoal)" />
  </svg>
}

export function Background() {
  return (
    <section className="studio-background section-shell section-padding" id="background" aria-labelledby="background-title">
      <div className="background-heading"><h2 className="studio-heading" id="background-title">Background.</h2></div>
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
          <div className="awards-heading"><div><p className="section-eyebrow">Recognition</p><h3>Awards</h3></div><p>A little recognition.<br />A lot of building.</p></div>
          <div className="awards-list">
          {[...portfolio.achievements].sort((a, b) => a.mark.localeCompare(b.mark)).map(award => (
            <div className="award-entry" key={award.url} data-place={award.mark}>
              <div className="award-art"><AwardSeal first={award.mark === '01'} /></div>
              <div className="award-copy"><p className="award-category">{award.mark === '01' ? 'Hackathon' : 'Innovation'}</p><h4>{award.title}</h4><p>{award.subtitle}</p>
                <a href={award.url} target="_blank" rel="noreferrer" aria-label={award.subtitle + ' certificate'}>View certificate <ArrowUpRight size={17} aria-hidden="true" /></a>
              </div>
              <span className="award-edition" aria-hidden="true">{award.mark} / Recognition</span>
            </div>
          ))}
          </div>
        </div>
      </div>
    </section>
  )
}
