import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const POOL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#/\\—'

type Props = {
  text: string
  className?: string
  /** true — стартувати одразу при монтуванні */
  immediate?: boolean
  delay?: number
}

/**
 * Decode-ефект у дусі GSAP.com: лейбл "розшифровується" зліва направо
 * з випадкових символів. Один короткий interval на елемент, запускається
 * один раз при появі у вʼюпорті.
 */
export default function Scramble({ text, className, immediate = false, delay = 0 }: Props) {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    let interval: number | undefined
    let timeout: number | undefined

    const run = () => {
      const total = 16 // тіків анімації
      let tick = 0
      interval = window.setInterval(() => {
        tick++
        const settled = Math.floor((tick / total) * text.length)
        let out = ''
        for (let i = 0; i < text.length; i++) {
          const c = text[i]
          if (i < settled || c === ' ') out += c
          else out += POOL[Math.floor(Math.random() * POOL.length)]
        }
        el.textContent = out
        if (tick >= total) {
          el.textContent = text
          window.clearInterval(interval)
        }
      }, 34)
    }

    if (immediate) {
      timeout = window.setTimeout(run, delay * 1000)
      return () => {
        window.clearTimeout(timeout)
        window.clearInterval(interval)
      }
    }

    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top 92%',
      once: true,
      onEnter: run,
    })
    return () => {
      st.kill()
      window.clearInterval(interval)
    }
  }, [text, immediate, delay])

  return (
    <span ref={ref} className={className} aria-label={text}>
      {text}
    </span>
  )
}
