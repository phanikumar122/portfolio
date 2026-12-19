import type { ProjectVisual } from '../data/portfolio'

const paper = 'var(--ivory)'
const ink = 'var(--charcoal)'
const red = 'var(--vermilion)'

function Campus() {
  return (
    <g transform="translate(294 185) rotate(-7)">
      <g fill={paper}>
        <path d="M-117 74H89L120 89L89 112H-117A19 19 0 0 1-117 74Z" fill={ink} />
        <path d="M-103 80H92L113 90L90 106H-103Z" />
        <path d="M-96 88H54M-96 96H26" strokeWidth="2" />
        <path d="M-98 34H118V74H-98Q-122 54-98 34Z" />
        <path d="M-99 40H101Q92 54 101 68H-99Z" fill={ink} />
        <path d="M-78 40V68M-68 40V68M75 40V68" stroke={paper} />
        <path d="M-39 80H-12V122L-26 112L-39 122Z" fill={red} />
      </g>
      <g className="print-detail">
        <path d="M-88-80V-20Q0 38 88-20V-80Z" fill={ink} />
        <path d="M-80-33Q0 13 80-33" stroke={paper} strokeWidth="2" />
        <path d="M-163-87L0-142L163-87L0-31Z" fill={paper} />
        <path d="M-143-87L0-134L143-87L0-40Z" fill={ink} />
        <path d="M0-87L115-62V-37" stroke={paper} strokeWidth="6" />
        <ellipse cy="-87" rx="10" ry="6" fill={red} stroke={paper} strokeWidth="2" />
        <g transform="translate(115 -62)">
          <g className="cap-tassel">
            <path d="M0 0V44" strokeWidth="5" />
            <path d="M-5 42L-14 88Q0 95 14 88L5 42Z" fill={red} />
            <path d="M0 60V86" strokeWidth="2" />
            <circle cy="42" r="8" fill={paper} />
          </g>
        </g>
      </g>
    </g>
  )
}

function Transit() {
  return (
    <g transform="translate(300 199)" strokeLinecap="round">
      <path d="M-219 83H220M-166 96H-90M-68 96H136M149 96H180" />
      <path d="M-214-70Q-206-124-122-124H70Q157-124 175-63" strokeDasharray="5 10" />
      {[[-214, -70], [-92, -124], [45, -124]].map(([x, y]) =>
        <circle key={x} cx={x} cy={y} r="7" fill={paper} />)}
      <g transform="translate(176 -62)">
        <path d="M0 0C-7-10-27-31-27-48A27 27 0 0 1 27-48C27-31 7-10 0 0Z" fill={ink} />
        <circle cy="-48" r="12" fill={paper} />
      </g>
      <g className="print-detail">
        <path d="M-184 9H-226M-181-9H-206M-190 27H-215" />
        <path d="M-109-76V-88H-16V-76M9-76V-85H66V-76" fill={paper} />
        <path d="M-158 59V-53Q-158-76-135-76H106Q132-76 140-49L159 6V59Z" fill={paper} strokeWidth="4" />
        <path d="M-157-58H136L154-2H-157Z" fill={ink} />
        {[-144, -102, -60, -18].map(x => <rect key={x} x={x} y="-49" width="34" height="37" rx="3" fill={paper} />)}
        <path d="M86-49H130L143-12H86Z" fill={paper} />
        <path d="M-157 7H158V22H-157Z" fill={red} stroke="none" />
        <path d="M27-58H79V56H27Z" fill={ink} />
        {[33, 55].map(x => <rect key={x} x={x} y="-49" width="18" height="89" rx="3" fill={paper} />)}
        <path d="M-162 47H-129M-60 47H26M76 47H85M144 47H163" strokeWidth="9" />
        <path d="M-142 31H-130M-48 31H14M146 31H158" strokeWidth="5" />
        {[-95, 113].map(x => (
          <g key={x} transform={`translate(${x} 55)`}>
            <circle r="27" fill={ink} />
            <circle r="17" fill={paper} />
            <g className="wheel-hub" fill={ink} stroke="none">
              <circle r="5" />
              {[0, 90, 180, 270].map(angle => <circle key={angle} transform={`rotate(${angle})`} cy="-10" r="2.5" />)}
            </g>
          </g>
        ))}
      </g>
    </g>
  )
}

function Storefront() {
  return (
    <g transform="translate(292 186) rotate(-7)">
      <path d="M-33-52V-91A47 47 0 0 1 61-91V-52" strokeWidth="9" />
      <path d="M-94-69H118L141 106L100 128H-132Z" fill={ink} />
      <path d="M-111-48L-94-69H118L89-48Z" fill={paper} />
      <path d="M-111-48H89L101 128H-132Z" fill={paper} />
      <path d="M108-46L117 96L132 104M117 96L105 113" stroke={paper} strokeWidth="2" />
      <path d="M-97-37H77L87 115H-118Z" strokeWidth="2" />
      <path d="M-61-21V-80A47 47 0 0 1 33-80V-21" strokeWidth="10" />
      <circle cx="-61" cy="-21" r="7" fill={ink} />
      <circle cx="33" cy="-21" r="7" fill={ink} />
      <path d="M-14 94C-27 84-72 56-72 27C-72-5-33-11-14 14C5-11 44-5 44 27C44 56-1 84-14 94Z" fill={red} />
      <g transform="translate(33 -81)">
        <g className="print-detail">
          <path d="M0 0Q28-16 66 48" />
          <g transform="translate(68 47) rotate(-32)">
            <path d="M0-18L35 7V99H-35V7Z" fill={ink} />
            <circle r="6" fill={paper} stroke="none" />
            <g stroke={paper} strokeWidth="5">
              <circle cx="-12" cy="32" r="7" />
              <circle cx="12" cy="64" r="7" />
              <path d="M-17 71L17 25" />
            </g>
          </g>
        </g>
      </g>
    </g>
  )
}

function Documents() {
  return (
    <g transform="translate(300 144)">
      {[-22, -8, 7].map((tilt, index) => (
        <g key={tilt} transform={`translate(${(index - 1) * 45} 0) rotate(${tilt})`}>
          <path d="M-64-85H34L64-55V85H-64Z" fill={index === 1 ? ink : paper} />
          <path d="M34-85V-55H64" fill={index === 2 ? red : ink} />
          <path d="M-45-54H3M-45-41H-9" strokeWidth="6" />
          <path d="M-45-17H43M-45-5H43M-45 7H21M-45 29H43M-45 41H43M-45 53H6" />
        </g>
      ))}
      <g className="print-detail">
        <path d="M105 50l49 49" strokeWidth="17" strokeLinecap="round" />
        <circle cx="80" cy="25" r="40" fill={paper} strokeWidth="9" />
        <path d="M55 15h50M55 28h50M58 41h26" strokeWidth="4" />
      </g>
    </g>
  )
}

function Glove() {
  return (
    <g transform="translate(292 140) rotate(-12) scale(.86)">
      <path fill={ink} d="M-53 22Q-61 9-76 5L-99-9Q-104-23-94-27Q-83-32-73-16L-52 11
        Q-43 18-35 17L43 18Q53 18 57 13Q56 62 39 88V128H-43V88Q-62 67-53 22Z" />
      <g className="glove-digits" stroke={paper} strokeWidth="2" strokeLinejoin="round">
        <g transform="translate(-39 21)"><g className="glove-digit glove-digit--index">
          <path fill={ink} d="M-10 1L-12-36Q-13-49 0-50Q13-49 12-36L10 1Z" />
          <path d="M-11-35H11" fill="none" />
          <g transform="translate(0 -36)"><g className="glove-digit-tip">
            <path fill={ink} d="M-10 1L-11-43Q-12-56 0-57Q12-56 11-43L10 1Z" />
            <path d="M-11-40H11" fill="none" />
            <circle className="glove-sensor" cy="-48" r="4" />
          </g></g>
        </g></g>
        <g transform="translate(-13 19)"><g className="glove-digit glove-digit--middle">
          <path fill={ink} d="M-11 1L-13-48Q-14-61 0-62Q14-61 13-48L11 1Z" />
          <path d="M-12-47H12" fill="none" />
          <g transform="translate(0 -48)"><g className="glove-digit-tip">
            <path fill={ink} d="M-10 1L-12-54Q-13-68 0-69Q13-68 12-54L10 1Z" />
            <path d="M-11-51H11" fill="none" />
            <circle className="glove-sensor" cy="-60" r="4" />
          </g></g>
        </g></g>
        <g transform="translate(14 20)"><g className="glove-digit glove-digit--ring">
          <path fill={ink} d="M-11 1L-13-44Q-14-57 0-58Q14-57 13-44L11 1Z" />
          <path d="M-12-43H12" fill="none" />
          <g transform="translate(0 -44)"><g className="glove-digit-tip">
            <path fill={ink} d="M-10 1L-12-49Q-13-63 0-64Q13-63 12-49L10 1Z" />
            <path d="M-11-46H11" fill="none" />
            <circle className="glove-sensor" cy="-55" r="4" />
          </g></g>
        </g></g>
        <g transform="translate(39 24)"><g className="glove-digit glove-digit--pinky">
          <path fill={ink} d="M-9 1L-11-34Q-12-46 0-47Q12-46 11-34L9 1Z" />
          <path d="M-10-33H10" fill="none" />
          <g transform="translate(0 -34)"><g className="glove-digit-tip">
            <path fill={ink} d="M-8 1L-10-34Q-11-46 0-47Q11-46 10-34L8 1Z" />
            <path d="M-9-32H9" fill="none" />
            <circle className="glove-sensor" cy="-39" r="4" />
          </g></g>
        </g></g>
      </g>
      <g stroke={paper} strokeWidth="2" fill="none">
        <path d="M-86-13L-55 36L-22 64V84" />
        <rect x="-48" y="82" width="92" height="32" rx="4" fill={ink} />
        <path d="M-38 91h30m-30 7h21m-21 7h30" />
        <circle cx="-86" cy="-13" r="6" fill={red} />
        <circle cx="25" cy="98" r="6" fill={red} />
      </g>
      <path fill="none" d="M91-14q16 15 0 30m12-42q29 27 0 54m13-66q42 39 0 78" strokeWidth="4" />
    </g>
  )
}

function StudyPlan() {
  return (
    <g transform="translate(300 154) scale(.9)">
      <path fill={ink} d="M-145-54Q-58-70 0-39Q58-70 145-54V77Q73 67 0 96Q-73 67-145 77Z" />
      {[-1, 1].map(side => (
        <g key={side} transform={`scale(${side} 1)`}>
          <path fill={paper} d="M0-39Q68-82 132-66V65Q68 52 0 89Z" />
          <path fill={paper} d="M0-39Q40-86 112-92V45Q48 50 0 89Z" />
          {[0, 13, 26, 39, 52, 65, 78].map(y => <path key={y} d={`M19 ${y - 27}Q56 ${y - 57} 95 ${y - 61}`} />)}
        </g>
      ))}
      <path d="M50-80L78-87V5L64-8L50 11Z" fill={red} />
      <g className="print-detail" fill={ink}>
        <path d="M0-139Q3-105 30-103Q4-99 0-68Q-4-99-30-103Q-4-105 0-139Z" />
        <path d="M-44-127v30m-15-15h30M41-134v19m-10-10h20" />
      </g>
    </g>
  )
}

function Opportunities() {
  return (
    <g transform="translate(300 150) rotate(-6)">
      <path strokeWidth="12" d="M-44-49V-83H44V-49" fill="none" />
      <rect x="-121" y="-57" width="242" height="142" rx="13" fill={ink} />
      <path d="M-121-45Q-121-57-109-57H109Q121-57 121-45V-4L0 22L-121-4Z" fill={paper} />
      <rect x="-14" y="5" width="28" height="32" rx="4" fill={red} />
      <path stroke={paper} d="M-110 9V73H108V9" strokeDasharray="5 5" />
      <g className="print-detail" transform="translate(98 -55)">
        <circle r="51" fill={ink} stroke={paper} />
        <path fill={paper} d="M-40-14L56-39L5 41L-4 7Z" />
        <path fill={red} d="M-4 7L56-39L-12 0L-16 23Z" />
      </g>
    </g>
  )
}

const illustrations: Record<ProjectVisual, () => React.JSX.Element> = {
  mentora: Campus, transport: Transit, goodfind: Storefront,
  docviewer: Documents, rehabilitation: Glove, syllabus: StudyPlan, skilltern: Opportunities,
}

export function ProjectPrint({ type }: { type: ProjectVisual }) {
  const Illustration = illustrations[type]
  const featured = type === 'mentora' || type === 'transport' || type === 'goodfind'
  const sunLeft = type === 'rehabilitation' || type === 'skilltern' || type === 'transport' || type === 'goodfind'
  return (
    <svg viewBox={featured ? '0 0 600 360' : '0 0 600 280'} aria-hidden="true" focusable="false" fill="none" data-visual={type}>
      <circle className="print-sun" cx={sunLeft ? 210 : 390} cy={featured ? 142 : 113} r={featured ? 105 : 89} fill={red} />
      <g stroke={ink} strokeWidth="3" strokeLinejoin="round">
        <Illustration />
      </g>
    </svg>
  )
}
