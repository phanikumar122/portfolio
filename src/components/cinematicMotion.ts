import { gsap } from 'gsap'

/** Called inside the page's matchMedia context; its parent owns every tween. */
export function mountCinematicMotion(root: HTMLElement, desktop: boolean, finePointer: boolean) {
  const hero = root.querySelector<HTMLElement>('.studio-hero')
  const listen: Array<() => void> = []
  if (hero) {
    const scene = gsap.timeline({ scrollTrigger: {
      trigger: hero, start: 'top top', end: 'bottom top', scrub: .9,
    } })
    scene.to(hero.querySelector('.hero-terrain'), { y: desktop ? 105 : 38, scale: 1.09, ease: 'none' }, 0)
      .to(hero.querySelector('.hero-sun'), { y: desktop ? -85 : -24, scale: .9, ease: 'none' }, 0)
      .to(hero.querySelector('.flock-depth'), { x: desktop ? 90 : 25, y: -65, ease: 'none' }, 0)
      .to(hero.querySelector('.hero-foreground'), { y: -45, scale: 1.12, ease: 'none' }, 0)
      .to(hero.querySelector('.hero-intro'), { y: desktop ? -62 : -20, rotationX: desktop ? 5 : 0, ease: 'none' }, 0)
  }

  root.querySelectorAll<HTMLElement>('.section-heading-row h2, .capabilities-heading h3, .background-heading h2, .awards-heading h3').forEach(heading => {
    gsap.fromTo(heading, { y: 30, rotationX: -28, autoAlpha: .45 }, {
      y: 0, rotationX: 0, autoAlpha: 1, duration: 1.1, ease: 'power3.out', clearProps: 'all',
      scrollTrigger: { trigger: heading, start: 'clamp(top 94%)', once: true },
    })
  })

  root.querySelectorAll<HTMLElement>('.project-print').forEach((cover, index) => {
    gsap.fromTo(cover, {
      y: desktop ? 48 : 24, rotationY: desktop ? (index % 2 ? 9 : -9) : 0,
      rotationX: desktop ? 6 : 0, scale: .94,
    }, {
      y: 0, rotationY: 0, rotationX: 0, scale: 1, ease: 'none',
      scrollTrigger: { trigger: cover.closest('article'), start: 'clamp(top 95%)', end: 'top 34%', scrub: .7 },
    })
  })

  const lake = root.querySelector('.mountain-lake')
  if (lake) {
    gsap.fromTo(lake.querySelector('.lake-scene'), { rotationY: desktop ? -18 : -5, rotationX: 7, scale: .88 }, {
      rotationY: 6, rotationX: -3, scale: 1, ease: 'none',
      scrollTrigger: { trigger: lake, start: 'top bottom', end: 'bottom top', scrub: 1 },
    })
    gsap.fromTo(lake.querySelector('.lake-orbits'), { rotation: -22 }, {
      rotation: 35, ease: 'none', scrollTrigger: { trigger: lake, start: 'top bottom', end: 'bottom top', scrub: 1 },
    })
  }

  root.querySelectorAll<HTMLElement>('.capability').forEach(group => {
    gsap.fromTo(group.querySelectorAll('.technology-item'), { y: 30, rotationX: -32, autoAlpha: .35 }, {
      y: 0, rotationX: 0, autoAlpha: 1, stagger: .065, duration: .8, ease: 'power3.out', clearProps: 'all',
      scrollTrigger: { trigger: group, start: 'clamp(top 88%)', once: true },
    })
  })

  root.querySelectorAll<HTMLElement>('.award-entry').forEach((award, index) => {
    gsap.fromTo(award, { y: 42, rotationY: desktop ? (index ? -10 : 10) : 0, rotationX: 7, autoAlpha: .45 }, {
      y: 0, rotationY: 0, rotationX: 0, autoAlpha: 1, duration: 1.1, ease: 'power3.out', clearProps: 'all',
      scrollTrigger: { trigger: award, start: 'clamp(top 94%)', once: true },
    })
  })

  const contact = root.querySelector('.studio-contact')
  if (contact) {
    gsap.fromTo(contact.querySelector('.closing-sun'), { yPercent: 80, scale: .8 }, {
      yPercent: -10, scale: 1, ease: 'none',
      scrollTrigger: { trigger: contact, start: 'top bottom', end: 'clamp(top 14%)', scrub: .8 },
    })
    gsap.fromTo(contact.querySelector('.closing-terrain'), { y: 75, scale: 1.08 }, {
      y: 0, scale: 1, ease: 'none',
      scrollTrigger: { trigger: contact, start: 'top bottom', end: 'clamp(top 14%)', scrub: .8 },
    })
    gsap.fromTo(contact.querySelector('h2'), { y: 35, rotationX: -35, autoAlpha: .4 }, {
      y: 0, rotationX: 0, autoAlpha: 1, ease: 'power3.out', duration: 1.2, clearProps: 'all',
      scrollTrigger: { trigger: contact, start: 'clamp(top 85%)', once: true },
    })
  }

  // Reuse a pair of tweens for each pointer target instead of making one per event.
  if (finePointer && desktop) {
    const tilt = (surface: HTMLElement, layer: Element, amount: number) => {
      const xTo = gsap.quickTo(layer, 'rotationX', { duration: .8, ease: 'power3.out' })
      const yTo = gsap.quickTo(layer, 'rotationY', { duration: .8, ease: 'power3.out' })
      let box: DOMRect | undefined
      const enter = () => { box = surface.getBoundingClientRect() }
      const move = (event: PointerEvent) => {
        if (!box || event.pointerType !== 'mouse' || document.body.matches('.dialog-is-open, .menu-is-open')) return
        xTo(((event.clientY - box.top) / box.height - .5) * -amount)
        yTo(((event.clientX - box.left) / box.width - .5) * amount)
      }
      const reset = () => { xTo(0); yTo(0); box = undefined }
      surface.addEventListener('pointerenter', enter)
      surface.addEventListener('pointermove', move)
      surface.addEventListener('pointerleave', reset)
      surface.addEventListener('blur', reset)
      listen.push(() => {
        surface.removeEventListener('pointerenter', enter)
        surface.removeEventListener('pointermove', move)
        surface.removeEventListener('pointerleave', reset)
        surface.removeEventListener('blur', reset)
      })
    }
    if (hero) {
      const camera = hero.querySelector('.hero-camera')
      if (camera) tilt(hero, camera, 4)
    }
    root.querySelectorAll<HTMLElement>('.project-print').forEach(surface => {
      const layer = surface.querySelector('.project-depth')
      if (layer) tilt(surface, layer, 11)
    })
    root.querySelectorAll<HTMLElement>('.award-entry').forEach(surface => {
      const layer = surface.querySelector('.award-art')
      if (layer) tilt(surface, layer, 13)
    })
  }
  return () => listen.forEach(remove => remove())
}
