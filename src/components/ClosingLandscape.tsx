import { Flock } from './Flock'

/** The opening landscape returns as a quiet sunset at the end of the page. */
export function ClosingLandscape() {
  return <div className="closing-landscape landscape" aria-hidden="true">
    <div className="closing-sun" />
    <svg className="closing-terrain" viewBox="0 0 1000 640" preserveAspectRatio="xMidYMax slice" focusable="false">
      <path d="M0 500 85 391 165 425 290 218 350 276 456 110 520 254 590 197 730 350 820 293 1000 414V640H0Z" fill="#74756a" />
      <path d="m184 500 106-282 60 58 106-166-47 221-53-37-68 168-43-30Z" fill="#a6a99a" />
      <path d="m410 550 180-353 140 153 90-57-82 170-96-58-74 145Z" fill="#999b8c" />
      <path d="M0 470 133 412 260 467 380 374 510 479 650 391 786 471 1000 354V640H0Z" fill="#42483e" />
      <path d="M0 577Q130 501 280 552T570 533Q820 440 1000 506V640H0Z" fill="#242b24" />
      <path d="M0 624Q220 550 390 609T740 571L1000 623V640H0Z" fill="var(--charcoal)" />
    </svg>
    <div className="mist" /><Flock />
  </div>
}
