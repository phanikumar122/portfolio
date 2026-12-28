import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

function mountLandscapes(root: HTMLElement) {
  const hero = root.querySelector<HTMLElement>('.studio-hero')
  if (hero) {
    const header = root.querySelector('header')
    // A direct scrub keeps refraction and ripples reversible, with no inertia after scroll.
    const opening = gsap.timeline({
      defaults: { ease: 'none', duration: 1 },
      scrollTrigger: {
        trigger: hero, start: () => `top ${header?.offsetHeight ?? 0}`,
        end: () => `bottom ${header?.offsetHeight ?? 0}`, scrub: true,
      },
    })
    opening
      .to('.hero-sun', { yPercent: 86, duration: .66 }, 0)
      .to('.hero-terrain', { yPercent: 5, duration: .44, ease: 'sine.out' }, 0)
      .to('.hero-terrain', { yPercent: -5, duration: .48, ease: 'sine.inOut' }, .44)
      .to('.refracted-light', { xPercent: 135, duration: .73 }, 0)
      .to('.hero-landscape .flock', { xPercent: 42, yPercent: -12, duration: .65 }, 0)
      .to('.hero-landscape .mist', { xPercent: 12 }, 0)
      .to('.water-ripples', { x: 12, y: -1.5, duration: .125, repeat: 7, yoyo: true, ease: 'sine.inOut' }, 0)
      .to('.water-light', { xPercent: -8, scaleY: 1.28, opacity: .95 }, 0)
      .to('.water-fade', { yPercent: -86, duration: .48, ease: 'sine.inOut' }, .42)
  }

  const closing = root.querySelector('.closing-landscape')
  if (closing) {
    const sunset = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: closing, start: 'top bottom', end: 'bottom bottom', scrub: true },
    })
    sunset
      .to('.closing-sun', { yPercent: 32 }, 0)
      .fromTo('.closing-terrain', { yPercent: 9 }, { yPercent: 0 }, 0)
      .to('.closing-landscape .flock', { xPercent: 28, yPercent: -10 }, 0)
      .to('.closing-landscape .mist', { xPercent: -8 }, 0)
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
    }, root)
  }
  let observer: ResizeObserver | undefined
  const dispose = () => {
    cancelled = true
    cancelAnimationFrame(refreshFrame)
    observer?.disconnect()
    root.removeEventListener('toggle', refresh, true)
    window.removeEventListener('resize', refresh)
    media.revert()
  }
  try {
    installMotion()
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
