import { MathUtils, Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Texture, Vector2, WebGLRenderer } from 'three'
import { lakePixelRatio, lakeSurface, sunlightX } from './lakeSurface'

// The two slopes share a shoreline. Move the crop inside the artwork, never the
// edges of the screen-sized plane. The image and shader output are both sRGB.
const landscape = `
  ${lakeSurface}
  uniform sampler2D artwork, trees, mist;
  uniform float span, summit, shore, openingHorizon, handoff;
  uniform vec2 pointer, forestSize, printSpan, openingSun;
  uniform float sunRadius;
  varying vec2 vUv;

  vec4 slope(float x, float y) {
    // Preserve fine rock detail where the print is downsized.
    vec4 rock = texture2D(artwork, vec2(x, y), -.35);
    rock.a *= (1.0 - smoothstep(.96, 1.0, y)) * smoothstep(.0, .06, x);
    return rock;
  }

  vec3 forest(vec3 view, vec2 uv, float density) {
    if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return view;
    vec4 pines = texture2D(trees, uv);
    return mix(view, pines.rgb, density * pines.a);
  }

  void main() {
    // The near ridge must stay registered until the hero fade completes.
    float reveal = smoothstep(.54, 1.0, handoff);
    float horizon = mix(openingHorizon, .22, reveal);
    float waterHeight = max(.001, horizon);
    float depth = max(0.0, 1.0 - vUv.y / waterHeight);
    float dusk = smoothstep(.43, 1.0, travel);
    float sunX = mix(openingSun.x, .73 - .009 * pointer.x, reveal) - .29 * travel;
    float sunY = mix(openingSun.y, .735 - .004 * pointer.y, reveal) - .31 * dusk;
    vec2 p = vUv;
    float reflection = 0.0, glint = 0.0;
    vec4 mirror = vec4(0.0);
    // Let the hero boat leave the viewport before its distant counterpart appears.
    float crossing = smoothstep(.66, 1.0, handoff);
    if (depth > 0.0) lake(p, depth, sunX, reflection, glint, mirror);
    float x = p.x;
    float y = p.y - horizon;
    vec2 light = vec2((x - sunX) * aspect, vUv.y - sunY);
    float radius = sunRadius;
    float distanceToSun = length(light) / radius;
    vec3 highSky = mix(vec3(.76, .9, .92), vec3(.31, .53, .62), dusk);
    vec3 lowSky = mix(vec3(.99, .98, .91), vec3(1.0, .76, .56), dusk);
    vec3 sky = mix(lowSky, highSky, smoothstep(.28, 1.05, vUv.y));
    vec3 amber = mix(vec3(.98, .32, .15), vec3(1.0, .72, .43), smoothstep(-radius, radius, light.y));
    sky = mix(sky, amber, .32 * exp(-distanceToSun));
    sky = mix(sky, amber, 1.0 - smoothstep(.985, 1.0, distanceToSun));

    // Frame each bank once for the viewport. Reserve the full pan, including
    // pointer drift, at the outer edge so scroll can only translate the crop.
    float farSpan = span * 1.32;
    float margin = .985 - summit;
    float farStart = min(.28, margin / farSpan - .005);
    float farPeak = farStart - .11 * (1.0 - reveal) + .06 * travel - pointer.x * .005;
    // Map the reflected portion separately so the lake never repeats its bottom row.
    float waterY = shore * clamp(p.y / waterHeight, 0.0, 1.0);
    vec4 farBank = slope(summit + (farPeak - x) * farSpan, y < 0.0 ? waterY : shore + y * 1.32);
    // Start at the exact UVs of the right-aligned hero print. Pan, never rescale.
    float panX = reveal * (.17 - .13 * travel - pointer.x * .014);
    vec4 nearBank = slope(1.0 + (x - 1.0 - panX) * printSpan.x, y < 0.0 ? waterY : shore + y * printSpan.y);
    nearBank.a = smoothstep(.0, .78, nearBank.a);
    nearBank.rgb = clamp((nearBank.rgb - .55) * 1.12 + .55, .0, 1.0);
    // Two independent gusts, one passing behind the summit and one over the foothills.
    float wind = sin(time * .079) * .13 - .31 * travel - .018 * pointer.x;
    float pass = smoothstep(.08, .9, handoff);
    float haze = texture2D(mist, vec2(.5 + (x - .54 - wind) * .83 + .44 * (1.0 - pass), (y - .18) * 4.6)).a;
    float veil = texture2D(mist, vec2(.5 + (.37 - x + wind * .62) * .96, (y - .06) * 6.2)).a;
    vec3 view = mix(sky, farBank.rgb, farBank.a * .78 * smoothstep(.18, .82, handoff));
    view = mix(view, lowSky, .69 * haze);
    view = mix(view, nearBank.rgb, nearBank.a);
    view = mix(view, lowSky, (.36 + .4 * sin(pass * 3.14159)) * veil);
    view = mix(view, vec3(.09, .43, .49), smoothstep(.0, .12, depth) * (.12 + .39 * depth));
    view = mix(view, vec3(1.0, .69, .4), reflection);

    // Keep each bank's outer edge beyond the viewport for the whole pan.
    float pan = .32 * travel + .032 * pointer.x + .17 * (1.0 - reveal);
    view = forest(view, vec2(.61 - pan - x / (forestSize.x * .8), .209 + y / (forestSize.y * .8)), .84);
    view = forest(view, vec2(.61 + pan - (1.0 - x) / forestSize.x, .209 + y / forestSize.y), 1.0);
    view = mix(view, mirror.rgb, mirror.a * crossing);
    view = mix(view, vec3(.98, 1.0, 1.0), glint);
    vec2 sail = (vUv - hull) / sailSize;
    sail.x += .026 * sail.y * sin(time * 1.8 + .8);
    sail += vec2(.5, .05);
    if (sail.x > 0.0 && sail.x < 1.0 && sail.y > 0.0 && sail.y < 1.0) {
      vec4 boat = texture2D(sailPrint, sail);
      view = mix(view, boat.rgb, boat.a * crossing);
    }
    gl_FragColor = vec4(max(vec3(.13, .23, .25), view), 1.0);
  }
`

function mountJourney(canvas: HTMLCanvasElement, image: HTMLImageElement, root: HTMLElement) {
  const trees = root.querySelector<HTMLImageElement>('.journey-shore')
  const mist = root.querySelector<HTMLImageElement>('.journey-mist')
  const sail = root.querySelector<HTMLImageElement>('.hero-sail img')
  if (!trees || !mist || !sail) return
  const context = canvas.getContext('webgl2', { alpha: false, powerPreference: 'low-power' })
  if (!context) return

  const renderer = new WebGLRenderer({ canvas, context })
  const scene = new Scene()
  const camera = new OrthographicCamera(-1, 1, 1, -1, .1, 10)
  camera.position.z = 1
  const pointer = new Vector2()
  const target = new Vector2()
  const texture = new Texture(image)
  const textures = [texture, new Texture(trees), new Texture(mist), new Texture(sail)]
  const uniforms = {
    artwork: { value: texture }, aspect: { value: 1 }, span: { value: 1 },
    trees: { value: textures[1] }, mist: { value: textures[2] }, sailPrint: { value: textures[3] },
    forestSize: { value: new Vector2() }, sailSize: { value: new Vector2() }, hull: { value: new Vector2() },
    current: { value: 0 }, drop: { value: new Vector2() }, age: { value: 1.6 },
    summit: { value: .7 }, shore: { value: .22 }, travel: { value: 0 },
    printSpan: { value: new Vector2() }, openingHorizon: { value: .22 }, handoff: { value: 0 },
    openingSun: { value: new Vector2() }, sunRadius: { value: .15 },
    time: { value: 0 }, pointer: { value: pointer },
  }
  const geometry = new PlaneGeometry(2, 2)
  const material = new ShaderMaterial({
    uniforms,
    vertexShader: `varying vec2 vUv;
      void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: landscape,
  })
  scene.add(new Mesh(geometry, material))

  let frame = 0
  let idleTimer = 0
  let rippleStart = -Infinity
  let last = 0
  let heroHeight = 1
  let distance = 1
  let dirty = true
  let failed = false
  let disposed = false
  const hero = root.querySelector<HTMLElement>('.studio-hero')!
  const opening = hero.querySelector<HTMLElement>('.hero-landscape')!
  const sun = opening.querySelector<HTMLElement>('.hero-sun')!
  let sunCenter = 0
  let mobile = false
  const fallback = () => { delete canvas.dataset.ready }
  renderer.debug.onShaderError = () => { failed = true; fallback() }

  function schedule() {
    window.clearTimeout(idleTimer)
    if (!frame && !disposed && !failed && !document.hidden) frame = requestAnimationFrame(render)
  }
  function render(now: number) {
    frame = 0
    if (document.hidden || context!.isContextLost()) return
    if (textures.some(({ image }) => !image.naturalWidth || !image.complete)) return
    // Prepare a first frame before the scroll, then sleep while the hero is alone.
    if (!dirty && scrollY === 0) {
      last = 0
      uniforms.travel.value = 0
      uniforms.handoff.value = 0
      return
    }
    if (dirty) {
      const width = canvas.clientWidth
      const height = canvas.clientHeight
      if (!width || !height) return
      const ratio = lakePixelRatio(width, height)
      renderer.setSize(Math.round(width * ratio), Math.round(height * ratio), false)
      uniforms.aspect.value = width / height
      uniforms.span.value = width / height * image.naturalHeight / image.naturalWidth
      const forestWidth = Math.min(width * .58, height * .92)
      const sailWidth = Math.min(width * .095, height * .082, 84)
      uniforms.forestSize.value.set(forestWidth / width, forestWidth * 667 / 960 / height)
      uniforms.sailSize.value.set(sailWidth / width, sailWidth * 23 / 18 / height)
      mobile = image.naturalWidth < 1100
      uniforms.summit.value = mobile ? .50 : .70
      uniforms.shore.value = mobile ? 206 / 882 : 254 / 1154
      heroHeight = hero.offsetHeight
      const top = opening.getBoundingClientRect().top + scrollY
      const waterline = top + opening.clientHeight * (1 - uniforms.shore.value)
      // On short screens the shore can start below the viewport.
      uniforms.openingHorizon.value = 1 - waterline / height
      uniforms.sunRadius.value = sun.offsetWidth / (2 * height)
      sunCenter = 1 - (top + sun.offsetTop) / height - uniforms.sunRadius.value
      uniforms.printSpan.value.set(width / image.clientWidth, height / image.clientHeight)
      distance = Math.max(1, root.offsetHeight - innerHeight - heroHeight)
      dirty = false
    }
    const goal = MathUtils.clamp((scrollY - heroHeight) / distance, 0, 1)
    const scroll = MathUtils.clamp(scrollY / heroHeight, 0, 1)
    const dt = last ? Math.min(.08, (now - last) / 1000) : 1 / 60
    last = now
    const ready = canvas.hasAttribute('data-ready')
    // Follow the fade exactly, then soften discrete wheel steps on the pan.
    const handoff = !ready || scroll <= .54 ? scroll : MathUtils.damp(Math.max(.54, uniforms.handoff.value), scroll, 16, dt)
    uniforms.handoff.value = handoff
    const travel = uniforms.travel
    // A jump back from the footer must reach daylight before the prints overlap.
    travel.value = ready ? Math.min(MathUtils.damp(travel.value, goal, 11, dt), MathUtils.smoothstep(scroll, .54, 1)) : goal
    pointer.lerp(target, 1 - Math.exp(-6 * dt))
    uniforms.openingSun.value.set(
      sunlightX(mobile, handoff, pointer.x),
      sunCenter - (handoff * .46 - pointer.y * .03) * 2 * uniforms.sunRadius.value,
    )
    uniforms.time.value += dt
    const time = uniforms.time.value
    const phase = time * .15 - .55
    uniforms.current.value = Math.cos(phase) * MathUtils.smoothstep(handoff, .66, 1)
    uniforms.age.value = Math.min(1.6, (now - rippleStart) / 1000)
    uniforms.hull.value.set(
      .66 - travel.value * .39 + Math.sin(phase) * .052 - pointer.x * .019,
      .139 + Math.sin(time * 1.8) * uniforms.sailSize.value.y * .014,
    )
    renderer.render(scene, camera)
    if (!failed && !canvas.hasAttribute('data-ready')) canvas.dataset.ready = 'true'
    const scrolling = Math.abs(handoff - scroll) > .0001 || Math.abs(travel.value - goal) > .0001
    if (scrolling || pointer.distanceToSquared(target) > .000001 || uniforms.age.value < 1.6) schedule()
    else if (!failed) idleTimer = window.setTimeout(schedule, 48)
  }
  function resize() { dirty = true; schedule() }
  function updateImage(event?: Event) {
    for (const map of textures) {
      if (!event || event.target === canvas || event.target === map.image) map.needsUpdate = true
    }
    resize()
  }
  function point(event: PointerEvent) {
    if (scrollY === 0 || (event.pointerType !== 'mouse' && event.type !== 'pointerdown')) return
    const x = event.clientX / innerWidth
    const y = 1 - event.clientY / innerHeight
    if (event.pointerType === 'mouse') target.set(x * 2 - 1, y * 2 - 1)
    if (y < .22 && (event.type === 'pointerdown' || event.timeStamp - rippleStart > 850)) {
      rippleStart = performance.now()
      uniforms.drop.value.set(x, y)
    }
    schedule()
  }
  function reset() { target.set(0, 0); schedule() }
  const sizing = new ResizeObserver(resize)
  sizing.observe(canvas)
  sizing.observe(root)
  sizing.observe(hero)
  sizing.observe(opening)
  for (const map of textures) map.image.addEventListener('load', updateImage)
  updateImage()
  window.addEventListener('scroll', schedule, { passive: true })
  root.addEventListener('pointermove', point, { passive: true })
  root.addEventListener('pointerdown', point, { passive: true })
  root.addEventListener('pointerleave', reset)
  document.addEventListener('visibilitychange', schedule)
  canvas.addEventListener('webglcontextlost', fallback)
  canvas.addEventListener('webglcontextrestored', updateImage)
  return () => {
    disposed = true
    window.clearTimeout(idleTimer)
    cancelAnimationFrame(frame)
    sizing.disconnect()
    for (const map of textures) {
      map.image.removeEventListener('load', updateImage)
      map.dispose()
    }
    window.removeEventListener('scroll', schedule)
    root.removeEventListener('pointermove', point)
    root.removeEventListener('pointerdown', point)
    root.removeEventListener('pointerleave', reset)
    document.removeEventListener('visibilitychange', schedule)
    canvas.removeEventListener('webglcontextlost', fallback)
    canvas.removeEventListener('webglcontextrestored', updateImage)
    fallback()
    geometry.dispose()
    material.dispose()
    renderer.dispose()
  }
}

export function mountJourneyMotion(root: HTMLElement) {
  const canvas = root.querySelector<HTMLCanvasElement>('.journey-canvas')
  const image = root.querySelector<HTMLImageElement>('.hero-terrain img')
  if (!canvas || !image) return
  return mountJourney(canvas, image, root)
}
