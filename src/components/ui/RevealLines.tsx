import { useEffect, useRef, type ElementType } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

type Props = {
  lines: string[]
  as?: ElementType
  className?: string
  /** true — анімувати одразу при монтуванні (hero), false — при скролі у вʼюпорт */
  immediate?: boolean
  delay?: number
}

/**
 * Line-by-line reveal: кожен рядок захований маскою (overflow: hidden)
 * і виїжджає знизу. Початковий зсув задано в CSS (.reveal-line > span),
 * тому до старту JS тексту не видно і не буває "стрибка".
 */
export default function RevealLines({
  lines,
  as: Tag = 'div',
  className,
  immediate = false,
  delay = 0,
}: Props) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const spans = el.querySelectorAll<HTMLElement>('.reveal-line > span')

    const tween = gsap.to(spans, {
      y: 0,
      duration: 1.2,
      ease: 'power4.out',
      stagger: 0.09,
      delay,
      ...(immediate
        ? {}
        : {
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              once: true,
            },
          }),
    })

    return () => {
      tween.scrollTrigger?.kill()
      tween.kill()
    }
  }, [immediate, delay])

  return (
    <Tag ref={ref} className={className}>
      {lines.map((line, i) => (
        <span className="reveal-line" key={i}>
          <span>{line}</span>
        </span>
      ))}
    </Tag>
  )
}
