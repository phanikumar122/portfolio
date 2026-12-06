import { ArrowUpRight, ExternalLink, Github } from 'lucide-react'
import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import type { Project } from '../data/portfolio'
import { portfolio } from '../data/portfolio'
import { ProjectVisual } from './ProjectVisual'

const loadProjectDialog = () => import('./ProjectDialog').then(module => ({ default: module.ProjectDialog }))
const ProjectDialog = lazy(loadProjectDialog)
const filters = ['All projects', 'Web applications', 'Data & AI', 'Hardware'] as const
type Filter = typeof filters[number]
const featuredIds = ['mentora', 'syllabus-ai', 'docviewer']
const categories: Record<string, string> = { mentora: 'Full-stack platform', transport: 'Data & machine learning', goodfind: 'Commerce frontend', docviewer: 'Browser tools', rehabilitation: 'Connected hardware', 'syllabus-ai': 'Applied AI', skilltern: 'Web application' }
const summaries: Record<string, string> = {
  mentora: 'One workspace for students, teachers and administrators.',
  'syllabus-ai': 'Plan topics. Track progress. Add AI when you need it.',
  docviewer: 'Open, organize and convert documents locally.',
  transport: 'Passenger-demand modelling across bus, rail and air.',
  goodfind: 'A demo storefront for sustainable products.',
  rehabilitation: 'Bluetooth-connected hand rehabilitation prototype.',
  skilltern: 'Rule-based internship matching.',
}
const projectStatus: Record<string, string> = {
  mentora: 'Account required',
  'syllabus-ai': 'AI & sync need configured services',
  docviewer: 'Office features need local engine',
  transport: 'Coursework · Not operational',
  goodfind: 'Demo · Simulated checkout',
  rehabilitation: 'Prototype · Not clinically validated',
  skilltern: 'Source unavailable · Described capabilities',
}

function matches(project: Project, filter: Filter) {
  if (filter === 'All projects') return true
  if (filter === 'Hardware') return project.id === 'rehabilitation'
  if (filter === 'Data & AI') return ['transport', 'syllabus-ai'].includes(project.id)
  return !['transport', 'syllabus-ai', 'rehabilitation'].includes(project.id)
}

function ProjectPreview({ project, onOpen }: { project: Project; onOpen: () => void }) {
  const image = project.images?.[0]
  const [failed, setFailed] = useState(false)
  return (
    <figure className="featured-project-preview">
      <button type="button" className="project-preview-surface" onClick={onOpen} aria-label={'Preview ' + project.title} onPointerEnter={() => { void loadProjectDialog() }} onFocus={() => { void loadProjectDialog() }}>
        {image && !failed
          ? <img src={image.src} alt={image.alt} width={1440} height={900} loading="lazy" decoding="async" onError={() => setFailed(true)} />
          : <ProjectVisual type={project.visual} />}
        <span className="project-preview-open" aria-hidden="true"><ArrowUpRight size={20} /></span>
      </button>
      <figcaption>{image && !failed ? 'Product screenshot · Sign-in' : 'Workflow concept · Not a screenshot'}</figcaption>
    </figure>
  )
}

export function ProjectShowcase() {
  const [filter, setFilter] = useState<Filter>('All projects')
  const [linkedProject, setLinkedProject] = useState<{ id: string } | null>(null)
  const [selected, setSelected] = useState<Project | null>(null)
  const close = useCallback(() => setSelected(null), [])
  const projects = portfolio.projects.filter(project => matches(project, filter))
  const featured = featuredIds.flatMap(id => projects.filter(project => project.id === id))
  const more = projects.filter(project => !featuredIds.includes(project.id))

  useEffect(() => {
    const reveal = (hash: string) => {
      if (!hash.startsWith('#project-')) return
      const id = hash.slice('#project-'.length)
      if (!portfolio.projects.some(project => project.id === id)) return
      setFilter('All projects')
      setLinkedProject({ id })
    }
    const handleHash = () => reveal(window.location.hash)
    const handleProjectLink = (event: MouseEvent) => {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return
      const link = event.target instanceof Element ? event.target.closest('a[href^="#project-"]') : null
      const href = link?.getAttribute('href')
      if (href) reveal(href)
    }
    window.addEventListener('hashchange', handleHash)
    document.addEventListener('click', handleProjectLink)
    handleHash()
    return () => { window.removeEventListener('hashchange', handleHash); document.removeEventListener('click', handleProjectLink) }
  }, [])
  useEffect(() => {
    if (!linkedProject) return
    const frame = requestAnimationFrame(() => {
      const card = document.getElementById('project-' + linkedProject.id)
      card?.focus({ preventScroll: true })
      card?.scrollIntoView({ block: 'start', behavior: 'auto' })
      setLinkedProject(null)
    })
    return () => cancelAnimationFrame(frame)
  }, [linkedProject])

  const actions = (project: Project) => (
    <div className="studio-project-actions">
      <button type="button" onPointerEnter={() => { void loadProjectDialog() }} onFocus={() => { void loadProjectDialog() }} onClick={() => setSelected(project)} aria-label={'View ' + project.title + ' case study'}>View case study <ArrowUpRight size={16} aria-hidden="true" /></button>
      {project.github && <a href={project.github} target="_blank" rel="noreferrer" aria-label={project.title + ' code'}><Github size={15} aria-hidden="true" /> Code</a>}
      {project.live && <a href={project.live} target="_blank" rel="noreferrer" aria-label={project.title + ' demo'}><ExternalLink size={15} aria-hidden="true" /> Live demo</a>}
    </div>
  )

  return (
    <section className="studio-work section-shell section-padding" id="work" aria-labelledby="work-title">
      <div className="section-heading-row">
        <div><p className="section-eyebrow">01 / Work</p><h2 className="studio-heading" id="work-title">Selected work.</h2></div>
        <div className="studio-project-toolbar">
          <div className="studio-project-filters" role="group" aria-label="Filter projects">
            {filters.map(item => <button type="button" key={item} aria-pressed={filter === item} onClick={() => setFilter(item)}>{item}</button>)}
          </div>
          <p className="studio-project-count" role="status">Showing {projects.length} {projects.length === 1 ? 'project' : 'projects'}</p>
        </div>
      </div>
      <div className="featured-projects">
        {featured.map((project, index) => (
          <article key={project.id} id={'project-' + project.id} tabIndex={-1} className="featured-project" aria-labelledby={'project-title-' + project.id}>
            <div className="featured-project-copy">
              <p className="project-meta"><span>{String(index + 1).padStart(2, '0')}</span>{categories[project.id]}</p>
              <h3 id={'project-title-' + project.id}>{project.title}</h3>
              <p className="project-description">{summaries[project.id]}</p>
              <p className="project-role">{project.role}</p>
              {actions(project)}
              <p className="project-caveat">{projectStatus[project.id]}</p>
            </div>
            <ProjectPreview project={project} onOpen={() => setSelected(project)} />
          </article>
        ))}
      </div>
      {more.length > 0 && (
        <div className="more-projects" id="more-work">
          <div className="more-projects-heading"><h3>More projects</h3></div>
          <div className="project-directory">
            {more.map(project => (
              <article key={project.id} id={'project-' + project.id} tabIndex={-1} className="directory-project" aria-labelledby={'project-title-' + project.id}>
                <div className="directory-project-copy">
                  <p className="project-meta">{categories[project.id]} <span>{project.role}</span></p>
                  <h4 id={'project-title-' + project.id}>{project.title}</h4>
                  <p>{summaries[project.id]}</p>
                  <p className="project-caveat">{projectStatus[project.id]}</p>
                </div>
                {actions(project)}
              </article>
            ))}
          </div>
        </div>
      )}
      {selected && <Suspense fallback={<p role="status">Loading project details…</p>}><ProjectDialog project={selected} onClose={close} /></Suspense>}
    </section>
  )
}
