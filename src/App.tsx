import { lazy, Suspense, useEffect } from 'react'
import { useLenis } from './hooks/useLenis'
import { useIsMobile } from './hooks/useIsMobile'
import { useReducedMotion } from './hooks/useReducedMotion'
import Header from './components/Header'
import Cursor from './components/Cursor'
import Grain from './components/Grain'
import ScrollDial from './components/ScrollDial'

// єдиний WebGL-канвас (тягне three) — вантажиться ліниво
const SceneCanvas = lazy(() => import('./components/SceneCanvas'))
import Hero from './components/sections/Hero'
import Intro from './components/sections/Intro'
import Services from './components/sections/Services'
import Work from './components/sections/Work'
import Stack from './components/sections/Stack'
import Stats from './components/sections/Stats'
import Process from './components/sections/Process'
import Contact from './components/sections/Contact'
import Footer from './components/sections/Footer'

export default function App() {
  const lenisRef = useLenis()
  const isMobile = useIsMobile()
  const reducedMotion = useReducedMotion()
  const scenesEnabled = !isMobile && !reducedMotion

  // прогріваємо ліниві webgl-чанки одразу після першого рендеру,
  // щоб сцени зʼявлялися миттєво, коли користувач доскролить
  useEffect(() => {
    if (!scenesEnabled) return
    const id = window.setTimeout(() => {
      import('./components/PlateScene')
      import('./components/ClayScene')
      import('./components/LaptopScene')
    }, 600)
    return () => window.clearTimeout(id)
  }, [scenesEnabled])

  // якорі йдуть через Lenis — плавний скрол не ламає навігацію
  const scrollTo = (target: string) => {
    lenisRef.current?.scrollTo(target, { offset: 0, duration: 1.4 })
  }

  return (
    <>
      <Header onNavigate={scrollTo} />
      <main>
        <Hero />
        <Intro />
        <Services />
        <Work />
        <Stack />
        <Stats />
        <Process />
        <Contact />
      </main>
      <Footer />
      {scenesEnabled && (
        <Suspense fallback={null}>
          <SceneCanvas />
        </Suspense>
      )}
      <ScrollDial />
      <Grain />
      <Cursor />
    </>
  )
}
