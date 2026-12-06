import { describe, expect, it } from 'vitest'
import { bladeCount, bladePoint, createBladeGeometry, sculptureSilhouette } from './heroKnotGeometry'

describe('kinetic iris geometry', () => {
  it('creates a closed finite vane with valid triangle indices', () => {
    const segments = 24
    const { positions, indices } = createBladeGeometry(segments)
    expect(positions).toHaveLength((segments + 1) * 4 * 3)
    expect(positions.every(Number.isFinite)).toBe(true)
    expect(indices.length % 3).toBe(0)
    expect(indices.every(index => Number.isInteger(index) && index >= 0 && index < positions.length / 3)).toBe(true)
    const edges = new Map<string, number>()
    for (let i = 0; i < indices.length; i += 3) {
      const triangle = indices.slice(i, i + 3)
      triangle.forEach((from, side) => {
        const to = triangle[(side + 1) % 3]
        const key = [from, to].sort((a, b) => a - b).join('-')
        edges.set(key, (edges.get(key) ?? 0) + 1)
      })
    }
    expect([...edges.values()].every(count => count === 2)).toBe(true)
    expect(bladePoint(.5, 0)[0]).toBeCloseTo(1.48)
  })

  it('keeps the fallback vanes depth sorted and inside their SVG frame', () => {
    const vanes = sculptureSilhouette()
    expect(vanes).toHaveLength(bladeCount)
    expect(new Set(vanes.map(vane => vane.key)).size).toBe(bladeCount)
    vanes.forEach((vane, index) => {
      expect(Number.isFinite(vane.depth)).toBe(true)
      if (index > 0) expect(vane.depth).toBeGreaterThanOrEqual(vanes[index - 1].depth)
      const coordinates = vane.points.split(' ').flatMap(point => point.split(',').map(Number))
      expect(coordinates.every(value => Number.isFinite(value) && value > 0 && value < 400)).toBe(true)
    })
  })
})
