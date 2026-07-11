import { useEffect, useRef, type ElementType } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

type Props = {
  text: string
  as?: ElementType
  className?: string
  /** true — анімувати одразу при монтуванні (hero), false — при скролі у вʼюпорт */
  immediate?: boolean
  delay?: number
}

/**
 * Посимвольний reveal: кожна літера захована маскою і виїжджає знизу
 * з легким нахилом, зі стаггером зліва направо. Тільки transform —
 * дешево навіть на слабких пристроях.
 */
export default function RevealChars({
  text,
  as: Tag = 'span',
  className,
  immediate = false,
  delay = 0,
}: Props) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const chars = el.querySelectorAll<HTMLElement>('.reveal-char > span')

    const tween = gsap.to(chars, {
      y: 0,
      rotate: 0,
      duration: 0.9,
      ease: 'power4.out',
      stagger: 0.032,
      delay,
      ...(immediate
        ? {}
        : {
            scrollTrigger: {
              trigger: el,
              start: 'top 90%',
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
    <Tag ref={ref} className={className} aria-label={text}>
      {Array.from(text).map((char, i) => (
        <span className="reveal-char" key={i} aria-hidden="true">
          <span>{char === ' ' ? ' ' : char}</span>
        </span>
      ))}
    </Tag>
  )
}
