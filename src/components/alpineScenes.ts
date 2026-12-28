import {
  BufferGeometry, Color, Float32BufferAttribute, Mesh, MeshBasicMaterial, PlaneGeometry,
  ShaderMaterial, Texture, Vector2, type PerspectiveCamera, type Scene,
} from 'three'

interface AlpineScene {
  draw(camera: PerspectiveCamera, progress: number, pointer: Vector2, age: number, time: number): boolean
  drop?: Vector2
  dispose(): void
}

export function createLake(scene: Scene, area: HTMLElement, invalidate: () => void): AlpineScene {
  const image = area.querySelector('picture img') as HTMLImageElement
  const sun = area.querySelector<HTMLElement>('.hero-sun')!
  const flock = area.querySelector<HTMLElement>('.flock')!
  const texture = new Texture(image)
  let source = ''
  function updateImage() {
    source = image.currentSrc
    texture.needsUpdate = true
    invalidate()
  }
  image.addEventListener('load', updateImage)
  if (image.complete && image.naturalWidth) updateImage()

  const drop = new Vector2(.72, .1)
  const uniforms = {
    artwork: { value: texture }, shore: { value: .22 }, travel: { value: 0 },
    aspect: { value: 1 }, age: { value: 1.6 }, drop: { value: drop }, light: { value: .77 }, time: { value: 0 },
  }
  const geometry = new PlaneGeometry(1, 1, 64, 80)
  const material = new ShaderMaterial({
    uniforms, transparent: true,
    vertexShader: `
      uniform float aspect, shore;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        // Bend the image plane toward the viewer at the foothills and lake.
        // Compensate for perspective so the initial projection matches the poster.
        float hills = 1.0 - smoothstep(shore, .54, uv.y);
        float lake = 1.0 - smoothstep(0.0, shore, uv.y);
        float z = .32 * hills + .34 * lake;
        vec2 xy = position.xy * vec2(aspect, 1.0) * (2.0 - z);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(xy, z, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D artwork;
      uniform float aspect, shore, travel, age, light, time;
      uniform vec2 drop;
      varying vec2 vUv;
      void main() {
        vec2 p = vUv;
        float reflection = 0.0;
        float glint = 0.0;
        if (p.y < shore) {
          float depth = 1.0 - p.y / shore;
          float t = travel * 16.0 + time * 1.25;
          float wave = sin(p.y * 255.0 + sin(p.x * 32.0 + t * .32) + t);
          wave += .58 * sin(p.y * 428.0 + p.x * 18.0 - t * .73);
          wave += .12 * sin(p.x * 52.0 + time * .42 + p.y * 12.0);
          float radius = length((p - drop) * vec2(aspect, 2.5));
          float front = radius - age * .41;
          float ring = sin(front * 135.0) * (1.0 - smoothstep(.0, .14, abs(front)))
                     * (1.0 - smoothstep(.4, 1.6, age));
          float surface = smoothstep(.0, .18, depth);
          p.x += surface * (.003 * wave + .010 * ring);
          p.y += surface * (.003 * wave + .010 * ring);
          glint = surface * (.23 * smoothstep(1.12, 1.58, wave) + .42 * max(ring, 0.0));
          glint += surface * .04 * (sin(p.x * 38.0 + time * .55) * .5 + .5);
          float trail = (p.x - light) * aspect + wave * .042;
          reflection = surface * (1.0 - smoothstep(.0, .095 + depth * .12, abs(trail)))
                     * (.12 + .5 * smoothstep(.35, 1.5, wave)) * (1.0 - depth * .7);
        }
        // The source and the output are both display-referred sRGB.
        vec4 color = texture2D(artwork, p);
        // Give the translucent print a solid ridge where it crosses the sun.
        color.a = smoothstep(.0, .78, color.a);
        color.rgb = mix(color.rgb, vec3(1.0, .57, .31), reflection);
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
      if (!source || source !== image.currentSrc) return false
      const mobile = image.naturalWidth < 1100
      uniforms.shore.value = mobile ? 206 / 882 : 254 / 1154
      uniforms.aspect.value = camera.aspect
      uniforms.travel.value = progress + pointer.x * .055
      uniforms.age.value = age
      uniforms.time.value = time / 1000
      // Keep the camera at the poster projection, even during the handoff.
      camera.position.set(0, 0, 2)
      const light = (mobile ? .615 : .77) - progress * .068 - pointer.x * .009
      uniforms.light.value = (area.clientWidth / image.clientWidth) * (light - 1) + 1
      sun.style.left = `${light * 100}%`
      sun.style.transform = `translateY(${progress * 46 - pointer.y * 3}%)`
      flock.style.transform = `translate(${progress * 96 + pointer.x * 9}%, ${progress * -25 + pointer.y * 4}%)`
      return true
    },
    dispose() {
      image.removeEventListener('load', updateImage)
      sun.style.removeProperty('transform')
      sun.style.removeProperty('left')
      flock.style.removeProperty('transform')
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
