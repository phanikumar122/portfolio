import { bladeCount } from './heroKnotGeometry'

const clamp = (value: number) => Math.min(1, Math.max(0, value))
export function motionPhase(value: number, start: number, end: number) {
  const t = clamp((value - start) / (end - start))
  return t * t * (3 - 2 * t)
}

/** Reversible choreography. Each petal follows its own staggered radial path. */
export function irisPetalPose(index: number, bloom: number, page: number) {
  const angle = index / bladeCount * Math.PI * 2
  const stagger = (index % 7) * .018
  const open = motionPhase(bloom, .03 + stagger, .58 + stagger)
  const release = motionPhase(bloom, .44 + stagger, .94)
  const orbit = angle + release * (.38 + page * 1.8)
  const radius = open * .48 + release * (2.7 + (index % 4) * .35)
  return {
    x: Math.cos(orbit) * radius,
    y: Math.sin(orbit) * release * (1.5 + (index % 3) * .38) + Math.sin(angle * 3) * open * .08,
    z: -Math.sin(orbit) * radius * .65,
    yaw: angle + open * .32 + release * .6,
    tilt: open * .24 + release * (.6 + Math.sin(angle) * .4),
    roll: release * Math.cos(angle * 2 + page * Math.PI) * .65,
    scale: 1 - release * .24,
    open,
    release,
  }
}

/** The hero becomes a peripheral background, rather than leaving before it blooms. */
export function irisComposition(bloom: number, page: number, compact: boolean) {
  const expand = motionPhase(bloom, 0, .56)
  const dissolve = motionPhase(bloom, .4, .94)
  const settle = motionPhase(bloom, .16, .84)
  return {
    scale: 1 + expand * .6 + dissolve * .3,
    opacity: 1 - dissolve * (compact ? .94 : .9),
    centerX: (compact ? .88 : .79) + Math.sin(page * Math.PI * 3) * .08 * dissolve,
    centerY: .48 + Math.sin(page * Math.PI * 2) * .12 * dissolve,
    settle,
    dissolve,
    coreScale: 1 - motionPhase(bloom, .32, .8),
  }
}
