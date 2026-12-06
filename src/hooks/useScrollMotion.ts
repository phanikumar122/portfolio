import { useEffect } from 'react'
import type { RefObject } from 'react'

/** Enhances visible content only. If the animation chunk fails, nothing is hidden. */
export function useScrollMotion(root: RefObject<HTMLDivElement>, enabled: boolean) {
  useEffect(() => {
    const element = root.current
    if (!element || !enabled) return
    let cancelled = false
    let cleanup: (() => void) | undefined
    void import('../components/pageScrollMotion').then(({ mountPageScrollMotion }) => {
      if (!cancelled) cleanup = mountPageScrollMotion(element)
    }).catch(error => console.warn('Scroll motion unavailable; keeping the static layout.', error))
    return () => { cancelled = true; cleanup?.() }
  }, [root, enabled])
}
