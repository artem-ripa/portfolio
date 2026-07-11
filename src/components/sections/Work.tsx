import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { projects } from '../../data/content'
import { useIsMobile } from '../../hooks/useIsMobile'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import RevealLines from '../ui/RevealLines'
import RevealChars from '../ui/RevealChars'
import Scramble from '../ui/Scramble'
import './Work.css'

gsap.registerPlugin(ScrollTrigger)

const PlateScene = lazy(() => import('../PlateScene'))
const SceneView = lazy(() => import('../SceneView'))

type Project = (typeof projects)[number]

/**
 * Один "кіноплейт": повноекранна webgl-сцена + контент поверх.
 * Плейти складаються в sticky-стек — кожен наступний наїжджає
 * на попередній, а скрол веде камеру всередині сцени.
 */
function Plate({
  project,
  index,
  showScene,
}: {
  project: Project
  index: number
  showScene: boolean
}) {
  const ref = useRef<HTMLElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const progress = useRef(0)
  // сцена монтується заздалегідь (числовий діапазон нижче — sticky-rect брехливий)
  const [near, setNear] = useState(false)
  // а рендериться тільки поки плейт реально видно (не накритий наступним)
  const [active, setActive] = useState(false)
  const activeRef = useRef(false)
  const sceneRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const applyVisibility = (isActive: boolean, p: number) => {
      const visible = isActive && p < 0.995
      if (visible !== activeRef.current) {
        activeRef.current = visible
        setActive(visible)
      }
    }

    // ВАЖЛИВО: sticky-плейти не можна міряти за їхнім rect (він "запінений"),
    // тож рахуємо діапазони від flow-позиції в контейнері .plates
    const flowTop = () => {
      const parent = el.parentElement as HTMLElement
      return parent.offsetTop + index * window.innerHeight
    }
    const rangeStart = () => flowTop() - window.innerHeight
    const rangeEnd = () => flowTop() + window.innerHeight

    // монтування сцени за ~1.5 екрана до появи і 1 екран після
    const stNear = ScrollTrigger.create({
      start: () => flowTop() - 2.5 * window.innerHeight,
      end: () => flowTop() + 2 * window.innerHeight,
      onToggle: (self) => setNear(self.isActive),
    })
    setNear(stNear.isActive)

    // "завіса": DOM-контент плейта відсікається рівно по краю наступного
    // плейта, що наїжджає знизу. Все лишається на екрані, поки фізично
    // не накрите — жодних передчасних зникнень.
    const applyCurtain = (p: number) => {
      if (!showScene) {
        el.style.clipPath = ''
        return
      }
      const covered = Math.max(0, Math.min(1, (p - 0.5) * 2))
      el.style.clipPath = covered > 0 ? `inset(0 0 ${covered * 100}% 0)` : ''
    }

    const st = ScrollTrigger.create({
      start: rangeStart,
      end: rangeEnd,
      scrub: true,
      onUpdate: (self) => {
        progress.current = self.progress
        applyVisibility(self.isActive, self.progress)
        applyCurtain(self.progress)
      },
    })
    progress.current = st.progress
    applyVisibility(st.isActive, st.progress)
    applyCurtain(st.progress)

    // контент пливе повільніше за сцену — відчуття глибини кадру
    const parallax = gsap.fromTo(
      contentRef.current,
      { yPercent: 10 },
      {
        yPercent: -10,
        ease: 'none',
        scrollTrigger: { start: rangeStart, end: rangeEnd, scrub: true },
      },
    )

    // Ken Burns: сцена вʼїжджає в кадр із легким наближенням (compositor-only)
    const kenBurns = gsap.fromTo(
      sceneRef.current,
      { scale: 1.08 },
      {
        scale: 1,
        ease: 'none',
        scrollTrigger: { start: rangeStart, end: () => flowTop(), scrub: true },
      },
    )

    return () => {
      stNear.kill()
      st.kill()
      parallax.scrollTrigger?.kill()
      parallax.kill()
      kenBurns.scrollTrigger?.kill()
      kenBurns.kill()
    }
  }, [showScene, index])

  return (
    // фон-небо лишається тільки без webgl (мобільні/reduced-motion);
    // зі сценою плейт прозорий — картинку дає спільний канвас під ним
    <article
      className="plate"
      ref={ref}
      style={{ backgroundColor: showScene ? undefined : project.sky }}
    >
      <div className="plate-scene" ref={sceneRef}>
        {showScene && near && active && (
          <Suspense fallback={null}>
            <SceneView>
              <PlateScene variant={project.variant} progress={progress} />
            </SceneView>
          </Suspense>
        )}
      </div>
      <div className="plate-scrim" aria-hidden="true" />

      <div className="plate-meta">
        <span>
          <Scramble text={`${project.index} / 05`} />
        </span>
        <span>
          <Scramble text={project.subtitle} />
        </span>
      </div>

      <div className="plate-content" ref={contentRef}>
        <RevealChars as="h3" className="plate-title" text={project.title} />
        <p className="plate-desc">{project.description}</p>
        <div className="plate-footer">
          <ul className="plate-tags">
            {project.tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
          <a className="plate-link" href={project.link} target="_blank" rel="noreferrer">
            {project.linkLabel}
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path d="M2 12L12 2M12 2H4M12 2V10" stroke="currentColor" strokeWidth="1.4" />
            </svg>
          </a>
        </div>
      </div>
    </article>
  )
}

export default function Work() {
  const isMobile = useIsMobile()
  const reducedMotion = useReducedMotion()
  const showScene = !isMobile && !reducedMotion

  return (
    <section className="work" id="work">
      <header className="work-head section">
        <p className="tag"><Scramble text="03 — Selected Work" /></p>
        <RevealLines
          as="h2"
          className="work-heading"
          lines={['Five projects,', 'five landscapes']}
        />
      </header>
      <div className="plates">
        {projects.map((project, i) => (
          <Plate key={project.index} project={project} index={i} showScene={showScene} />
        ))}
      </div>
    </section>
  )
}
