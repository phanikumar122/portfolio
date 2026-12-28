import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { Project } from '../data/portfolio'

export function ProjectNavigator({ projects }: { projects: Project[] }) {
  const rail = useRef<HTMLDivElement>(null)
  const [selection, setCurrent] = useState(0)
  const last = projects.length - 1
  const current = Math.min(selection, last)
  const list = projects.map(project => project.id).join(',')

  useEffect(() => {
    const bar = rail.current
    const section = bar?.closest('section')
    if (!bar || !section) return
    const cards = Array.from(section.querySelectorAll('article'))
    const previews = cards.map(card => card.querySelector<HTMLElement>('.project-print')!)
    setCurrent(0)
    bar.style.setProperty('--progress', '0')
    let frame = 0
    const update = () => {
      frame = 0
      const bounds = section.getBoundingClientRect()
      if (!bounds.height || bounds.top > window.innerHeight || bounds.bottom < 0) return
      const top = bar.getBoundingClientRect().bottom
      const height = window.innerHeight - top
      const starts = cards.map(card => card.getBoundingClientRect().top - top)
      const images = previews.map(preview => preview.getBoundingClientRect())
      // Interpolate between article tops, not equal page slices: the directory rows are shorter.
      const next = starts.findIndex(start => start > 1)
      let position = last
      if (next === 0) position = 0
      if (next > 0) position = Math.max(0, next - starts[next] / (starts[next] - starts[next - 1]))
      setCurrent(Math.round(position))
      const progress = `${last ? position / last : 0}`
      if (bar.style.getPropertyValue('--progress') !== progress) bar.style.setProperty('--progress', progress)
      images.forEach((image, index) => {
        if (image.bottom < 0 || image.top > window.innerHeight) return
        const progress = (window.innerHeight - image.top) / (height + image.height)
        previews[index].style.setProperty('--pass', String(Math.max(0, Math.min(1, progress))))
      })
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedule)
    observer?.observe(section)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    update()
    return () => {
      observer?.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [last, list])

  const jump = (index: number, dragging = false) => {
    const project = projects[index]
    if (!project) return
    setCurrent(index)
    document.getElementById(`project-${project.id}`)?.scrollIntoView({ block: 'start', behavior: dragging ? 'instant' : 'auto' })
  }

  return (
    <div className="project-navigator" ref={rail} role="group" aria-label="Project navigation">
      <span className="project-position" aria-hidden="true">
        {String(current + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}
      </span>
      <span className="project-current" title={projects[current].title}>{projects[current].title}</span>
      <div className="project-track">
        <canvas className="alpine-view" aria-hidden="true" />
        <div className="project-stops" aria-hidden="true">
          {projects.map(project => <span key={project.id} />)}
        </div>
        <input type="range" min={0} max={last} value={current} disabled={!last}
          aria-label="Browse projects" aria-valuetext={`${current + 1} of ${projects.length}: ${projects[current].title}`}
          onChange={event => jump(event.currentTarget.valueAsNumber, true)} />
      </div>
      {last > 0 && <div className="project-steps">
        <button type="button" aria-label="Previous project" title="Previous project" disabled={current === 0}
          onClick={() => jump(current - 1)}><ChevronLeft size={20} aria-hidden="true" /></button>
        <button type="button" aria-label="Next project" title="Next project" disabled={current === last}
          onClick={() => jump(current + 1)}><ChevronRight size={20} aria-hidden="true" /></button>
      </div>}
    </div>
  )
}
