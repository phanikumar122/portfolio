import { describe, expect, it } from 'vitest'
import { bladeCount } from './heroKnotGeometry'
import { irisComposition, irisPetalPose, motionPhase } from './irisScrollMotion'

describe('cinematic iris choreography', () => {
  it('starts closed and releases each petal onto a distinct path', () => {
    for (let index = 0; index < bladeCount; index++) {
      const closed = irisPetalPose(index, 0, 0)
      expect(Math.abs(closed.x)).toBe(0)
      expect(Math.abs(closed.y)).toBe(0)
      expect(Math.abs(closed.z)).toBe(0)
      expect(closed.scale).toBe(1)
      const released = irisPetalPose(index, 1, .4)
      expect(released.release).toBe(1)
      expect(Math.hypot(released.x, released.y, released.z)).toBeGreaterThan(2)
      expect(released.scale).toBeCloseTo(.76)
    }
    const petals = Array.from({ length: bladeCount }, (_, index) => irisPetalPose(index, 1, .4))
    expect(new Set(petals.map(petal => `${petal.x},${petal.y},${petal.z}`)).size).toBe(bladeCount)
    expect(irisPetalPose(0, .25, 0).open).toBeGreaterThan(irisPetalPose(6, .25, 0).open)
  })

  it('is deterministic, bounded and reversible across scrolling', () => {
    const snapshot = irisPetalPose(3, .45, .2)
    irisPetalPose(3, 1, 1)
    expect(irisPetalPose(3, .45, .2)).toEqual(snapshot)
    for (const progress of [-1, 0, .25, .5, .75, 1, 2]) {
      for (let index = 0; index < bladeCount; index++) {
        const pose = irisPetalPose(index, progress, progress)
        expect(Object.values(pose).every(Number.isFinite)).toBe(true)
        expect(pose.open).toBeGreaterThanOrEqual(0)
        expect(pose.open).toBeLessThanOrEqual(1)
        expect(pose.scale).toBeGreaterThan(0)
      }
    }
  })

  it('expands before settling into a subtle readable page background', () => {
    const start = irisComposition(0, 0, false)
    const expanding = irisComposition(.35, .05, false)
    const end = irisComposition(1, .5, false)
    expect(start).toMatchObject({ scale: 1, opacity: 1, settle: 0, coreScale: 1 })
    expect(expanding.scale).toBeGreaterThan(start.scale)
    expect(expanding.opacity).toBe(1)
    expect(end).toMatchObject({ settle: 1, coreScale: 0 })
    expect(end.scale).toBeCloseTo(1.9)
    expect(end.opacity).toBeCloseTo(.1)
    expect(irisComposition(1, .5, true).opacity).toBeLessThan(end.opacity)
    expect(end.centerX).toBeGreaterThan(.65)
  })

  it('clamps smooth phases at either endpoint', () => {
    expect(motionPhase(-1, .2, .8)).toBe(0)
    expect(motionPhase(2, .2, .8)).toBe(1)
    expect(motionPhase(.5, .2, .8)).toBeCloseTo(.5)
  })
})
