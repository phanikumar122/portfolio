import { useState } from 'react'
import { MoveHorizontal } from 'lucide-react'
import lake from '../assets/lake.webp'
import { Flock } from './Flock'

// Short broken strokes pick up the sun's color across a widening patch of water.
const reflection = Array.from({ length: 38 }, (_, i) => {
  const width = (12 + i * 1.75) * (.65 + Math.sin(i * 15) * .3)
  return <path key={i} d={`M${50 - width / 2 + Math.sin(i * 9) * 6} ${i * 3 + 1}h${width}`} />
})

export function MountainLake() {
  const [position, setPosition] = useState(70)
  const distance = (position - 50) / 50

  return (
    <figure className="mountain-lake">
      <div className="lake-orbits" aria-hidden="true"><span /><span /><span /></div>
      <div className="lake-scene landscape">
        <div className="lake-light" style={{ left: `${50 + distance * 30}%` }} aria-hidden="true">
          <div className="lake-sun" style={{ top: `${8 + distance ** 2 * 9}%` }} />
        </div>
        <img src={lake} alt="A fishing boat below pine-covered mountains and a vermilion sun"
          width="1080" height="1080" loading="lazy" draggable="false" />
        <svg className="lake-reflection" viewBox="0 0 100 116" aria-hidden="true"
          style={{ left: `${50 + distance * 30}%` }}>
          {reflection}
        </svg>
        <div className="mist" aria-hidden="true" />
        <Flock />
        <input type="range" min="0" max="100" value={position} aria-label="Sun position"
          aria-valuetext={position === 50 ? 'Center' : `${Math.abs(position - 50) * 2}% ${position < 50 ? 'left' : 'right'} of center`}
          onChange={event => setPosition(event.currentTarget.valueAsNumber)} />
      </div>
      <figcaption>
        <MoveHorizontal size={17} aria-hidden="true" />
        <span className="drag-hint">Drag to move the sun</span>
        <span className="key-hint">Arrow keys move the sun</span>
      </figcaption>
    </figure>
  )
}
