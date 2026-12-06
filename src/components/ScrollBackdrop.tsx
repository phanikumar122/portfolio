import { useEffect, useRef, useState } from 'react'

/** Decorative depth sits behind the page; it never captures scrolling or focus. */
export function ScrollBackdrop({ enabled }: { enabled: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const element = canvas.current
    if (!enabled || !element || typeof WebGL2RenderingContext === 'undefined') return
    let cancelled = false
    let dispose: (() => void) | undefined
    void import('./scrollBackdropScene').then(({ mountScrollBackdrop }) => {
      if (cancelled) return
      dispose = mountScrollBackdrop(element, () => { if (!cancelled) setReady(false) })
      setReady(true)
    }).catch(error => {
      if (!cancelled) { setReady(false); console.warn('Background WebGL unavailable; keeping static contours.', error) }
    })
    return () => { cancelled = true; dispose?.() }
  }, [enabled])

  return (
    <div className="site-background" aria-hidden="true">
      <div className="site-background-still" hidden={enabled && ready}>
        <svg viewBox="0 0 1440 1000" preserveAspectRatio="xMidYMid slice" focusable="false">
          {Array.from({ length: 13 }, (_, index) => (
            <path key={index} d={`M ${850 + index * 22} -100 C ${560 + index * 24} 220, ${1500 + index * 14} 380, ${870 + index * 22} 1100`} />
          ))}
        </svg>
      </div>
      <canvas ref={canvas} className="site-background-canvas" hidden={!enabled || !ready} />
    </div>
  )
}
