import { useRef } from 'react'
import { stack } from '../../data/content'
import { useNearViewport } from '../../hooks/useNearViewport'
import Scramble from '../ui/Scramble'
import './Stack.css'

/** Нескінченний marquee: список дублюється, CSS-анімація зсуває на -50%. */
function MarqueeRow({ items, reverse = false }: { items: string[]; reverse?: boolean }) {
  const doubled = [...items, ...items]
  return (
    <div className={`marquee ${reverse ? 'marquee--reverse' : ''}`}>
      <div className="marquee-track">
        {doubled.map((item, i) => (
          <span className="marquee-item" key={i} aria-hidden={i >= items.length}>
            {item}
            <span className="marquee-dot">●</span>
          </span>
        ))}
      </div>
    </div>
  )
}

export default function Stack() {
  const ref = useRef<HTMLElement>(null)
  // поза екраном marquee ставиться на паузу — не гріємо компоузер даремно
  const near = useNearViewport(ref, 10)

  return (
    <section className={`section stack ${near ? '' : 'stack--paused'}`} id="stack" ref={ref}>
      <p className="tag"><Scramble text="04 — Stack" /></p>
      <div className="stack-marquees">
        <MarqueeRow items={stack} />
        <MarqueeRow items={[...stack].reverse()} reverse />
      </div>
    </section>
  )
}
