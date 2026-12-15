import { ArrowRight, ArrowUpRight, ExternalLink, Github, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import type { MouseEvent } from 'react'
import { createPortal } from 'react-dom'
import type { Project } from '../data/portfolio'
import { ProjectGallery } from './ProjectGallery'

interface ProjectDialogProps {
  project: Project | null
  onClose: () => void
}

export function ProjectDialog({ project, onClose }: ProjectDialogProps) {
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const focusAfterClose = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!project) return
    focusAfterClose.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    closeButtonRef.current?.focus()
    const page = document.getElementById('root')
    const wasInert = page?.hasAttribute('inert')
    page?.setAttribute('inert', '')

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
        return
      }
      if (event.key !== 'Tab' || !dialogRef.current) return
      const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], summary, [tabindex]:not([tabindex="-1"])'))
        .filter(element => !element.closest('details:not([open])') || element.tagName === 'SUMMARY')
      if (!focusable.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    document.body.classList.add('dialog-is-open')
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.classList.remove('dialog-is-open')
      if (!wasInert) page?.removeAttribute('inert')
      focusAfterClose.current?.focus({ preventScroll: true })
    }
  }, [project, onClose])

  if (!project) return null

  const followContactLink = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    focusAfterClose.current = document.getElementById('contact')
    onClose()
  }

  return createPortal(
    <div className="studio-project-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <div className="studio-project-dialog" role="dialog" aria-modal="true" aria-labelledby="project-dialog-title" aria-describedby="project-dialog-description" ref={dialogRef}>
        <div className="studio-project-dialog-top">
          <h2 id="project-dialog-title">{project.title}</h2>
          <button ref={closeButtonRef} type="button" className="studio-dialog-close" aria-label="Close project details" onClick={onClose}><X size={20} aria-hidden="true" /></button>
        </div>
        <div className="studio-project-dialog-grid">
          <div className="studio-project-dialog-visual"><ProjectGallery key={project.id} project={project} /></div>
          <div className="studio-project-dialog-copy">
            <p id="project-dialog-description" className="studio-description">{project.description}</p>
            <div className="studio-project-dialog-block"><h3>Problem</h3><p>{project.problem}</p></div>
            {project.role && <div className="studio-project-dialog-block"><h3>My role</h3><p>{project.role}</p></div>}
            <div className="studio-project-dialog-block"><h3>Outcome</h3><p>{project.outcome}</p></div>
            <div className="studio-project-dialog-block"><h3>Built with</h3><ul className="studio-project-stack">{project.stack.map(item => <li key={item}>{item}</li>)}</ul></div>
            <div className="studio-project-dialog-block"><h3>Features</h3><ul>{project.features.map(feature => <li key={feature}>{feature}</li>)}</ul></div>
            <details className="project-detail-disclosure">
              <summary>Engineering notes</summary>
              <div className="studio-project-dialog-block"><h3>Focus</h3><p>{project.focus}</p></div>
              {project.decision && <div className="studio-project-dialog-block"><h3>Decision</h3><p>{project.decision}</p></div>}
              {project.lesson && <div className="studio-project-dialog-block"><h3>Takeaway</h3><p>{project.lesson}</p></div>}
            </details>
            <div className="studio-project-dialog-block"><h3>Evidence & limitations</h3><p>{project.evidence}</p>{project.evidenceUrl && <a className="studio-text-link" href={project.evidenceUrl} target="_blank" rel="noreferrer">Review source <ArrowUpRight size={14} aria-hidden="true" /></a>}</div>
            <footer className="studio-project-dialog-actions">
              {project.live && <a className="studio-text-link" href={project.live} target="_blank" rel="noreferrer">Live demo <ExternalLink size={15} aria-hidden="true" /></a>}
              {project.github && <a className="studio-text-link" href={project.github} target="_blank" rel="noreferrer">View code <Github size={15} aria-hidden="true" /></a>}
              <a className="studio-button studio-button--primary" href="#contact" onClick={followContactLink}>Contact Phani <ArrowRight size={16} aria-hidden="true" /></a>
            </footer>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}
