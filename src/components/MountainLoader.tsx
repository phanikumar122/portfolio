import { useEffect, useState } from 'react'

type MountainLoaderProps = { onComplete: () => void }

/** A brief, branded arrival sequence while the mountain scene settles in. */
export function MountainLoader({ onComplete }: MountainLoaderProps) {
  const [progress, setProgress] = useState(0)
  const [exiting, setExiting] = useState(false)

  useEffect(() => {
    const startedAt = performance.now()
    let frame = 0
    let exitTimer = 0
    const duration = 1450
    const update = (now: number) => {
      const amount = Math.min((now - startedAt) / duration, 1)
      const eased = 1 - Math.pow(1 - amount, 2.4)
      setProgress(Math.round(eased * 100))
      if (amount < 1) {
        frame = requestAnimationFrame(update)
      } else {
        setExiting(true)
        exitTimer = window.setTimeout(onComplete, 500)
      }
    }
    frame = requestAnimationFrame(update)
    return () => {
      cancelAnimationFrame(frame)
      window.clearTimeout(exitTimer)
    }
  }, [onComplete])

  return (
    <div className={'mountain-loader' + (exiting ? ' is-exiting' : '')} role="status">
      <div className="mountain-loader-sky" aria-hidden="true">
        <span className="mountain-loader-sun" />
        <div className="mountain-loader-center">
          <div className="mountain-loader-reading"><span>Finding the horizon</span><strong>{progress}<small>%</small></strong></div>
          <div className="mountain-loader-track" role="progressbar" aria-label="Loading progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
            <span style={{ transform: 'scaleX(' + progress / 100 + ')' }} />
          </div>
        </div>
        <svg className="mountain-loader-ridge mountain-loader-ridge--far" viewBox="0 0 1440 420" preserveAspectRatio="none">
          <path d="M0 322 176 208l98 72 218-198 131 134 180-124 133 117 187-139 112 115 205-81v316H0Z" />
        </svg>
        <svg className="mountain-loader-ridge mountain-loader-ridge--near" viewBox="0 0 1440 420" preserveAspectRatio="none">
          <path d="m0 318 215-90 171 94 189-133 153 112 204-104 185 93 153-63 170 51v142H0Z" />
        </svg>
        <svg className="mountain-loader-ridge mountain-loader-ridge--front" viewBox="0 0 1440 420" preserveAspectRatio="none">
          <path d="M0 352q171-87 347-11t322-33q181-74 337 8t434-45v149H0Z" />
        </svg>
      </div>
      <span className="sr-only">Loading portfolio, {progress}%</span>
      <div className="mountain-loader-copy">
        <span className="mountain-loader-kicker">Phani Kumar <span> / </span> Portfolio</span>
      </div>
    </div>
  )
}
