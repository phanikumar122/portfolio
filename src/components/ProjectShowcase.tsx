import { ArrowRight, ExternalLink, Maximize2 } from 'lucide-react'
import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import type { Project } from '../data/portfolio'
import { portfolio } from '../data/portfolio'
import { ProjectVisual } from './ProjectVisual'

const loadProjectDialog = () => import('./ProjectDialog').then(module => ({ default: module.ProjectDialog }))
const ProjectDialog = lazy(loadProjectDialog)
const filters = ['All projects', 'Web applications', 'Data & AI', 'Hardware'] as const
type Filter = typeof filters[number]
const featuredIds = ['mentora', 'transport', 'goodfind']
const categories: Record<string, string> = { mentora: 'Full-stack platform', transport: 'Data & machine learning', goodfind: 'Commerce frontend', docviewer: 'Browser tools', rehabilitation: 'Connected hardware', 'syllabus-ai': 'Applied AI', skilltern: 'Web application' }
const projectStatus: Record<string, string> = {
  'syllabus-ai': 'AI & sync need configured services',
  docviewer: 'Office features need local engine',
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
      <button type="button" className="project-preview-surface" onClick={onOpen} aria-haspopup="dialog" aria-label={'Preview ' + project.title} onPointerEnter={() => { void loadProjectDialog() }} onFocus={() => { void loadProjectDialog() }}>
        {image && !failed
          ? <img src={image.src} alt={image.alt} width={1440} height={900} loading="lazy" decoding="async" onError={() => setFailed(true)} />
          : <ProjectVisual type={project.visual} />}
        <span className="project-preview-open" aria-hidden="true"><Maximize2 size={16} /></span>
      </button>
      <figcaption>{image && !failed ? image.caption : 'Workflow illustration. The project screenshot is unavailable.'}</figcaption>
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
      <button type="button" onPointerEnter={() => { void loadProjectDialog() }} onFocus={() => { void loadProjectDialog() }} onClick={() => setSelected(project)} aria-haspopup="dialog">
        Read case study<span className="sr-only"> for {project.title}</span> <ArrowRight size={16} aria-hidden="true" />
      </button>
      {project.live && <a href={project.live} target="_blank" rel="noreferrer">Live demo<span className="sr-only"> for {project.title}</span> <ExternalLink size={15} aria-hidden="true" /></a>}
      {project.github && <a href={project.github} target="_blank" rel="noreferrer">Source code<span className="sr-only"> for {project.title}</span></a>}
    </div>
  )

  return (
    <section className="studio-work section-shell section-padding" id="work" tabIndex={-1} aria-labelledby="work-title">
      <div className="section-heading-row">
        <h2 className="studio-heading" id="work-title">Selected work<sup aria-hidden="true">({String(projects.length).padStart(2, '0')})</sup></h2>
        <div className="studio-project-toolbar">
          <div className="studio-project-filters" role="group" aria-label="Filter projects">
            {filters.map(item => <button type="button" key={item} aria-pressed={filter === item} onClick={() => setFilter(item)}>{item}</button>)}
          </div>
          <label className="studio-project-select">
            Category
            <select value={filter} onChange={event => setFilter(filters[event.currentTarget.selectedIndex] ?? 'All projects')}>
              {filters.map(item => <option key={item}>{item}</option>)}
            </select>
          </label>
          <p className="sr-only" role="status">{projects.length} {projects.length === 1 ? 'project' : 'projects'}</p>
        </div>
      </div>
      <div className="featured-projects">
        {featured.map(project => (
          <article key={project.id} id={'project-' + project.id} tabIndex={-1} className="featured-project" aria-labelledby={'project-title-' + project.id}>
            <header className="featured-project-heading">
              <p className="project-meta"><span aria-hidden="true">0{featuredIds.indexOf(project.id) + 1} / </span>{categories[project.id]}</p>
              <h3 id={'project-title-' + project.id}>{project.title}</h3>
            </header>
            <ProjectPreview project={project} onOpen={() => setSelected(project)} />
            <div className="featured-project-details">
              <dl className="project-facts">
                <div><dt>Problem</dt><dd>{project.problem}</dd></div>
                <div><dt>My role</dt><dd>{project.role}</dd></div>
                <div><dt>Outcome</dt><dd>{project.outcome}</dd></div>
              </dl>
              {actions(project)}
            </div>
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
                  <p>{project.description}</p>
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
