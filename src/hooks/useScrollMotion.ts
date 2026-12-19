import { useEffect } from 'react'
import type { RefObject } from 'react'

/** Enhances visible content only. If the animation chunk fails, nothing is hidden. */
export function useScrollMotion(root: RefObject<HTMLDivElement>, enabled: boolean) {
  useEffect(() => {
    const element = root.current
    if (!element || !enabled) return
    let cancelled = false
    let cleanup: (() => void) | undefined
    let idleId: number | undefined
    let timeoutId: number | undefined
    const loadMotion = () => {
      void import('../components/pageScrollMotion').then(({ mountPageScrollMotion }) => {
        if (!cancelled) cleanup = mountPageScrollMotion(element)
      }).catch(error => console.warn('Scroll motion unavailable; keeping the static layout.', error))
    }
    if (typeof window.requestIdleCallback === 'function') {
      idleId = window.requestIdleCallback(loadMotion, { timeout: 1200 })
    } else {
      timeoutId = window.setTimeout(loadMotion, 250)
    }
    return () => {
      cancelled = true
      cleanup?.()
      if (idleId !== undefined && typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(idleId)
      if (timeoutId !== undefined) window.clearTimeout(timeoutId)
    }
  }, [root, enabled])
}
