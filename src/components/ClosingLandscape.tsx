import landscape from '../assets/range-glass.webp'
import mobileLandscape from '../assets/range-mobile-glass.webp'
import { Flock } from './Flock'

/** The opening landscape returns as a quiet sunset at the end of the page. */
export function ClosingLandscape() {
  return <div className="closing-landscape landscape" aria-hidden="true">
    <div className="closing-sun" />
    <picture className="closing-terrain">
      <source media="(max-width: 700px)" srcSet={mobileLandscape} width="972" height="882" />
      <img src={landscape} alt="" width="2160" height="1154" loading="lazy" decoding="async" />
    </picture>
    <div className="mist" /><Flock />
  </div>
}
