import { MathUtils, Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Texture, Vector2, WebGLRenderer } from 'three'

// The two slopes share a shoreline. Move the crop inside the artwork, never the
// edges of the screen-sized plane. The image and shader output are both sRGB.
const landscape = `
  uniform sampler2D artwork;
  uniform float aspect, span, summit, shore, travel, time;
  uniform vec2 pointer;
  varying vec2 vUv;

  vec4 slope(float x, float y) {
    vec4 rock = texture2D(artwork, vec2(x, y));
    rock.a *= 1.0 - smoothstep(.96, 1.0, y);
    return rock;
  }

  void main() {
    const float horizon = .22;
    float water = 1.0 - smoothstep(-.004, .004, vUv.y - horizon);
    float depth = max(0.0, 1.0 - vUv.y / horizon);
    float phase = time * 1.3 + travel * 19.0;
    float wave = 0.0;
    if (water > 0.0) {
      wave = sin(330.0 * depth + 2.0 * sin(vUv.x * 31.0 + phase * .4) + phase);
      wave += .55 * sin(185.0 * depth + vUv.x * 63.0 - phase * .7);
      wave *= smoothstep(0.0, .12, depth);
    }
    float x = vUv.x + wave * .004;
    float y = vUv.y - horizon + wave * .005;
    float sunX = .78 - .032 * travel + .002 * pointer.x;
    vec2 light = vec2((x - sunX) * aspect, vUv.y - .81 + .16 * travel);
    float radius = min(.145, aspect * .165);
    float distanceToSun = length(light) / radius;
    vec3 sky = mix(vec3(1.0, .97, .90), vec3(.65, .83, .87), vUv.y);
    vec3 amber = mix(vec3(1.0, .67, .41), vec3(.99, .37, .21), travel);
    sky = mix(sky, amber, .27 * exp(-distanceToSun));
    sky = mix(sky, amber, 1.0 - smoothstep(.98, 1.0, distanceToSun));

    // Frame each bank once for the viewport. Reserve the full pan, including
    // pointer drift, at the outer edge so scroll can only translate the crop.
    float nearSpan = min(span, 1.18);
    float farSpan = min(span * 1.32, 1.48);
    float margin = .985 - summit;
    float nearEnd = max(.57, 1.0 - margin / nearSpan + .014);
    float farStart = min(.28, margin / farSpan - .005);
    float nearPeak = nearEnd + .16 * (1.0 - travel) + pointer.x * .014;
    float farPeak = farStart - .06 * travel + pointer.x * .005;
    vec4 farBank = slope(summit + (farPeak - x) * farSpan, shore + y * 1.32);
    vec4 nearBank = slope(summit + (x - nearPeak) * nearSpan, shore + y);
    // A low veil of fog moves through the valley behind the nearer ridge.
    float wind = x - .42 * travel - .025 * pointer.x;
    float fogLine = .16 + .025 * sin(wind * 10.0) + .012 * sin(wind * 24.0);
    float haze = 1.0 - smoothstep(.0, .095, abs(y - fogLine + pointer.y * .008));
    vec3 view = mix(sky, farBank.rgb, farBank.a * .80);
    view = mix(view, vec3(.95, .99, .98), .45 * haze);
    view = mix(view, nearBank.rgb, nearBank.a);
    float streak = abs(light.x + wave * .034);
    float glint = (1.0 - smoothstep(.0, .08 + depth * .16, streak)) * smoothstep(.0, 1.35, wave);
    view = mix(view, vec3(.24, .53, .56), water * (.12 + .27 * depth));
    // Bound the darkest rock tones so the page tint preserves text contrast.
    gl_FragColor = vec4(max(vec3(.32, .39, .39), mix(view, amber, glint * .72)), 1.0);
  }
`

function mountJourney(canvas: HTMLCanvasElement, image: HTMLImageElement, root: HTMLElement) {
  const context = canvas.getContext('webgl2', { alpha: false, powerPreference: 'low-power' })
  if (!context) return

  const renderer = new WebGLRenderer({ canvas, context })
  const scene = new Scene()
  const camera = new OrthographicCamera(-1, 1, 1, -1, .1, 10)
  camera.position.z = 1
  const pointer = new Vector2()
  const target = new Vector2()
  const texture = new Texture(image)
  const uniforms = {
    artwork: { value: texture }, aspect: { value: 1 }, span: { value: 1 },
    summit: { value: .7 }, shore: { value: .22 }, travel: { value: 0 },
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
  let last = 0
  let start = 0
  let distance = 1
  let dirty = true
  let failed = false
  let disposed = false
  const hero = root.querySelector<HTMLElement>('.studio-hero')!
  const fallback = () => { delete canvas.dataset.ready }
  renderer.debug.onShaderError = () => { failed = true; fallback() }

  function schedule() {
    if (!frame && !disposed && !failed && !document.hidden) frame = requestAnimationFrame(render)
  }
  function render(now: number) {
    frame = 0
    if (document.hidden || !image.naturalWidth || !image.complete || context!.isContextLost()) return
    if (dirty) {
      const width = canvas.clientWidth
      const height = canvas.clientHeight
      if (!width || !height) return
      const ratio = Math.min(devicePixelRatio, 1.25, Math.sqrt(1250000 / (width * height)))
      renderer.setSize(Math.round(width * ratio), Math.round(height * ratio), false)
      uniforms.aspect.value = width / height
      uniforms.span.value = width / height * image.naturalHeight / image.naturalWidth
      const mobile = image.naturalWidth < 1100
      uniforms.summit.value = mobile ? .50 : .70
      uniforms.shore.value = mobile ? 206 / 882 : 254 / 1154
      start = hero.offsetHeight * .12
      distance = Math.max(1, root.offsetHeight - innerHeight - start)
      dirty = false
    }
    const goal = MathUtils.clamp((scrollY - start) / distance, 0, 1)
    if (scrollY < start && canvas.hasAttribute('data-ready')) {
      last = 0
      return
    }
    const dt = last ? Math.min(.08, (now - last) / 1000) : 1 / 60
    last = now
    const travel = uniforms.travel
    travel.value = canvas.hasAttribute('data-ready') ? MathUtils.damp(travel.value, goal, 11, dt) : goal
    pointer.lerp(target, 1 - Math.exp(-6 * dt))
    // Advance ripples only while moving, so a resting page costs no frames.
    uniforms.time.value += dt
    renderer.render(scene, camera)
    if (!failed && !canvas.hasAttribute('data-ready')) canvas.dataset.ready = 'true'
    if (Math.abs(travel.value - goal) > .0001 || pointer.distanceToSquared(target) > .000001) schedule()
    else last = 0
  }
  function resize() { dirty = true; schedule() }
  function updateImage() { texture.needsUpdate = true; resize() }
  function point(event: PointerEvent) {
    if (event.pointerType !== 'mouse' || scrollY < start) return
    target.set(event.clientX / innerWidth * 2 - 1, 1 - event.clientY / innerHeight * 2)
    schedule()
  }
  function reset() { target.set(0, 0); schedule() }
  const sizing = new ResizeObserver(resize)
  sizing.observe(canvas)
  sizing.observe(root)
  sizing.observe(hero)
  image.addEventListener('load', updateImage)
  if (image.complete && image.naturalWidth) updateImage()
  window.addEventListener('scroll', schedule, { passive: true })
  root.addEventListener('pointermove', point, { passive: true })
  root.addEventListener('pointerleave', reset)
  document.addEventListener('visibilitychange', schedule)
  canvas.addEventListener('webglcontextlost', fallback)
  canvas.addEventListener('webglcontextrestored', updateImage)
  return () => {
    disposed = true
    cancelAnimationFrame(frame)
    sizing.disconnect()
    image.removeEventListener('load', updateImage)
    window.removeEventListener('scroll', schedule)
    root.removeEventListener('pointermove', point)
    root.removeEventListener('pointerleave', reset)
    document.removeEventListener('visibilitychange', schedule)
    canvas.removeEventListener('webglcontextlost', fallback)
    canvas.removeEventListener('webglcontextrestored', updateImage)
    fallback()
    geometry.dispose()
    material.dispose()
    texture.dispose()
    renderer.dispose()
  }
}

export function mountJourneyMotion(root: HTMLElement) {
  const canvas = root.querySelector<HTMLCanvasElement>('.journey-canvas')
  const image = root.querySelector<HTMLImageElement>('.hero-terrain img')
  if (!canvas || !image) return
  return mountJourney(canvas, image, root)
}
