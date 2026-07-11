import { lazy, Suspense, useRef } from 'react'
import { services } from '../../data/content'
import { useFadeUp } from '../../hooks/useFadeUp'
import { useIsMobile } from '../../hooks/useIsMobile'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { useNearViewport } from '../../hooks/useNearViewport'
import Scramble from '../ui/Scramble'
import './Services.css'

const ClayScene = lazy(() => import('../ClayScene'))
const SceneView = lazy(() => import('../SceneView'))

export default function Services() {
  const ref = useRef<HTMLElement>(null)
  const isMobile = useIsMobile(1024)
  const reducedMotion = useReducedMotion()
  const near = useNearViewport(ref, 100)
  const showScene = !isMobile && !reducedMotion && near
  useFadeUp(ref, '.service-row')

  return (
    <section className="section services" id="services" ref={ref}>
      <p className="tag"><Scramble text="02 — What I do" /></p>
      <div className="services-grid">
        <div className="services-list">
          {services.map((service) => (
            <div className="service-row" key={service.index}>
              <span className="service-index">{service.index}</span>
              <h3 className="service-title">{service.title}</h3>
              <p className="service-desc">{service.description}</p>
            </div>
          ))}
        </div>
        {showScene && (
          <div className="services-visual" aria-hidden="true">
            <Suspense fallback={null}>
              <SceneView>
                <ClayScene triggerSelector="#services" />
              </SceneView>
            </Suspense>
          </div>
        )}
      </div>
    </section>
  )
}
