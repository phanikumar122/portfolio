/** Asymmetric spacing and independent wingbeats keep the flock loose. */
const birds = [
  [12, 33, .7, -10], [39, 49, .8, 13], [69, 22, 1.25, -9],
  [103, 42, .72, 7], [83, 73, .85, -13], [135, 12, .52, 6], [46, 86, .46, -16],
]

export function Flock() {
  return (
    <svg className="flock" viewBox="0 0 150 100" aria-hidden="true" focusable="false">
      {birds.map(([x, y, scale, tilt], index) => (
        <g key={x} transform={`translate(${x} ${y}) rotate(${tilt}) scale(${scale})`}>
          <path d="M-11 -4 Q-3 -4 0 -1 Q4 -5 12 -4 Q3 -2 1 2 L0 3 L-1 2 Q-4 -2 -11 -4"
            style={{ animationDelay: `-${index * .73}s`, animationDuration: `${1.6 + scale}s` }} />
        </g>
      ))}
    </svg>
  )
}
