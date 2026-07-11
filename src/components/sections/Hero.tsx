import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import RevealLines from '../ui/RevealLines'
import RevealChars from '../ui/RevealChars'
import Scramble from '../ui/Scramble'
import { stats } from '../../data/content'
import { useIsMobile } from '../../hooks/useIsMobile'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { useNearViewport } from '../../hooks/useNearViewport'
import './Hero.css'

gsap.registerPlugin(ScrollTrigger)

// WebGL-сцена вантажиться ліниво — не блокує перший рендер
const HeroScene = lazy(() => import('../HeroScene'))
const SceneView = lazy(() => import('../SceneView'))

function useKyivTime() {
  const [time, setTime] = useState('')
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Kyiv',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
    const tick = () => setTime(fmt.format(new Date()))
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])
  return time
}

export default function Hero() {
  const isMobile = useIsMobile()
  const reducedMotion = useReducedMotion()
  const time = useKyivTime()
  const ref = useRef<HTMLElement>(null)
  const near = useNearViewport(ref, 60)
  const showScene = !isMobile && !reducedMotion && near
  const sceneProgress = useRef(0)

  // текст hero спливає вгору й тане, поки дюни ростуть назустріч — глибина при скролі
  useEffect(() => {
    if (reducedMotion) return
    const el = ref.current
    if (!el) return
    const tween = gsap.to('.hero-content', {
      yPercent: -22,
      autoAlpha: 0.15,
      ease: 'none',
      scrollTrigger: {
        trigger: el,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          sceneProgress.current = self.progress
        },
      },
    })
    return () => {
      tween.scrollTrigger?.kill()
      tween.kill()
    }
  }, [reducedMotion])

  return (
    <section className="hero" id="hero" ref={ref}>
      {showScene ? (
        <Suspense fallback={<div className="hero-fallback" />}>
          <SceneView>
            <HeroScene progress={sceneProgress} />
          </SceneView>
        </Suspense>
      ) : (
        <div className="hero-fallback" aria-hidden="true" />
      )}

      <div className="hero-meta hero-meta--top">
        <span className="hero-meta-item">Folio — v2.0</span>
        <span className="hero-meta-item">50.4501° N, 30.5234° E</span>
        <span className="hero-meta-item hero-meta-time">Kyiv {time}</span>
      </div>

      <div className="hero-content">
        <p className="hero-kicker tag">
          <Scramble text="AI Automation & Web Developer" immediate delay={0.2} />
        </p>
        <h1 className="hero-title">
          <RevealChars text="Artem" className="hero-line" immediate delay={0.35} />
          <RevealChars
            text="Ripa"
            className="hero-line hero-line--accent"
            immediate
            delay={0.55}
          />
        </h1>
        <RevealLines
          as="p"
          className="hero-sub"
          lines={['Kyiv, UA — building AI systems', '& web experiences']}
          immediate
          delay={0.95}
        />
      </div>

      <div className="hero-scroll-cue" aria-hidden="true">
        <span>scroll</span>
        <span className="hero-scroll-line" />
      </div>

      {/* стрічка цифр поверх пейзажу — як числа над рендером у референсі */}
      <div className="hero-stats" aria-hidden="true">
        {stats.map((stat) => (
          <span className="hero-stat" key={stat.label}>
            <span className="hero-stat-value">{stat.value}</span>
            <span className="hero-stat-label">{stat.label}</span>
          </span>
        ))}
      </div>
    </section>
  )
}
