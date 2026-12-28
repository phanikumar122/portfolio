import {
  BufferGeometry, Color, Float32BufferAttribute, Mesh, MeshBasicMaterial, PlaneGeometry,
  ShaderMaterial, Texture, Vector2, type PerspectiveCamera, type Scene,
} from 'three'
import { lakeSurface, sunlightX } from './lakeSurface'

interface AlpineScene {
  draw(camera: PerspectiveCamera, progress: number, pointer: Vector2, age: number, time: number): boolean
  drop?: Vector2
  dispose(): void
}

export function createLake(scene: Scene, area: HTMLElement, invalidate: () => void): AlpineScene {
  const image = area.querySelector('picture img') as HTMLImageElement
  const sun = area.querySelector<HTMLElement>('.hero-sun')!
  const flock = area.querySelector<HTMLElement>('.flock')!
  const shore = area.querySelector<HTMLElement>('.hero-shore')!
  const sail = area.querySelector<HTMLElement>('.hero-sail')!
  const boat = sail.querySelector('img')!
  const sailTexture = new Texture(boat)
  const texture = new Texture(image)
  const lastPointer = new Vector2()
  const viewport = area.querySelector<HTMLElement>('.hero-landscape')!
  let lastProgress = -1
  let source = ''
  function updateImage() {
    source = image.currentSrc
    lastProgress = -1
    texture.needsUpdate = true
    invalidate()
  }
  image.addEventListener('load', updateImage)
  if (image.complete && image.naturalWidth) updateImage()
  function updateBoat() {
    sailTexture.needsUpdate = true
    invalidate()
  }
  boat.addEventListener('load', updateBoat)
  if (boat.complete && boat.naturalWidth) updateBoat()

  const drop = new Vector2(.72, .1)
  const uniforms = {
    artwork: { value: texture }, shore: { value: .22 }, travel: { value: 0 },
    sailPrint: { value: sailTexture }, hull: { value: new Vector2() }, sailSize: { value: new Vector2() },
    current: { value: 0 },
    aspect: { value: 1 }, age: { value: 1.6 }, drop: { value: drop }, light: { value: .77 }, time: { value: 0 },
  }
  const geometry = new PlaneGeometry(2, 2)
  const material = new ShaderMaterial({
    uniforms, transparent: true,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: `
      ${lakeSurface}
      uniform sampler2D artwork;
      uniform float shore, light;
      varying vec2 vUv;
      void main() {
        vec2 p = vUv;
        float reflection = 0.0;
        float glint = 0.0;
        vec4 mirror = vec4(0.0);
        if (p.y < shore) {
          lake(p, 1.0 - p.y / shore, light, reflection, glint, mirror);
        }
        // The source and the output are both display-referred sRGB.
        vec4 color = texture2D(artwork, p);
        // Give the translucent print a solid ridge where it crosses the sun.
        color.a = smoothstep(.0, .78, color.a);
        if (vUv.y < shore) {
          float depth = 1.0 - vUv.y / shore;
          color.rgb = mix(color.rgb, vec3(.035, .39, .46), depth * .47);
        }
        color.rgb = mix(color.rgb, vec3(1.0, .68, .36), reflection);
        color.rgb = mix(color.rgb, mirror.rgb, mirror.a);
        color.rgb = mix(color.rgb, vec3(.97, 1.0, 1.0), glint);
        gl_FragColor = color;
      }
    `,
  })
  const terrain = new Mesh(geometry, material)
  terrain.frustumCulled = false
  scene.add(terrain)
  return {
    drop,
    draw(camera, progress, pointer, age, time) {
      if (!source || source !== image.currentSrc || !boat.complete || !boat.naturalWidth) return false
      const mobile = image.naturalWidth < 1100
      uniforms.shore.value = mobile ? 206 / 882 : 254 / 1154
      uniforms.aspect.value = camera.aspect
      uniforms.travel.value = progress + pointer.x * .055
      uniforms.age.value = age
      uniforms.time.value = time / 1000
      const light = sunlightX(mobile, progress, pointer.x)
      const width = image.clientWidth
      const height = image.clientHeight
      const boatWidth = sail.offsetWidth
      const boatHeight = sail.offsetHeight
      const phase = time * .00014 - .64
      const drift = boatWidth * (Math.sin(phase) * 1.14 + progress * .52 - pointer.x * .09)
      const bob = Math.sin(time * .0018) * boatHeight * .014
      // Terrain is right-aligned and wider than the hero on large screens.
      const offset = width - area.clientWidth
      uniforms.light.value = (area.clientWidth * light + offset) / width
      uniforms.sailSize.value.set(boatWidth / width, boatHeight / height)
      const waterline = uniforms.shore.value
      const belowShore = sail.offsetTop + bob - viewport.clientHeight * (1 - waterline)
      uniforms.hull.value.set((sail.offsetLeft + drift + offset) / width, waterline - belowShore / height)
      uniforms.current.value = Math.cos(phase)
      sail.style.transform = `translate(${drift}px, ${bob}px)`
      boat.style.transform = `rotate(${Math.sin(time * .0018 + .8) * 1.65}deg)`
      if (progress !== lastProgress || !pointer.equals(lastPointer)) {
        sun.style.left = `${light * 100}%`
        sun.style.transform = `translateY(${progress * 46 - pointer.y * 3}%)`
        flock.style.transform = `translate(${progress * 96 + pointer.x * 9}%, ${progress * -25 + pointer.y * 4}%)`
        shore.style.transform = `translateX(${-progress * 11 - pointer.x * 2.4}%)`
        lastPointer.copy(pointer)
        lastProgress = progress
      }
      return true
    },
    dispose() {
      image.removeEventListener('load', updateImage)
      boat.removeEventListener('load', updateBoat)
      sun.style.removeProperty('transform')
      sun.style.removeProperty('left')
      flock.style.removeProperty('transform')
      shore.style.removeProperty('transform')
      sail.style.removeProperty('transform')
      boat.style.removeProperty('transform')
      sailTexture.dispose()
      texture.dispose()
      geometry.dispose()
      material.dispose()
    },
  }
}

// Faceted ridgelines share a horizon, but the nearer slopes pass the camera faster.
export function createRidges(scene: Scene): AlpineScene {
  const material = new MeshBasicMaterial({ vertexColors: true })
  const highlight = new Color('#f4ffff')
  const ranges = ['#adcfce', '#70aeaf', '#357882'].map((tint, layer) => {
    const vertices: number[] = []
    const colors: number[] = []
    const base = new Color(tint)
    const shade = new Color()
    const ridge = (x: number) => {
      const u = x + layer * 13
      return .12 - .14 * layer + .17 * Math.sin(u * 2) + .078 * Math.sin(u * 5.8)
        + .044 * Math.cos(u * 11) + .02 * Math.sin(u * 26)
    }
    for (let i = -200; i < 200; i++) {
      const x = i * .125
      const y = ridge(x)
      const next = ridge(x + .125)
      const foot = x - .25
      vertices.push(x, y, 0, foot, -.52, 0, x + .125, next, 0,
        x + .125, next, 0, foot, -.52, 0, foot + .125, -.52, 0)
      shade.copy(base).lerp(highlight, Math.max(0, next - y) * 2.8)
      for (const color of [shade, base, shade, shade, base, base]) colors.push(color.r, color.g, color.b)
    }
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3))
    geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
    const mesh = new Mesh(geometry, material)
    const distance = 3.2 - layer * .9
    mesh.position.z = 4 - distance
    mesh.scale.setScalar(distance)
    scene.add(mesh)
    return mesh
  })
  return {
    draw(camera, progress, pointer) {
      camera.position.set((progress - .5) * 11 + pointer.x * .55, pointer.y * .035, 4)
      for (const mesh of ranges) mesh.scale.x = mesh.scale.y * Math.max(.55, camera.aspect / 10)
      return true
    },
    dispose() {
      ranges.forEach(mesh => mesh.geometry.dispose())
      material.dispose()
    },
  }
}
