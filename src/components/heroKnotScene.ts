import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { bladeCount, createBladeGeometry } from './heroKnotGeometry'
import { irisComposition, irisPetalPose } from './irisScrollMotion'
import { createStudioRenderer, fitRenderer } from './renderQuality'

gsap.registerPlugin(ScrollTrigger)

export interface KnotScene {
  setRunning: (running: boolean) => void
  rotate: (x: number, y: number) => void
  reset: () => void
  dispose: () => void
}

/** One continuous iris: hero sculpture → expanding petals → peripheral page scenery. */
export function mountKnotScene(canvas: HTMLCanvasElement, onContextLost: () => void): KnotScene {
  const stage = canvas.closest<HTMLElement>('.hero-knot-stage')
  const hero = canvas.closest('section')
  const root = canvas.closest('.site-shell')
  if (!stage || !hero || !root) throw new Error('The iris requires its hero stage and page root.')
  const renderer = createStudioRenderer(canvas)
  const geometries: THREE.BufferGeometry[] = []
  const materials: THREE.Material[] = []
  let environment: THREE.WebGLRenderTarget | undefined
  let cleanup: (() => void) | undefined
  const disposeResources = () => {
    geometries.forEach(geometry => geometry.dispose())
    materials.forEach(material => material.dispose())
    environment?.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
  }
  try {
    const tokens = getComputedStyle(canvas)
    const paper = new THREE.Color(tokens.getPropertyValue('--ivory').trim())
    const ink = new THREE.Color(tokens.getPropertyValue('--charcoal').trim())
    const forest = new THREE.Color(tokens.getPropertyValue('--forest').trim())
    const scene = new THREE.Scene()
    const studio = new RoomEnvironment()
    const pmrem = new THREE.PMREMGenerator(renderer)
    try { environment = pmrem.fromScene(studio, .04, .1, 100) }
    finally { studio.dispose(); pmrem.dispose() }
    scene.environment = environment.texture
    scene.environmentIntensity = .85
    const camera = new THREE.PerspectiveCamera(33, 1, .1, 30)
    camera.position.set(0, 0, 7.8)
    const sculpture = new THREE.Group()
    scene.add(sculpture)

    const data = createBladeGeometry(64)
    const geometry = new THREE.BufferGeometry()
    geometries.push(geometry)
    geometry.setAttribute('position', new THREE.BufferAttribute(data.positions, 3))
    geometry.setIndex(data.indices)
    geometry.computeVertexNormals()
    const ceramic = new THREE.MeshPhysicalMaterial({ color: paper, roughness: .24, metalness: .14, clearcoat: .85, clearcoatRoughness: .2 })
    const enamel = new THREE.MeshPhysicalMaterial({ color: forest, roughness: .22, metalness: .38, clearcoat: 1, clearcoatRoughness: .15 })
    const graphite = new THREE.MeshPhysicalMaterial({ color: ink, roughness: .25, metalness: .6, clearcoat: .5 })
    materials.push(ceramic, enamel, graphite)
    const vanes = Array.from({ length: bladeCount }, (_, index) => {
      const pivot = new THREE.Group()
      const mesh = new THREE.Mesh(geometry, index % 7 < 2 ? enamel : ceramic)
      pivot.add(mesh)
      sculpture.add(pivot)
      return { pivot, mesh, index }
    })
    const coreGeometry = new THREE.SphereGeometry(.31, 32, 24)
    geometries.push(coreGeometry)
    const core = new THREE.Mesh(coreGeometry, graphite)
    sculpture.add(core)
    const collarGeometry = new THREE.TorusGeometry(.55, .028, 12, 64)
    geometries.push(collarGeometry)
    const collars = [-1, 1].map(direction => {
      const collar = new THREE.Mesh(collarGeometry, graphite)
      collar.rotation.x = Math.PI / 2
      sculpture.add(collar)
      return { collar, direction }
    })
    scene.add(new THREE.HemisphereLight(paper, forest, 1.3))
    const key = new THREE.DirectionalLight(paper, 3.4)
    key.position.set(-3, 5, 5)
    const rim = new THREE.DirectionalLight(paper, 2.5)
    rim.position.set(4, 1, -3)
    const fill = new THREE.DirectionalLight(paper, .7)
    fill.position.set(0, -4, 2)
    scene.add(key, rim, fill)

    let running = false
    let disposed = false
    let contextLost = false
    let frame = 0
    let lastTime = 0
    let yaw = -.25
    let pitch = .65
    let targetYaw = yaw
    let targetPitch = pitch
    let pointerX = 0
    let pointerY = 0
    let hoverX = 0
    let hoverY = 0
    let bloom = 0
    let page = 0
    let scroll = window.scrollY
    let dragging: { id: number; x: number; y: number } | null = null
    const scrollState = { bloom: 0, page: 0, scroll: window.scrollY }
    const layout = { width: 1, height: 1, centerX: 0, centerY: 0, stageSize: 1, compact: false }
    const canRender = () => !disposed && !contextLost && running && !document.hidden
    const wake = () => {
      if (!frame && canRender()) frame = requestAnimationFrame(tick)
    }
    const draw = () => {
      const composition = irisComposition(bloom, page, layout.compact)
      vanes.forEach(({ pivot, mesh, index }) => {
        const pose = irisPetalPose(index, bloom, page)
        pivot.position.set(pose.x, pose.y, pose.z)
        pivot.rotation.y = pose.yaw
        mesh.rotation.set(pose.roll, 0, pose.tilt)
        mesh.scale.setScalar(pose.scale)
      })
      collars.forEach(({ collar, direction }) => {
        collar.position.y = direction * (.93 + bloom * .2)
        collar.scale.setScalar(Math.max(.001, composition.coreScale))
        collar.visible = composition.coreScale > .01
      })
      core.scale.setScalar(Math.max(.001, composition.coreScale))
      core.visible = composition.coreScale > .01
      sculpture.rotation.set(pitch + hoverY + bloom * .3, yaw + hoverX - bloom * .75 + page * .9, -.12 + bloom * .18)
      // Match the original hero's square viewport, then glide towards the page edge.
      const viewHeight = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z
      const viewWidth = viewHeight * camera.aspect
      const cx = THREE.MathUtils.lerp(layout.centerX, layout.width * composition.centerX, composition.settle)
      const cy = THREE.MathUtils.lerp(layout.centerY - scroll, layout.height * composition.centerY, composition.settle)
      sculpture.position.set((cx / layout.width - .5) * viewWidth, (.5 - cy / layout.height) * viewHeight, 0)
      sculpture.scale.setScalar(layout.stageSize / layout.height * composition.scale)
      canvas.style.opacity = String(composition.opacity)
      renderer.render(scene, camera)
    }
    const tick = (time: number) => {
      frame = 0
      if (!canRender()) { lastTime = 0; return }
      const dt = lastTime ? Math.min((time - lastTime) / 1000, .05) : 1 / 60
      lastTime = time
      const blend = 1 - Math.exp(-dt * 12)
      yaw += (targetYaw - yaw) * blend
      pitch += (targetPitch - pitch) * blend
      hoverX += (pointerX - hoverX) * blend
      hoverY += (pointerY - hoverY) * blend
      bloom += (scrollState.bloom - bloom) * blend
      page += (scrollState.page - page) * blend
      scroll += (scrollState.scroll - scroll) * blend
      draw()
      const unsettled = Math.max(Math.abs(targetYaw - yaw), Math.abs(targetPitch - pitch), Math.abs(pointerX - hoverX), Math.abs(pointerY - hoverY), Math.abs(scrollState.bloom - bloom), Math.abs(scrollState.page - page), Math.abs(scrollState.scroll - scroll) / layout.height) > .0001
      if (unsettled) wake()
      else lastTime = 0
    }
    const pageTrigger = ScrollTrigger.create({
      id: 'iris-page', trigger: root, start: 'top top', end: 'bottom bottom',
      onUpdate: self => { scrollState.page = self.progress; scrollState.scroll = self.scroll(); wake() },
      onRefresh: self => { scrollState.page = self.progress; scrollState.scroll = self.scroll(); wake() },
    })
    const bloomTrigger = ScrollTrigger.create({
      id: 'iris-bloom', trigger: stage, start: 'clamp(top 72%)',
      end: () => `+=${layout.compact ? Math.max(stage.clientHeight * 1.4, window.innerHeight * .9) : Math.max(hero.clientHeight * .95, window.innerHeight * .8)}`,
      onUpdate: self => { scrollState.bloom = self.progress; wake() },
      onRefresh: self => { scrollState.bloom = self.progress; wake() },
    })
    pageTrigger.disable(false)
    bloomTrigger.disable(false)
    const stop = () => { cancelAnimationFrame(frame); frame = 0; lastTime = 0 }
    const resize = () => {
      if (disposed || contextLost) return
      const { width, height } = canvas.getBoundingClientRect()
      const rect = stage.getBoundingClientRect()
      if (!width || !height || !rect.height) return
      Object.assign(layout, { width, height, centerX: rect.left + rect.width / 2, centerY: rect.top + window.scrollY + rect.height / 2, stageSize: rect.height, compact: width <= 680 })
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      fitRenderer(renderer, width, height, true)
      if (!document.hidden) draw()
      wake()
    }
    const rotate = (x: number, y: number) => {
      if (!running) return
      targetYaw += x
      targetPitch = THREE.MathUtils.clamp(targetPitch + y, -.9, 1.3)
      wake()
    }
    const move = (event: PointerEvent) => {
      if (!running) return
      if (dragging?.id === event.pointerId) {
        rotate((event.clientX - dragging.x) * .008, (event.clientY - dragging.y) * .006)
        dragging.x = event.clientX
        dragging.y = event.clientY
        return
      }
      if (event.pointerType === 'touch') return
      const rect = stage.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      pointerX = ((event.clientX - rect.left) / rect.width - .5) * .25
      pointerY = ((event.clientY - rect.top) / rect.height - .5) * .16
      wake()
    }
    const down = (event: PointerEvent) => {
      // Touch is reserved for native page scrolling, never captured for rotation.
      if (!running || event.pointerType === 'touch' || event.button !== 0 || !event.isPrimary) return
      dragging = { id: event.pointerId, x: event.clientX, y: event.clientY }
      stage.setPointerCapture(event.pointerId)
      stage.classList.add('is-dragging')
      stage.focus({ preventScroll: true })
    }
    const release = () => {
      const id = dragging?.id
      dragging = null
      if (id !== undefined && stage.hasPointerCapture(id)) stage.releasePointerCapture(id)
      stage.classList.remove('is-dragging')
    }
    const leave = () => { pointerX = 0; pointerY = 0; wake() }
    const visibility = () => {
      if (document.hidden) { stop(); release(); leave() }
      else wake()
    }
    const lost = (event: Event) => {
      event.preventDefault()
      contextLost = true
      pageTrigger.disable(false)
      bloomTrigger.disable(false)
      stop()
      onContextLost()
    }
    const resizeObserver = new ResizeObserver(resize)
    const interactionObserver = new IntersectionObserver(entries => {
      if (!entries[0]?.isIntersecting) { release(); leave() }
    })
    cleanup = () => {
      if (disposed) return
      disposed = true
      stop()
      release()
      pageTrigger.kill()
      bloomTrigger.kill()
      resizeObserver.disconnect()
      interactionObserver.disconnect()
      document.removeEventListener('visibilitychange', visibility)
      stage.removeEventListener('pointermove', move)
      stage.removeEventListener('pointerdown', down)
      stage.removeEventListener('pointerup', release)
      stage.removeEventListener('pointercancel', release)
      stage.removeEventListener('lostpointercapture', release)
      stage.removeEventListener('pointerleave', leave)
      canvas.removeEventListener('webglcontextlost', lost)
      canvas.style.removeProperty('opacity')
      disposeResources()
    }
    resizeObserver.observe(canvas)
    resizeObserver.observe(stage)
    interactionObserver.observe(stage)
    document.addEventListener('visibilitychange', visibility)
    stage.addEventListener('pointermove', move)
    stage.addEventListener('pointerdown', down)
    stage.addEventListener('pointerup', release)
    stage.addEventListener('pointercancel', release)
    stage.addEventListener('lostpointercapture', release)
    stage.addEventListener('pointerleave', leave)
    canvas.addEventListener('webglcontextlost', lost)
    resize()
    return {
      setRunning(value) {
        running = value
        if (value && !contextLost) {
          pageTrigger.enable()
          bloomTrigger.enable()
          pageTrigger.refresh()
          bloomTrigger.refresh()
          scrollState.page = pageTrigger.progress
          scrollState.bloom = bloomTrigger.progress
          scrollState.scroll = window.scrollY
          // Deep links and restored scroll positions must not flash a closed hero.
          bloom = scrollState.bloom
          page = scrollState.page
          scroll = scrollState.scroll
          resize()
          wake()
        } else {
          pageTrigger.disable(false)
          bloomTrigger.disable(false)
          stop(); release(); leave()
        }
      },
      rotate,
      reset() { targetYaw = -.25; targetPitch = .65; leave(); wake() },
      dispose: cleanup,
    }
  } catch (error) {
    if (cleanup) cleanup()
    else disposeResources()
    throw error
  }
}
