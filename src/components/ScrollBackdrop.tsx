import shore from '../assets/alpine-shore.webp'
import mist from '../assets/mist.webp'
import { Flock } from './Flock'

/** Nested elevation lines, faded at the page edges to keep copy readable. */
const rings = Array.from({ length: 26 }, (_, i) => (
  <path key={i} transform={`rotate(${i * 1.3}) scale(${.2 + i * .03})`}
    vectorEffect="non-scaling-stroke"
    d="M-375 30 C-360 -76 -236 -84 -212 -214 S-88 -420 33 -377
       S116 -244 216 -208 S395 -55 340 45 S220 108 175 250
       S-22 402 -122 307 S-202 216 -278 194 S-395 124 -375 30Z" />
))

export function ScrollBackdrop() {
  return (
    <>
      <div className="journey-backdrop" aria-hidden="true">
        <img hidden className="journey-shore" src={shore} alt="" />
        <img hidden className="journey-mist" src={mist} alt="" />
        <canvas className="journey-canvas" />
        <Flock />
      </div>
      <div className="site-background" aria-hidden="true">
        {['west', 'east'].map(side => (
          <svg key={side} className={`contour contour-${side}`} viewBox="-440 -440 880 880" focusable="false">
            {rings}
          </svg>
        ))}
      </div>
    </>
  )
}
