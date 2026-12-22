import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { PerspectiveCamera, ContactShadows, useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import StudioEnv from '../three/StudioEnv'
import { isLowEnd } from '../three/quality'

gsap.registerPlugin(ScrollTrigger)

const MODEL_URL = `${import.meta.env.BASE_URL}models/mac.glb`
const DRACO_PATH = `${import.meta.env.BASE_URL}draco/`

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

/* кут кришки: 1.575 = закрита, -0.425 = відкрита (з оригінальної моделі) */
const HINGE_CLOSED = 1.575
const HINGE_OPEN = -0.425

/**
 * Малюємо "екран" один раз у 2D-канвас: тепла IDE в палітрі сайту —
 * вікно редактора, traffic lights, рядки коду теракотою і кремом.
 */
function createScreenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 352
  const ctx = canvas.getContext('2d')!

  // фон дисплея
  ctx.fillStyle = '#191510'
  ctx.fillRect(0, 0, 512, 352)

  // заголовок вікна
  ctx.fillStyle = '#2b2216'
  ctx.fillRect(24, 22, 464, 30)
  const dots = ['#c96a3d', '#d9b26a', '#8d8577']
  dots.forEach((color, i) => {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.arc(44 + i * 22, 37, 6, 0, Math.PI * 2)
    ctx.fill()
  })

  // рядки "коду"
  const lines: Array<[number, number, string]> = [
    [64, 150, '#c96a3d'],
    [96, 260, '#e8dcc2'],
    [96, 330, '#9a917f'],
    [128, 210, '#e8dcc2'],
    [64, 120, '#c96a3d'],
    [96, 300, '#9a917f'],
    [128, 180, '#e8dcc2'],
    [96, 240, '#9a917f'],
    [64, 90, '#c96a3d'],
  ]
  lines.forEach(([indent, width, color], i) => {
    ctx.fillStyle = color
    ctx.fillRect(indent, 78 + i * 26, width, 10)
  })

  // курсор
  ctx.fillStyle = '#c96a3d'
  ctx.fillRect(64 + 100, 78 + 9 * 26, 10, 14)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.flipY = false // конвенція glTF
  return texture
}

function MacBook({ triggerSelector }: { triggerSelector: string }) {
  const root = useRef<THREE.Group>(null)
  const lid = useRef<THREE.Group>(null)
  const glow = useRef<THREE.PointLight>(null)
  const progress = useRef(0)

  const { nodes, materials } = useGLTF(MODEL_URL, DRACO_PATH) as unknown as {
    nodes: Record<string, THREE.Mesh>
    materials: Record<string, THREE.MeshStandardMaterial>
  }

  // свій контент екрана замість заводської текстури
  const screenMaterial = useMemo(() => {
    const texture = createScreenTexture()
    return new THREE.MeshBasicMaterial({ map: texture, toneMapped: false })
  }, [])
  useEffect(() => {
    return () => {
      screenMaterial.map?.dispose()
      screenMaterial.dispose()
    }
  }, [screenMaterial])

  useEffect(() => {
    const st = ScrollTrigger.create({
      trigger: triggerSelector,
      start: 'top bottom',
      // остання секція: 'bottom top' недосяжний, тому міряємо до низу сторінки
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        progress.current = self.progress
      },
    })
    return () => st.kill()
  }, [triggerSelector])

  useFrame((state) => {
    const g = root.current
    const l = lid.current
    if (!g || !l) return
    const t = state.clock.elapsedTime
    const p = progress.current

    // кришка відкривається в темпі скролу — головна трансформація сцени
    const open = smoothstep(0.12, 0.8, p)
    l.rotation.x = HINGE_CLOSED + (HINGE_OPEN - HINGE_CLOSED) * open

    // світло від дисплея вмикається разом із відкриттям
    if (glow.current) glow.current.intensity = open * 1.4

    g.position.y = -0.42 + Math.sin(t * 0.5) * 0.05
    g.rotation.y = -0.35 + p * 0.3 + state.pointer.x * 0.06
    g.rotation.x = 0.18 - state.pointer.y * 0.03
  })

  return (
    <group ref={root} position={[1.45, -0.42, 0]} scale={0.23}>
      {/* кришка з дисплеєм — півот шарніра з оригінальної моделі */}
      <group ref={lid} rotation={[HINGE_CLOSED, 0, 0]} position={[0, -0.04, 0.41]}>
        <group position={[0, 2.96, -0.13]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh geometry={nodes.Cube008.geometry} material={materials.aluminium} />
          <mesh geometry={nodes.Cube008_1.geometry} material={materials['matte.001']} />
          <mesh geometry={nodes.Cube008_2.geometry} material={screenMaterial} />
        </group>
      </group>
      {/* клавіатура, корпус, тачпад, тачбар */}
      <mesh geometry={nodes.keyboard.geometry} material={materials.keys} position={[1.79, 0, 3.45]} />
      <group position={[0, -0.1, 3.39]}>
        <mesh geometry={nodes.Cube002.geometry} material={materials.aluminium} />
        <mesh geometry={nodes.Cube002_1.geometry} material={materials.trackpad} />
      </group>
      <mesh geometry={nodes.touchbar.geometry} material={materials.touchbar} position={[0, -0.03, 1.2]} />

      {/* тепле світло від дисплея на клавіатуру */}
      <pointLight ref={glow} position={[0, 3, 3]} color="#ffdfae" intensity={0} distance={14} />
    </group>
  )
}

useGLTF.preload(MODEL_URL, DRACO_PATH)

/** Реалістичний MacBook Pro (glTF), що відкривається скролом — вʼюшка Contact. */
export default function LaptopScene({ triggerSelector }: { triggerSelector: string }) {
  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 1.6, 5.8]} rotation={[-0.2, 0, 0]} fov={38} />
      {!isLowEnd && <StudioEnv />}
      <hemisphereLight args={['#fdf7ea', '#b6a684', isLowEnd ? 0.9 : 0.55]} />
      <directionalLight position={[4, 5, 3]} intensity={1.3} color="#ffedd6" />
      <directionalLight position={[-4, 2.5, -3]} intensity={1.6} color="#ffd9a8" />
      <MacBook triggerSelector={triggerSelector} />
      {!isLowEnd && (
        <ContactShadows
          position={[1.45, -1.05, 0]}
          opacity={0.35}
          scale={7}
          blur={2.6}
          far={2.5}
          resolution={256}
          color="#5c4a30"
        />
      )}
    </>
  )
}
