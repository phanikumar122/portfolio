import { useEffect, useState } from 'react'

/** Keep a stable reading position in the viewport, including short final sections. */
export function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0] ? '#' + ids[0] : '')

  useEffect(() => {
    const sections = ids.map(id => document.getElementById(id))
      .filter((element): element is HTMLElement => Boolean(element))
    if (!sections.length) return

    const header = document.querySelector('header.studio-nav')
    let frame = 0
    const update = () => {
      frame = 0
      const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
      const headerHeight = header?.getBoundingClientRect().height ?? 0
      const readingLine = Math.max(window.innerHeight * .35, headerHeight + 1)
      const current = bottom ? sections.at(-1) : sections.reduce((previous, section) =>
        section.getBoundingClientRect().top <= readingLine ? section : previous)
      if (current) setActive('#' + current.id)
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update) }
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedule)
    sections.forEach(section => observer?.observe(section))
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    update()
    return () => {
      cancelAnimationFrame(frame)
      observer?.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [ids])

  return active
}
