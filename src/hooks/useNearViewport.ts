import { useEffect, useState, type RefObject } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/**
 * true, коли елемент близько до вʼюпорту (із запасом marginVh відсотків
 * висоти екрана) — важкі WebGL-сцени монтуються тільки поруч зі скролом.
 * Реалізовано через ScrollTrigger, а не IntersectionObserver: скрол-стан
 * уже живе в GSAP, і це працює однаково в усіх браузерах.
 */
export function useNearViewport(
  ref: RefObject<Element | null>,
  marginVh = 25,
): boolean {
  const [near, setNear] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const st = ScrollTrigger.create({
      trigger: el as Element,
      start: `top ${100 + marginVh}%`,
      end: `bottom ${-marginVh}%`,
      onToggle: (self) => setNear(self.isActive),
    })
    setNear(st.isActive)
    return () => st.kill()
  }, [ref, marginVh])

  return near
}
