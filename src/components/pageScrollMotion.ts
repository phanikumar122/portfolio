import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export function mountPageScrollMotion(root: HTMLElement) {
  const media = gsap.matchMedia()
  let cancelled = false
  let refreshFrame = 0
  const refresh = () => {
    cancelAnimationFrame(refreshFrame)
    refreshFrame = requestAnimationFrame(() => { if (!cancelled) ScrollTrigger.refresh() })
  }
  const installMotion = () => {
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const progress = root.querySelector('.scroll-progress')
      if (progress) {
        gsap.fromTo(progress, { scaleX: 0 }, {
          scaleX: 1, ease: 'none',
          scrollTrigger: { trigger: root, start: 'top top', end: 'max', scrub: true },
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
    }, root)
  }
  let observer: ResizeObserver | undefined
  const dispose = () => {
    cancelled = true
    cancelAnimationFrame(refreshFrame)
    observer?.disconnect()
    root.removeEventListener('load', refresh, true)
    root.removeEventListener('toggle', refresh, true)
    window.removeEventListener('resize', refresh)
    media.revert()
  }
  try {
    installMotion()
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
