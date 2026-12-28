import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { mountCinematicMotion } from './cinematicMotion'

gsap.registerPlugin(ScrollTrigger)

function mountLandscapes(root: HTMLElement) {
  const hero = root.querySelector<HTMLElement>('.studio-hero')
  const heroLandscape = root.querySelector<HTMLElement>('.hero-landscape')
  const pan = root.querySelector<HTMLElement>('.hero-pan')
  const journey = root.querySelector<HTMLElement>('.journey-backdrop')
  const contact = root.querySelector<HTMLElement>('.studio-contact')
  const closing = root.querySelector('.closing-landscape')
  if (hero && heroLandscape && pan && journey) {
    const crossfade = gsap.timeline({
      defaults: { ease: 'none', duration: 1 },
      scrollTrigger: {
        trigger: hero, start: 0, end: () => hero.offsetHeight, scrub: true, invalidateOnRefresh: true,
      },
    })
    // Hold the print in viewport coordinates while the text scrolls past it.
    crossfade.fromTo(pan, { y: 0 }, { y: () => hero.offsetHeight }, 0)
      .fromTo(journey, { opacity: 0 }, { opacity: 1, duration: .36, ease: 'sine.inOut' }, .02)
      .fromTo(heroLandscape, { opacity: 1 }, { opacity: 0, duration: .44, ease: 'sine.inOut' }, .1)
  }

  if (closing && contact) {
    gsap.to(closing.querySelector('.flock'), {
      xPercent: 48, yPercent: -18, ease: 'none',
      scrollTrigger: { trigger: contact, start: 'top bottom', end: 'max', scrub: true },
    })
  }
}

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
      mountLandscapes(root)
      const desktop = window.matchMedia('(min-width: 701px)').matches
      const finePointer = window.matchMedia('(pointer: fine)').matches
      const releaseCinematic = mountCinematicMotion(root, desktop, finePointer)
      return releaseCinematic
    }, root)
  }
  let observer: ResizeObserver | undefined
  let journeyObserver: IntersectionObserver | undefined
  let releaseAlpine: (() => void) | undefined
  let releaseJourney: (() => void) | undefined
  const dispose = () => {
    cancelled = true
    cancelAnimationFrame(refreshFrame)
    observer?.disconnect()
    journeyObserver?.disconnect()
    releaseAlpine?.()
    releaseJourney?.()
    root.removeEventListener('toggle', refresh, true)
    window.removeEventListener('resize', refresh)
    media.revert()
  }
  try {
    installMotion()
    if (window.WebGL2RenderingContext) {
      void import('./alpineMotion').then(({ mountAlpineMotion }) => {
        if (!cancelled) releaseAlpine = mountAlpineMotion(root)
      }).catch(error => console.warn('Keeping the static mountain artwork.', error))
      const work = root.querySelector('#work')
      const loadJourney = () => {
        void import('./journeyMotion').then(({ mountJourneyMotion }) => {
          if (!cancelled) releaseJourney = mountJourneyMotion(root)
        }).catch(error => console.warn('Keeping the static alpine backdrop.', error))
      }
      if (work && 'IntersectionObserver' in window) {
        journeyObserver = new IntersectionObserver(entries => {
          if (!entries.some(entry => entry.isIntersecting)) return
          journeyObserver?.disconnect()
          loadJourney()
        }, { rootMargin: '1200px 0px' })
        journeyObserver.observe(work)
      } else loadJourney()
    }
    // Refresh on reflow, not on every lazy image load during a smooth scroll.
    observer = new ResizeObserver(refresh)
    observer.observe(root)
    root.addEventListener('toggle', refresh, true)
    window.addEventListener('resize', refresh)
    void document.fonts.ready.then(() => { if (!cancelled) refresh() })
    refresh()
  } catch (error) { dispose(); throw error }
  return dispose
}
