import landscape from '../assets/range-glass.webp'
import mobileLandscape from '../assets/range-mobile-glass.webp'
import { Flock } from './Flock'

export function LandingMountain() {
  return (
    <div className="hero-landscape landscape" aria-hidden="true">
      <div className="hero-sun" />
      <picture className="hero-terrain">
        <source media="(max-width: 700px)" srcSet={mobileLandscape} width="972" height="882" />
        <img src={landscape} alt="" width="2160" height="1154" loading="eager" decoding="async" />
      </picture>
      <div className="mist" />
      <Flock />
      <div className="water-light" />
    </div>
  )
}
