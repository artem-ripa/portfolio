import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import './Cursor.css'

/**
 * Кастомний курсор: точка йде за мишею миттєво, кільце — з інерцією.
 * На touch-пристроях не рендериться взагалі.
 */
export default function Cursor() {
  const [enabled] = useState(
    () => window.matchMedia('(pointer: fine)').matches,
  )
  const dotRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!enabled) return
    document.documentElement.classList.add('custom-cursor')

    const dotX = gsap.quickTo(dotRef.current, 'x', { duration: 0.08, ease: 'power2.out' })
    const dotY = gsap.quickTo(dotRef.current, 'y', { duration: 0.08, ease: 'power2.out' })
    const ringX = gsap.quickTo(ringRef.current, 'x', { duration: 0.45, ease: 'power3.out' })
    const ringY = gsap.quickTo(ringRef.current, 'y', { duration: 0.45, ease: 'power3.out' })

    const onMove = (e: MouseEvent) => {
      dotX(e.clientX)
      dotY(e.clientY)
      ringX(e.clientX)
      ringY(e.clientY)

      // кільце розкривається над інтерактивними елементами
      const interactive = (e.target as HTMLElement).closest('a, button, [data-cursor]')
      ringRef.current?.classList.toggle('is-active', !!interactive)
    }

    window.addEventListener('mousemove', onMove, { passive: true })
    return () => {
      window.removeEventListener('mousemove', onMove)
      document.documentElement.classList.remove('custom-cursor')
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <>
      <div ref={dotRef} className="cursor-dot" aria-hidden="true" />
      <div ref={ringRef} className="cursor-ring" aria-hidden="true" />
    </>
  )
}
