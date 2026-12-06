export type Point3 = [number, number, number]
export const bladeCount = 28

/** A curved vane: all copies share this geometry, rather than loading a model. */
export function bladePoint(u: number, across: number, thickness = 0): Point3 {
  const radius = .56 + .92 * Math.sin(Math.PI * u)
  const twist = (u - .5) * .82
  const width = .075 + .07 * Math.sin(Math.PI * u)
  const angle = twist + across * width
  return [(radius + thickness) * Math.cos(angle), .92 * Math.cos(Math.PI * u), (radius + thickness) * Math.sin(angle)]
}

export function createBladeGeometry(segments = 40) {
  const positions: number[] = []
  const indices: number[] = []
  for (let side = 0; side < 2; side++) {
    for (let i = 0; i <= segments; i++) {
      for (const across of [-1, 1]) positions.push(...bladePoint(i / segments, across, side === 0 ? -.018 : .018))
    }
  }
  const offset = (segments + 1) * 2
  for (let i = 0; i < segments; i++) {
    const a = i * 2
    // Inside, outside and both narrow edges.
    indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3)
    indices.push(offset + a, offset + a + 1, offset + a + 2, offset + a + 1, offset + a + 3, offset + a + 2)
    indices.push(a, offset + a, a + 2, offset + a, offset + a + 2, a + 2)
    indices.push(a + 1, a + 3, offset + a + 1, offset + a + 1, a + 3, offset + a + 3)
  }
  indices.push(0, 1, offset, 1, offset + 1, offset)
  const end = segments * 2
  indices.push(end, offset + end, end + 1, end + 1, offset + end, offset + end + 1)
  return { positions: new Float32Array(positions), indices }
}

/** Deterministic still illustration using the same vanes as the WebGL sculpture. */
export function sculptureSilhouette() {
  const project = ([x, y, z]: Point3, angle: number): Point3 => {
    const rx = x * Math.cos(angle) + z * Math.sin(angle)
    const rz = -x * Math.sin(angle) + z * Math.cos(angle)
    const ry = y * Math.cos(.65) - rz * Math.sin(.65)
    return [200 + rx * 100, 200 - ry * 100, y * Math.sin(.65) + rz * Math.cos(.65)]
  }
  return Array.from({ length: bladeCount }, (_, index) => {
    const angle = index / bladeCount * Math.PI * 2
    const points: Point3[] = []
    for (let i = 0; i <= 30; i++) points.push(project(bladePoint(i / 30, -1), angle))
    for (let i = 30; i >= 0; i--) points.push(project(bladePoint(i / 30, 1), angle))
    return {
      key: index,
      forest: index % 7 < 2,
      depth: points.reduce((sum, point) => sum + point[2], 0) / points.length,
      points: points.map(([x, y]) => `${x},${y}`).join(' '),
    }
  }).sort((a, b) => a.depth - b.depth)
}
