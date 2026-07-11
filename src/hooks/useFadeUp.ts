import { useEffect, type RefObject } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/**
 * Fade-up зі стаггером для дочірніх елементів секції,
 * коли вона входить у вʼюпорт.
 */
export function useFadeUp(
  ref: RefObject<HTMLElement | null>,
  selector: string,
  options: { y?: number; stagger?: number } = {},
) {
  const { y = 48, stagger = 0.12 } = options

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const targets = el.querySelectorAll(selector)
    if (!targets.length) return

    const tween = gsap.fromTo(
      targets,
      { y, autoAlpha: 0 },
      {
        y: 0,
        autoAlpha: 1,
        duration: 1.1,
        ease: 'power3.out',
        stagger,
        scrollTrigger: {
          trigger: el,
          start: 'top 82%',
          once: true,
        },
      },
    )

    return () => {
      tween.scrollTrigger?.kill()
      tween.kill()
    }
  }, [ref, selector, y, stagger])
}
