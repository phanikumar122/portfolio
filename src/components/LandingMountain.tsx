import landscape from '../assets/range-glass.webp'
import mobileLandscape from '../assets/range-mobile-glass.webp'
import sailboat from '../assets/lake-sail.webp'
import { Flock } from './Flock'

export function LandingMountain() {
  return (
    <div className="hero-landscape landscape" aria-hidden="true">
      <div className="hero-pan">
        <div className="hero-sun" />
        <div className="hero-terrain">
          <picture>
            <source media="(max-width: 700px)" srcSet={mobileLandscape} width="972" height="882" />
            <img src={landscape} alt="" width="2160" height="1154" loading="eager" decoding="async" />
          </picture>
          <canvas className="alpine-view" />
        </div>
        <div className="mist" />
        <div className="hero-shore" />
        <div className="hero-sail">
          <img src={sailboat} width="180" height="230" alt="" />
        </div>
        <Flock />
      </div>
    </div>
  )
}
