import { useRef } from 'react'
import { process } from '../../data/content'
import { useFadeUp } from '../../hooks/useFadeUp'
import Scramble from '../ui/Scramble'
import './Process.css'

export default function Process() {
  const ref = useRef<HTMLElement>(null)
  useFadeUp(ref, '.process-step', { stagger: 0.15 })

  return (
    <section className="section process" id="process" ref={ref}>
      <p className="tag"><Scramble text="06 — Process" /></p>
      <div className="process-grid">
        {process.map((step) => (
          <div className="process-step" key={step.index}>
            <span className="process-index">{step.index}</span>
            <h3 className="process-title">{step.title}</h3>
            <p className="process-desc">{step.description}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
