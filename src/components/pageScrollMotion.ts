import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { mountCinematicMotion } from './cinematicMotion'

gsap.registerPlugin(ScrollTrigger)

export function mountPageScrollMotion(root: HTMLElement) {
  let media = gsap.matchMedia()
  let cancelled = false
  let refreshFrame = 0
  let introPlayed = false
  const refresh = () => {
    cancelAnimationFrame(refreshFrame)
    refreshFrame = requestAnimationFrame(() => { if (!cancelled) ScrollTrigger.refresh() })
  }
  const installMotion = () => {
    media.add({ motion: '(prefers-reduced-motion: no-preference)', desktop: '(min-width: 901px)', finePointer: '(hover: hover) and (pointer: fine)' }, context => {
      if (!context.conditions?.motion) return
      const removePointerMotion = mountCinematicMotion(root, !!context.conditions.desktop, !!context.conditions.finePointer)
      let removeParallax = () => {}
      if (!introPlayed) {
        introPlayed = true
        const intro = gsap.timeline({ defaults: { ease: 'power3.out', clearProps: 'all' } })
        intro.fromTo(root.querySelectorAll('.hero-word'), { yPercent: 110, rotationX: -65 }, {
          yPercent: 0, rotationX: 0, stagger: .15, duration: 1.35,
        }, .12).fromTo(root.querySelectorAll('.hero-role, .hero-statement, .hero-links, .hero-scene-note'), { y: 18, autoAlpha: 0 }, {
          y: 0, autoAlpha: 1, stagger: .12, duration: 1,
        }, .2)
      }
      // Short, one-time entrances keep long sections readable while adding a rhythm.
      root.querySelectorAll<HTMLElement>('.featured-project-heading, .featured-project-details, .directory-project-copy, .about-copy, .background-education, .credential-list li').forEach(element => {
        gsap.fromTo(element, { y: 26, autoAlpha: .25 }, {
          y: 0, autoAlpha: 1, duration: .75, ease: 'power2.out', clearProps: 'all',
          scrollTrigger: { trigger: element, start: 'top 94%', once: true },
        })
      })
      root.querySelectorAll<HTMLElement>('.award-seal').forEach(seal => {
        gsap.fromTo(seal, { rotation: -14, scale: .88 }, {
          rotation: 0, scale: 1, duration: 1, ease: 'back.out(1.3)', clearProps: 'all',
          scrollTrigger: { trigger: seal, start: 'top 92%', once: true },
        })
      })
      const progress = root.querySelector('.scroll-progress')
      if (progress) {
        gsap.fromTo(progress, { scaleX: 0 }, {
          scaleX: 1, ease: 'none',
          scrollTrigger: { trigger: root, start: 'top top', end: 'max', scrub: true },
        })
      }
      const contours = root.querySelectorAll('.contour')
      if (contours.length) {
        gsap.fromTo(contours, { yPercent: -6 }, {
          yPercent: 6, rotation: 14, ease: 'none',
          scrollTrigger: { trigger: root, start: 'top top', end: 'max', scrub: .65 },
        })
      }
      const mountain = root.querySelector<HTMLElement>('.site-mountain')
      if (mountain) {
        gsap.fromTo(mountain, { yPercent: -1, scale: 1.005 }, {
          yPercent: 3, scale: 1.035, ease: 'none',
          scrollTrigger: { trigger: root, start: 'top top', end: 'max', scrub: 1 },
        })
        gsap.fromTo(mountain.querySelector('.hero-sun'), { yPercent: 2 }, {
          yPercent: -8, ease: 'none',
          scrollTrigger: { trigger: root, start: 'top top', end: 'max', scrub: 1 },
        })
      }
      if (context.conditions.finePointer) {
        const camera = root.querySelector<HTMLElement>('.site-mountain .hero-camera')
        const westContour = root.querySelector<HTMLElement>('.contour-west')
        const eastContour = root.querySelector<HTMLElement>('.contour-east')
        const cameraX = camera && gsap.quickTo(camera, 'x', { duration: 1.2, ease: 'power3.out' })
        const cameraY = camera && gsap.quickTo(camera, 'y', { duration: 1.2, ease: 'power3.out' })
        const westX = westContour && gsap.quickTo(westContour, 'x', { duration: 1.6, ease: 'power3.out' })
        const westY = westContour && gsap.quickTo(westContour, 'y', { duration: 1.6, ease: 'power3.out' })
        const eastX = eastContour && gsap.quickTo(eastContour, 'x', { duration: 1.6, ease: 'power3.out' })
        const eastY = eastContour && gsap.quickTo(eastContour, 'y', { duration: 1.6, ease: 'power3.out' })
        const parallax = (event: PointerEvent) => {
          if (event.pointerType !== 'mouse' || document.body.matches('.dialog-is-open, .menu-is-open')) return
          const x = event.clientX / window.innerWidth - .5
          const y = event.clientY / window.innerHeight - .5
          cameraX?.(x * -7); cameraY?.(y * -5)
          westX?.(x * 7); westY?.(y * 5)
          eastX?.(x * -6); eastY?.(y * -4)
        }
        const resetParallax = () => {
          cameraX?.(0); cameraY?.(0)
          westX?.(0); westY?.(0)
          eastX?.(0); eastY?.(0)
        }
        window.addEventListener('pointermove', parallax, { passive: true })
        window.addEventListener('blur', resetParallax)
        root.addEventListener('pointerleave', resetParallax)
        removeParallax = () => {
          window.removeEventListener('pointermove', parallax)
          window.removeEventListener('blur', resetParallax)
          root.removeEventListener('pointerleave', resetParallax)
        }
      }
      // Pause decorative loops when their section leaves the viewport.
      root.querySelectorAll<HTMLElement>('.landscape').forEach(scene => {
        ScrollTrigger.create({
          trigger: scene, start: 'top bottom',
          end: () => 'bottom ' + ((root.querySelector('header')?.offsetHeight ?? 0) + 1),
          toggleClass: 'in-view',
        })
      })
      root.querySelectorAll<SVGCircleElement>('.print-sun').forEach(sun => {
        gsap.fromTo(sun, { y: 72 }, {
          y: 0, ease: 'power1.out',
          scrollTrigger: { trigger: sun.closest('button'), start: 'top bottom', end: 'center center', scrub: .45 },
        })
      })
      root.querySelectorAll<HTMLElement>('.background-heading, .capabilities-heading').forEach(heading => {
        gsap.fromTo(heading, { y: 16 }, { y: -8, ease: 'none',
          scrollTrigger: { trigger: heading, start: 'top bottom', end: 'bottom top', scrub: .5 } })
      })
      return () => { removePointerMotion(); removeParallax() }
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
    const lists = root.querySelectorAll('.featured-projects, .project-directory')
    if (lists.length) {
      projectsObserver = new MutationObserver(() => {
        if (cancelled) return
        media.revert()
        media = gsap.matchMedia()
        installMotion()
        refresh()
      })
      lists.forEach(list => projectsObserver?.observe(list, { childList: true }))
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
