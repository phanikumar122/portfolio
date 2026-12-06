import * as THREE from 'three'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { bladePoint } from './heroKnotGeometry'
import { motionPhase } from './irisScrollMotion'
import { createStudioRenderer, fitRenderer } from './renderQuality'

gsap.registerPlugin(ScrollTrigger)

/** Layered contour sheets: a camera study driven by native scroll, not autoplay. */
export function mountScrollBackdrop(canvas: HTMLCanvasElement, onContextLost: () => void) {
  const renderer = createStudioRenderer(canvas)
  const geometries: THREE.BufferGeometry[] = []
  const materials: THREE.Material[] = []
  let cleanup: (() => void) | undefined
  const disposeResources = () => {
    geometries.forEach(geometry => geometry.dispose())
    materials.forEach(material => material.dispose())
    renderer.dispose()
    renderer.forceContextLoss()
  }
  try {
    const tokens = getComputedStyle(canvas)
    const forest = new THREE.Color(tokens.getPropertyValue('--forest').trim())
    const ink = new THREE.Color(tokens.getPropertyValue('--charcoal').trim())
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(38, 1, .1, 30)
    camera.position.z = 8
    const contours = new THREE.Group()
    scene.add(contours)
    for (let layer = 0; layer < 3; layer++) {
      const material = new THREE.LineBasicMaterial({ color: layer === 1 ? ink : forest, transparent: true, opacity: layer === 1 ? .16 : .26, depthWrite: false })
      materials.push(material)
      const sheet = new THREE.Group()
      for (let line = 0; line < 16; line++) {
        const points: THREE.Vector3[] = []
        for (let step = 0; step <= 100; step++) {
          const u = step / 100
          const phase = u * Math.PI * 1.6 + layer * .6
          points.push(new THREE.Vector3(
            Math.sin(phase) * (1.1 + layer * .25) + (line - 7.5) * .13,
            (u - .5) * 9,
            Math.cos(phase) * .65 + layer * -.6 + (line - 7.5) * .018,
          ))
        }
        const geometry = new THREE.BufferGeometry().setFromPoints(points)
        geometries.push(geometry)
        sheet.add(new THREE.Line(geometry, material))
      }
      sheet.rotation.z = -.16 + layer * .22
      contours.add(sheet)
    }
    // Echo the iris geometry, not unrelated particles: thin petal outlines at the edges.
    const petalMaterial = new THREE.LineBasicMaterial({ color: forest, transparent: true, opacity: .2, depthWrite: false })
    materials.push(petalMaterial)
    const petalPoints: THREE.Vector3[] = []
    for (let step = 0; step <= 32; step++) petalPoints.push(new THREE.Vector3(...bladePoint(step / 32, -1)))
    for (let step = 32; step >= 0; step--) petalPoints.push(new THREE.Vector3(...bladePoint(step / 32, 1)))
    const petalGeometry = new THREE.BufferGeometry().setFromPoints(petalPoints)
    geometries.push(petalGeometry)
    const petals = Array.from({ length: 9 }, (_, index) => {
      const petal = new THREE.LineLoop(petalGeometry, petalMaterial)
      petal.rotation.set(.4 + index * .28, index * .72, index * .5)
      scene.add(petal)
      return petal
    })
    let disposed = false
    let contextLost = false
    let frame = 0
    const state = { progress: 0 }
    const draw = () => {
      if (disposed || contextLost || document.hidden) return
      const compact = canvas.clientWidth <= 680
      const progress = state.progress
      contours.position.set(compact ? 1.1 : 2.4, progress * .8, 0)
      contours.rotation.set(progress * .28, -.3 + progress * .9, -.08 + progress * .22)
      contours.children.forEach((sheet, index) => {
        sheet.rotation.z = -.16 + index * .22 + Math.sin(progress * Math.PI * 2 + index) * .14
        sheet.position.x = Math.sin(progress * Math.PI * 3 + index * .6) * .24
      })
      petalMaterial.opacity = motionPhase(progress, .015, .13) * (compact ? .12 : .22)
      petals.forEach((petal, index) => {
        const side = index % 2 ? -1 : 1
        const phase = progress * Math.PI * 2 + index * .82
        petal.position.set(side * (compact ? 2 : 4.4) + Math.cos(phase) * .4, Math.sin(phase) * 3.2, -1 - index % 3)
        petal.rotation.set(.4 + index * .28 + progress * .7, index * .72 + progress * 1.4, index * .5 - progress * .9)
        petal.scale.setScalar((compact ? .55 : .8) + (index % 3) * .15)
      })
      camera.position.x = progress * -.22
      renderer.render(scene, camera)
    }
    const requestDraw = () => {
      if (frame || disposed || contextLost || document.hidden) return
      frame = requestAnimationFrame(() => { frame = 0; draw() })
    }
    const root = canvas.closest('.site-shell') ?? document.documentElement
    const tween = gsap.to(state, {
      progress: 1, ease: 'none', onUpdate: requestDraw,
      scrollTrigger: { trigger: root, start: 'top top', end: 'bottom bottom', scrub: .65, invalidateOnRefresh: true },
    })
    const resize = () => {
      if (disposed || contextLost) return
      const { width, height } = canvas.getBoundingClientRect()
      if (!width || !height) return
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      fitRenderer(renderer, width, height, true)
      requestDraw()
    }
    const visibility = () => {
      if (document.hidden) { cancelAnimationFrame(frame); frame = 0 }
      else requestDraw()
    }
    const lost = (event: Event) => {
      event.preventDefault()
      contextLost = true
      tween.scrollTrigger?.disable(false)
      tween.pause()
      cancelAnimationFrame(frame)
      frame = 0
      onContextLost()
    }
    const observer = new ResizeObserver(resize)
    cleanup = () => {
      if (disposed) return
      disposed = true
      cancelAnimationFrame(frame)
      observer.disconnect()
      tween.scrollTrigger?.kill()
      tween.kill()
      document.removeEventListener('visibilitychange', visibility)
      canvas.removeEventListener('webglcontextlost', lost)
      disposeResources()
    }
    observer.observe(canvas)
    document.addEventListener('visibilitychange', visibility)
    canvas.addEventListener('webglcontextlost', lost)
    resize()
    return cleanup
  } catch (error) {
    if (cleanup) cleanup()
    else disposeResources()
    throw error
  }
}
