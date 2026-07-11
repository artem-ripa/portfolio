import { lazy, Suspense, useRef } from 'react'
import RevealLines from '../ui/RevealLines'
import Magnetic from '../ui/Magnetic'
import { contacts } from '../../data/content'
import { useIsMobile } from '../../hooks/useIsMobile'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { useNearViewport } from '../../hooks/useNearViewport'
import Scramble from '../ui/Scramble'
import './Contact.css'

const LaptopScene = lazy(() => import('../LaptopScene'))
const SceneView = lazy(() => import('../SceneView'))

export default function Contact() {
  const ref = useRef<HTMLElement>(null)
  const isMobile = useIsMobile()
  const reducedMotion = useReducedMotion()
  const near = useNearViewport(ref, 100)
  const showScene = !isMobile && !reducedMotion && near

  return (
    <section className="section contact" id="contact" ref={ref}>
      {showScene && (
        <div className="contact-scene" aria-hidden="true">
          <Suspense fallback={null}>
            <SceneView>
              <LaptopScene triggerSelector="#contact" />
            </SceneView>
          </Suspense>
        </div>
      )}
      <p className="tag"><Scramble text="07 — Contact" /></p>
      <RevealLines
        as="h2"
        className="contact-title"
        lines={["Let's build", 'something']}
      />
      <div className="contact-actions">
        <Magnetic strength={0.2}>
          <a className="contact-email" href={`mailto:${contacts.email}`}>
            {contacts.email}
          </a>
        </Magnetic>
        <div className="contact-side">
          <a
            className="contact-link"
            href={contacts.github}
            target="_blank"
            rel="noreferrer"
          >
            {contacts.githubLabel}
          </a>
          <p className="contact-status">
            <span className="contact-status-dot" aria-hidden="true" />
            {contacts.status}
          </p>
        </div>
      </div>
    </section>
  )
}
