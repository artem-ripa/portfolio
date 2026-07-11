import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { manifesto, manifestoAccents } from '../../data/content'
import Scramble from '../ui/Scramble'
import './Intro.css'

gsap.registerPlugin(ScrollTrigger)

/**
 * Маніфест зі scrub-підсвіткою: слова проявляються з блідого в чорнило
 * рівно в темпі скролу — читач "фарбує" текст власним рухом.
 */
export default function Intro() {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const words = el.querySelectorAll<HTMLElement>('.manifesto-word')

    const tween = gsap.to(words, {
      color: (i, target) =>
        (target as HTMLElement).dataset.accent === 'true'
          ? 'var(--accent)'
          : 'var(--ink)',
      ease: 'none',
      stagger: 0.6,
      scrollTrigger: {
        trigger: el,
        start: 'top 78%',
        end: 'bottom 45%',
        scrub: true,
      },
    })

    return () => {
      tween.scrollTrigger?.kill()
      tween.kill()
    }
  }, [])

  return (
    <section className="section intro" id="intro" ref={ref}>
      <p className="tag"><Scramble text="01 — Manifesto" /></p>
      <h2 className="manifesto">
        {manifesto.split(' ').map((word, i) => (
          <span
            className="manifesto-word"
            data-accent={manifestoAccents.includes(word)}
            key={i}
          >
            {word}{' '}
          </span>
        ))}
      </h2>
    </section>
  )
}
