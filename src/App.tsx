import { useCallback, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { ScrollBackdrop } from './components/ScrollBackdrop'
import { SiteNav } from './components/SiteNav'
import { Hero } from './components/Hero'
import { ProjectShowcase } from './components/ProjectShowcase'
import { About } from './components/About'
import { Background } from './components/Background'
import { Contact } from './components/Contact'
import { Footer } from './components/Footer'
import { LandingMountain } from './components/LandingMountain'
import { MountainLoader } from './components/MountainLoader'
import { useReducedMotion } from './hooks/useReducedMotion'
import { useScrollMotion } from './hooks/useScrollMotion'

export default function App() {
  const root = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const [paused, setPaused] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const moving = !reduced && !paused
  const completeLoading = useCallback(() => setLoaded(true), [])
  useScrollMotion(root, moving)
  const motionLabel = paused ? 'Resume landscape motion' : 'Pause landscape motion'
  return (
    <div ref={root} className="site-shell theme-print" data-motion={moving ? 'on' : 'off'}>
      {!loaded && !reduced && <MountainLoader onComplete={completeLoading} />}
      <ScrollBackdrop />
      <LandingMountain className="hero-landscape site-mountain" />
      <SiteNav>
        {!reduced && (
          <button className="icon-button motion-toggle" type="button" aria-label={motionLabel} title={motionLabel}
            onClick={() => setPaused(value => !value)}>
            {paused ? <Play size={17} aria-hidden="true" /> : <Pause size={17} aria-hidden="true" />}
          </button>
        )}
      </SiteNav>
      <main id="main-content" tabIndex={-1}>
        <Hero renderLandscape={false} />
        <ProjectShowcase />
        <About />
        <Background />
        <Contact />
      </main>
      <Footer />
    </div>
  )
}
