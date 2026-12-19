import landscape from '../assets/range-depth.webp'
import mobileLandscape from '../assets/range-mobile-depth.webp'
import { Flock } from './Flock'

type LandingMountainProps = {
  className: string
}

/** Shared landing landscape used as the hero art and the page-long scroll backdrop. */
export function LandingMountain({ className }: LandingMountainProps) {
  return (
    <div className={`${className} landscape`} aria-hidden="true">
      <div className="hero-camera">
        <div className="hero-sun"><span className="sun-orbit" /></div>
        <picture className="hero-terrain">
          <source media="(max-width: 700px)" srcSet={mobileLandscape} />
          <img src={landscape} alt="" width="2160" height="1050" loading="eager" fetchPriority="high" decoding="async" />
        </picture>
        <div className="hero-atmosphere" />
        <div className="mist" />
        <div className="mist mist-low" />
        <div className="flock-depth"><Flock /></div>
        <svg className="hero-foreground" viewBox="0 0 1600 240" preserveAspectRatio="none" focusable="false">
          <path d="M0 237Q150 223 252 234T490 219Q645 170 766 196T1021 151Q1220 93 1390 145L1600 69V240H0Z" fill="var(--charcoal)" opacity=".12" />
          <path d="M0 240H1600V173Q1480 151 1344 195T1110 205Q925 168 768 225T420 232Z" fill="var(--charcoal)" opacity=".3" />
        </svg>
      </div>
    </div>
  )
}
