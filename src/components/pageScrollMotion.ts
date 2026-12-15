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
      const contours = root.querySelectorAll('.contour')
      if (contours.length) {
        gsap.fromTo(contours, { yPercent: -12 }, {
          yPercent: 12, rotation: 36, ease: 'none',
          scrollTrigger: { trigger: root, start: 'top top', end: 'max', scrub: .65 },
        })
      }
      // Pause decorative loops when their section leaves the viewport.
      root.querySelectorAll<HTMLElement>('.landscape').forEach(scene => {
        ScrollTrigger.create({
          trigger: scene, start: 'top bottom',
          end: () => 'bottom ' + ((root.querySelector('header')?.offsetHeight ?? 0) + 1),
          toggleClass: 'in-view',
        })
      })
      root.querySelectorAll<HTMLImageElement>('.project-preview-surface > img').forEach(image => {
        gsap.fromTo(image,
          { rotationX: desktop ? 2 : 0, rotationY: desktop ? -1 : 0, y: desktop ? 4 : 2, transformPerspective: 1200 },
          { rotationX: desktop ? -1 : 0, rotationY: desktop ? 1 : 0, y: desktop ? -4 : -2, ease: 'none',
            scrollTrigger: { trigger: image.closest('article'), start: 'top bottom', end: 'bottom top', scrub: .6, invalidateOnRefresh: true } })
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
      projectsObserver.observe(projects, { childList: true, subtree: true })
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
