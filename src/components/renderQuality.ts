import * as THREE from 'three'

/** Pixel budgets, not a fixed oversized buffer on every device. */
export function fitRenderer(renderer: THREE.WebGLRenderer, width: number, height: number, background = false) {
  if (width <= 0 || height <= 0) return
  const compact = window.matchMedia('(max-width: 680px)').matches
  const ratio = Math.min(
    (window.devicePixelRatio || 1) * (background ? 1 : 1.5),
    background ? (compact ? 1 : 1.5) : (compact ? 2 : 3),
    3840 / Math.max(width, height),
    Math.sqrt((background ? 6_000_000 : 8_294_400) / (width * height)),
    renderer.capabilities.maxTextureSize / Math.max(width, height),
  )
  renderer.setPixelRatio(ratio)
  renderer.setSize(width, height, false)
}

export function createStudioRenderer(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  renderer.setClearColor(0, 0)
  return renderer
}
