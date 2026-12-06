import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export function mountPageScrollMotion(root: HTMLElement) {
  let media = gsap.matchMedia()
  let cancelled = false
  let refreshFrame = 0
  const refresh = () => {
    cancelAnimationFrame(refreshFrame)
    refreshFrame = requestAnimationFrame(() => { if (!cancelled) ScrollTrigger.refresh() })
  }
  const installMotion = () => {
    media.add({ desktop: '(min-width: 901px)', mobile: '(max-width: 900px)', reduced: '(prefers-reduced-motion: reduce)' }, context => {
      if (context.conditions?.reduced) return
      const desktop = context.conditions?.desktop
      root.querySelectorAll<HTMLElement>('.featured-project-preview').forEach(preview => {
        gsap.fromTo(preview,
          { rotationX: desktop ? 8 : 3, rotationY: desktop ? -5 : 0, y: desktop ? 34 : 16, transformPerspective: 1200, transformOrigin: '50% 50%' },
          { rotationX: desktop ? -4 : -2, rotationY: desktop ? 3 : 0, y: desktop ? -24 : -10, ease: 'none',
            scrollTrigger: { trigger: preview.closest('article'), start: 'top bottom', end: 'bottom top', scrub: .6, invalidateOnRefresh: true } })
      })
      root.querySelectorAll<HTMLElement>('.background-heading, .capabilities-heading').forEach(heading => {
        gsap.fromTo(heading, { y: 16 }, { y: -8, ease: 'none',
          scrollTrigger: { trigger: heading, start: 'top bottom', end: 'bottom top', scrub: .5 } })
      })
    }, root)
  }
  let observer: ResizeObserver | undefined
  let projectsObserver: MutationObserver | undefined
  const dispose = () => {
    cancelled = true
    cancelAnimationFrame(refreshFrame)
    observer?.disconnect()
    projectsObserver?.disconnect()
    root.removeEventListener('load', refresh, true)
    root.removeEventListener('toggle', refresh, true)
    window.removeEventListener('resize', refresh)
    media.revert()
  }
  try {
    installMotion()
    // Category filtering replaces previews. Rebuild only this owned animation context.
    const projects = root.querySelector('.featured-projects')
    if (projects) {
      projectsObserver = new MutationObserver(() => {
        if (cancelled) return
        media.revert()
        media = gsap.matchMedia()
        installMotion()
        refresh()
      })
      projectsObserver.observe(projects, { childList: true })
    }
    // Filtering, disclosure, images, fonts and mobile reflow can change layout.
    observer = new ResizeObserver(refresh)
    observer.observe(root)
    root.addEventListener('load', refresh, true)
    root.addEventListener('toggle', refresh, true)
    window.addEventListener('resize', refresh)
    void document.fonts.ready.then(() => { if (!cancelled) refresh() })
    refresh()
  } catch (error) { dispose(); throw error }
  return dispose
}
