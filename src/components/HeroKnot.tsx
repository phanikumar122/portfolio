import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { sculptureSilhouette } from './heroKnotGeometry'
import type { KnotScene } from './heroKnotScene'

const fallbackVanes = sculptureSilhouette()

export function HeroKnot() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const sceneRef = useRef<KnotScene | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'static'>('loading')
  const reduced = useReducedMotion()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || typeof WebGL2RenderingContext === 'undefined') {
      setStatus('static')
      return
    }
    let cancelled = false
    let scene: KnotScene | undefined
    const load = async () => {
      try {
        const { mountKnotScene } = await import('./heroKnotScene')
        if (cancelled) return
        const mounted = mountKnotScene(canvas, () => {
          if (!cancelled) setStatus('static')
        })
        scene = mounted
        if (cancelled) { mounted.dispose(); return }
        sceneRef.current = mounted
        setStatus('ready')
      } catch (error) {
        if (!cancelled) {
          console.warn('Hero WebGL unavailable; using static iris.', error)
          setStatus('static')
        }
      }
    }
    void load()
    return () => {
      cancelled = true
      scene?.dispose()
      sceneRef.current = null
    }
  }, [])

  useEffect(() => {
    sceneRef.current?.setRunning(status === 'ready' && !reduced)
  }, [status, reduced])

  const interactive = status === 'ready' && !reduced
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget || !interactive) return
    const rotations: Record<string, [number, number]> = { ArrowLeft: [-.2, 0], ArrowRight: [.2, 0], ArrowUp: [0, -.16], ArrowDown: [0, .16] }
    if (rotations[event.key]) { event.preventDefault(); sceneRef.current?.rotate(...rotations[event.key]) }
    else if (event.key === 'Home') { event.preventDefault(); sceneRef.current?.reset() }
  }

  return (
    <figure className="hero-knot" aria-label="Interactive kinetic iris">
      <div className="hero-knot-stage" data-renderer={status} data-interactive={interactive} tabIndex={interactive ? 0 : -1} role="group" aria-label="Rotate sculpture" aria-describedby="sculpture-help" onKeyDown={handleKeyDown}>
        <span className="hero-knot-index" aria-hidden="true">KINETIC / 01</span>
        <div className="hero-knot-fallback" hidden={status === 'ready' && !reduced} aria-hidden="true">
          <svg viewBox="0 0 400 400" width="100%" height="100%" focusable="false">
            {fallbackVanes.map(vane => <polygon key={vane.key} points={vane.points} className={vane.forest ? 'knot-face knot-face--forest' : 'knot-face'} />)}
          </svg>
        </div>
        <div className="hero-knot-viewport" aria-hidden="true" hidden={status !== 'ready' || reduced}>
          <canvas ref={canvasRef} className="hero-knot-canvas" />
        </div>
        <span id="sculpture-help" className="sr-only">Drag or use arrow keys to rotate. Home resets the view. The iris expands into the page background as you explore. Touch users can scroll normally.</span>
      </div>
      <figcaption className="hero-knot-caption">
        {reduced ? 'Still view' : status === 'static' ? 'Static view' : status === 'loading' ? 'Loading 3D…' : 'Drag to rotate · A study in motion'}
      </figcaption>
    </figure>
  )
}
