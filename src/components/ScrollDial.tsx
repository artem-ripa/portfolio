import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './ScrollDial.css'

gsap.registerPlugin(ScrollTrigger)

const RADIUS = 17
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

/**
 * Круговий "прилад" прогресу скролу: кільце заповнюється, шкала
 * обертається, відсоток тікає. Всі оновлення — прямі DOM-записи
 * transform/тексту, без React-рендерів.
 */
export default function ScrollDial() {
  const arcRef = useRef<SVGCircleElement>(null)
  const ticksRef = useRef<SVGGElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const st = ScrollTrigger.create({
      trigger: document.body,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        const p = self.progress
        if (arcRef.current) {
          arcRef.current.style.strokeDashoffset = String(CIRCUMFERENCE * (1 - p))
        }
        if (ticksRef.current) {
          ticksRef.current.style.transform = `rotate(${p * 270}deg)`
        }
        if (labelRef.current) {
          labelRef.current.textContent = String(Math.round(p * 100)).padStart(3, '0')
        }
      },
    })
    return () => st.kill()
  }, [])

  return (
    <div className="scroll-dial" aria-hidden="true">
      <svg viewBox="0 0 44 44" width="44" height="44">
        {/* шкала з рисок, обертається зі скролом */}
        <g ref={ticksRef} className="scroll-dial-ticks">
          {Array.from({ length: 24 }).map((_, i) => (
            <line
              key={i}
              x1="22"
              y1="2.5"
              x2="22"
              y2={i % 6 === 0 ? '6.5' : '4.5'}
              transform={`rotate(${(i / 24) * 360} 22 22)`}
            />
          ))}
        </g>
        {/* фонове кільце + дуга прогресу */}
        <circle className="scroll-dial-track" cx="22" cy="22" r={RADIUS} />
        <circle
          ref={arcRef}
          className="scroll-dial-arc"
          cx="22"
          cy="22"
          r={RADIUS}
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE}
        />
      </svg>
      <span className="scroll-dial-label">
        <span ref={labelRef}>000</span>%
      </span>
    </div>
  )
}
