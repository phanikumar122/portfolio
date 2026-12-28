import { MathUtils, PerspectiveCamera, Scene, Vector2, WebGLRenderer } from 'three'
import { createLake, createRidges } from './alpineScenes'
import { lakePixelRatio } from './lakeSurface'

const clamp = (value: number) => MathUtils.clamp(value, 0, 1)

// Each view renders only while visible. Keep idle water at a lower frame rate.
function mountView(canvas: HTMLCanvasElement, hero: boolean) {
  const context = canvas.getContext('webgl2', { alpha: true, antialias: !hero, powerPreference: 'low-power' })
  if (!context) return
  const renderer = new WebGLRenderer({ canvas, context, alpha: true })
  const scene = new Scene()
  const camera = new PerspectiveCamera(MathUtils.radToDeg(2 * Math.atan(.5)), 1, .1, 12)
  const area = canvas.closest<HTMLElement>(hero ? '.studio-hero' : '.project-navigator')!
  const animateHero = hero && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const pointer = new Vector2()
  const target = new Vector2()
  let progress = 0
  let travelHeight = 1
  let visible = false
  let frame = 0
  let idleTimer = 0
  let last = 0
  let rippleStart = -Infinity
  let dirty = true
  let disposed = false
  let failed = false

  function schedule() {
    window.clearTimeout(idleTimer)
    if (!frame && visible && !disposed && !failed && !document.hidden && !context!.isContextLost()) {
      frame = requestAnimationFrame(render)
    }
  }
  const view = hero ? createLake(scene, area, schedule) : createRidges(scene)
  renderer.debug.onShaderError = () => { failed = true }

  function render(now: number) {
    frame = 0
    if (!visible || document.hidden || failed) return
    if (dirty) {
      const width = canvas.clientWidth
      const height = canvas.clientHeight
      if (!width || !height) return
      if (hero) travelHeight = area.offsetHeight
      const ratio = hero ? lakePixelRatio(width, height) : Math.min(devicePixelRatio, 2, Math.sqrt(1450000 / (width * height)))
      renderer.setSize(Math.round(width * ratio), Math.round(height * ratio), false)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      dirty = false
    }
    const goal = hero ? clamp(window.scrollY / travelHeight) : Number(area.style.getPropertyValue('--progress'))
    const dt = last ? Math.min(.05, (now - last) / 1000) : 1 / 60
    last = now
    const ready = canvas.hasAttribute('data-ready')
    progress = ready ? MathUtils.damp(progress, goal, 13, dt) : goal
    pointer.lerp(target, 1 - Math.exp(-9 * dt))
    if (Math.abs(progress - goal) <= .0001) progress = goal
    if (pointer.distanceToSquared(target) <= .000001) pointer.copy(target)
    const age = (now - rippleStart) / 1000
    if (view.draw(camera, progress, pointer, Math.min(age, 1.6), now)) {
      renderer.render(scene, camera)
      if (!ready && !failed && !context!.isContextLost()) canvas.dataset.ready = ''
    }
    if (progress !== goal || !pointer.equals(target) || age < 1.6) schedule()
    else if (animateHero) idleTimer = window.setTimeout(schedule, 32)
    else last = 0
  }

  function point(event: PointerEvent) {
    if (!visible || failed) return
    const rect = canvas.getBoundingClientRect()
    const x = clamp((event.clientX - rect.left) / rect.width)
    const y = clamp(1 - (event.clientY - rect.top) / rect.height)
    target.set(x * 2 - 1, y * 2 - 1)
    if (hero && y < .24 && (event.type === 'pointerdown' || event.timeStamp - rippleStart > 850)) {
      rippleStart = performance.now()
      view.drop?.set(x, Math.min(.16, y))
    }
    schedule()
  }
  function reset() { target.set(0, 0); schedule() }
  function resize() { dirty = true; schedule() }
  function fallback() { delete canvas.dataset.ready }
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    last = 0
    schedule()
  })
  const sizing = new ResizeObserver(resize)
  sizing.observe(canvas)
  if (hero) sizing.observe(area)
  visibility.observe(canvas)
  const changes = new MutationObserver(schedule)
  if (hero) window.addEventListener('scroll', schedule, { passive: true })
  else changes.observe(area, { attributeFilter: ['style'] })
  area.addEventListener('pointermove', point, { passive: true })
  area.addEventListener('pointerdown', point, { passive: true })
  area.addEventListener('pointerleave', reset)
  area.addEventListener('pointercancel', reset)
  document.addEventListener('visibilitychange', schedule)
  canvas.addEventListener('webglcontextlost', fallback)
  canvas.addEventListener('webglcontextrestored', resize)

  return () => {
    disposed = true
    window.clearTimeout(idleTimer)
    cancelAnimationFrame(frame)
    visibility.disconnect()
    sizing.disconnect()
    changes.disconnect()
    window.removeEventListener('scroll', schedule)
    area.removeEventListener('pointermove', point)
    area.removeEventListener('pointerdown', point)
    area.removeEventListener('pointerleave', reset)
    area.removeEventListener('pointercancel', reset)
    document.removeEventListener('visibilitychange', schedule)
    canvas.removeEventListener('webglcontextlost', fallback)
    canvas.removeEventListener('webglcontextrestored', resize)
    fallback()
    view.dispose()
    renderer.dispose()
  }
}

export function mountAlpineMotion(root: HTMLElement) {
  const releases: Array<() => void> = []
  for (const canvas of root.querySelectorAll<HTMLCanvasElement>('.alpine-view')) {
    try {
      const release = mountView(canvas, !!canvas.closest('.hero-landscape'))
      if (release) releases.push(release)
    } catch (error) { console.warn('Keeping static landscape.', error) }
  }
  return () => releases.forEach(release => release())
}
