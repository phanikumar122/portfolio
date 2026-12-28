import { gsap } from 'gsap'

/** Scroll-linked depth for the work, profile and contact sections. The hero keeps its existing motion. */
export function mountCinematicMotion(root: HTMLElement, desktop: boolean, finePointer: boolean) {
  const listen: Array<() => void> = []
  const scrub = desktop ? .65 : .45
  const reveal = (target: Element | null, trigger: Element | null, start = 'top 92%', end = 'top 48%') => {
    if (!target || !trigger) return
    gsap.fromTo(target, { y: desktop ? 42 : 24, rotationX: desktop ? 7 : 0, autoAlpha: .18 }, {
      y: 0, rotationX: 0, autoAlpha: 1, ease: 'none',
      scrollTrigger: { trigger, start, end, scrub },
    })
  }

  const work = root.querySelector<HTMLElement>('#work')
  if (work) {
    reveal(work.querySelector('.section-heading-row'), work, 'top 100%', 'top 84%')
    root.querySelectorAll<HTMLElement>('#work .featured-project, #work .directory-project').forEach((article, index) => {
      const cover = article.querySelector('.project-print')
      const copy = article.querySelector('.featured-project-heading, .directory-project-copy')
      const details = article.querySelector('.featured-project-details, .studio-project-actions')
      reveal(cover, article, 'top 94%', 'top 48%')
      reveal(copy, article, 'top 91%', 'top 45%')
      reveal(details, article, 'top 86%', 'top 40%')
      if (cover) gsap.fromTo(cover, { rotationY: desktop ? (index % 2 ? 8 : -8) : 0, scale: .96 }, {
        rotationY: 0, scale: 1, ease: 'none',
        scrollTrigger: { trigger: article, start: 'top 94%', end: 'top 42%', scrub },
      })
    })
  }

  const about = root.querySelector<HTMLElement>('#about')
  if (about) {
    reveal(about.querySelector('.about-copy'), about, 'top 88%', 'top 44%')
    reveal(about.querySelector('.mountain-lake'), about, 'top 90%', 'top 38%')
    root.querySelectorAll<HTMLElement>('#about .capabilities-heading, #about .capability').forEach((item, index) => {
      reveal(item, item, 'top 94%', 'top 48%')
      if (index > 0) gsap.fromTo(item.querySelectorAll('.technology-item'), { y: 18, autoAlpha: .25 }, {
        y: 0, autoAlpha: 1, stagger: .035, ease: 'none',
        scrollTrigger: { trigger: item, start: 'top 88%', end: 'top 48%', scrub },
      })
    })
  }

  const background = root.querySelector<HTMLElement>('#background')
  if (background) {
    reveal(background.querySelector('.background-heading'), background, 'top 88%', 'top 44%')
    root.querySelectorAll<HTMLElement>('#background .background-education, #background .background-credentials, #background .award-entry').forEach(item => {
      reveal(item, item, 'top 94%', 'top 46%')
    })
    root.querySelectorAll<HTMLElement>('#background .award-seal').forEach(seal => {
      gsap.fromTo(seal, { rotation: -12, scale: .82 }, {
        rotation: 0, scale: 1, ease: 'none',
        scrollTrigger: { trigger: seal, start: 'top 92%', end: 'top 48%', scrub },
      })
    })
  }

  const contact = root.querySelector<HTMLElement>('#contact')
  if (contact) {
    reveal(contact.querySelector('.studio-contact-intro'), contact, 'top 88%', 'top 42%')
    reveal(contact.querySelector('.studio-contact-form-wrap'), contact, 'top 94%', 'top 48%')
  }

  if (finePointer && desktop) {
    root.querySelectorAll<HTMLElement>('#work .project-print, #background .award-entry, #about .mountain-lake').forEach(surface => {
      const layer = surface.querySelector('.project-depth, .award-art, .lake-scene')
      if (!layer) return
      const xTo = gsap.quickTo(layer, 'rotationX', { duration: .7, ease: 'power3.out' })
      const yTo = gsap.quickTo(layer, 'rotationY', { duration: .7, ease: 'power3.out' })
      let box: DOMRect | undefined
      const enter = () => { box = surface.getBoundingClientRect() }
      const move = (event: PointerEvent) => {
        if (!box || event.pointerType !== 'mouse' || document.body.matches('.dialog-is-open, .menu-is-open')) return
        xTo(((event.clientY - box.top) / box.height - .5) * -5)
        yTo(((event.clientX - box.left) / box.width - .5) * 7)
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
    })
  }
  return () => listen.forEach(remove => remove())
}
