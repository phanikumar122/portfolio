import landscape from '../assets/range-glass.webp'
import mobileLandscape from '../assets/range-mobile-glass.webp'
import { Flock } from './Flock'

export function LandingMountain() {
  return (
    <div className="hero-landscape landscape" aria-hidden="true">
      <div className="hero-sun" />
      <div className="hero-terrain">
        <picture>
          <source media="(max-width: 700px)" srcSet={mobileLandscape} width="972" height="882" />
          <img src={landscape} alt="" width="2160" height="1154" loading="eager" decoding="async" />
        </picture>
        <div className="glass-facets"><div className="refracted-light" /></div>
        <div className="hero-water">
          <div className="water-ripples" />
          <div className="water-light" />
        </div>
      </div>
      <div className="mist" />
      <Flock />
      <div className="water-fade" />
    </div>
  )
}
