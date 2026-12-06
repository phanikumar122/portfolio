import { useRef } from 'react'
import { SiteNav } from './components/SiteNav'
import { Hero } from './components/Hero'
import { ProjectShowcase } from './components/ProjectShowcase'
import { About } from './components/About'
import { Background } from './components/Background'
import { Contact } from './components/Contact'
import { Footer } from './components/Footer'
import { ScrollBackdrop } from './components/ScrollBackdrop'
import { useReducedMotion } from './hooks/useReducedMotion'
import { useScrollMotion } from './hooks/useScrollMotion'

export default function App() {
  const root = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  useScrollMotion(root, !reduced)
  return (
    <div ref={root} className="site-shell theme-forest">
      <ScrollBackdrop enabled={!reduced} />
      <SiteNav />
      <main id="main-content" tabIndex={-1}>
        <Hero />
        <ProjectShowcase />
        <About />
        <Background />
        <Contact />
      </main>
      <Footer />
    </div>
  )
}
