import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { stats } from '../../data/content'
import { useFadeUp } from '../../hooks/useFadeUp'
import Scramble from '../ui/Scramble'
import './Stats.css'

gsap.registerPlugin(ScrollTrigger)

export default function Stats() {
  const ref = useRef<HTMLElement>(null)
  useFadeUp(ref, '.stat-item', { stagger: 0.15 })

  // числа докручуються від нуля, коли секція входить у вʼюпорт
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const values = el.querySelectorAll<HTMLElement>('.stat-value[data-count]')
    const tweens: gsap.core.Tween[] = []

    values.forEach((valueEl) => {
      const target = Number(valueEl.dataset.count)
      const pad = Number(valueEl.dataset.pad)
      const suffix = valueEl.dataset.suffix ?? ''
      const counter = { value: 0 }

      tweens.push(
        gsap.to(counter, {
          value: target,
          duration: 1.6,
          ease: 'power2.out',
          scrollTrigger: { trigger: el, start: 'top 80%', once: true },
          onUpdate: () => {
            const n = Math.round(counter.value)
            valueEl.textContent =
              (pad ? String(n).padStart(pad, '0') : String(n)) + suffix
          },
        }),
      )
    })

    return () => {
      tweens.forEach((tween) => {
        tween.scrollTrigger?.kill()
        tween.kill()
      })
    }
  }, [])

  return (
    <section className="section stats" id="stats" ref={ref}>
      <p className="tag"><Scramble text="05 — Numbers" /></p>
      <div className="stats-grid">
        {stats.map((stat) => (
          <div className="stat-item" key={stat.label}>
            {stat.count > 0 ? (
              <span
                className="stat-value"
                data-count={stat.count}
                data-pad={stat.pad}
                data-suffix={stat.suffix}
              >
                {stat.value}
              </span>
            ) : (
              <span className="stat-value">{stat.value}</span>
            )}
            <span className="stat-label">{stat.label}</span>
          </div>
        ))}
      </div>
    </section>
  )
}
