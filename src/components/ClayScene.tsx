import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { PerspectiveCamera } from '@react-three/drei'
import * as THREE from 'three'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import StudioEnv from '../three/StudioEnv'
import { isLowEnd } from '../three/quality'

gsap.registerPlugin(ScrollTrigger)

const KNURL_COUNT = isLowEnd ? 48 : 84

/* корпус "об'єктива": стек циліндрів [радіус, висота, y] */
const BODY: Array<[number, number, number]> = [
  [1.26, 0.26, -1.08],
  [1.1, 0.52, -0.7],
  [1.3, 0.14, -0.4],
  [1.06, 0.58, -0.05],
  [1.2, 0.12, 0.31],
  [0.95, 0.5, 0.62],
  [0.8, 0.22, 0.97],
]

/** Кільце дрібного кнурлінгу — сотня рисок одним draw-call через InstancedMesh. */
function KnurlRing({ radius, y, height }: { radius: number; y: number; height: number }) {
  const ref = useRef<THREE.InstancedMesh>(null)

  useEffect(() => {
    const mesh = ref.current
    if (!mesh) return
    const matrix = new THREE.Matrix4()
    const quat = new THREE.Quaternion()
    const euler = new THREE.Euler()
    const pos = new THREE.Vector3()
    const scale = new THREE.Vector3(1, 1, 1)
    for (let i = 0; i < KNURL_COUNT; i++) {
      const angle = (i / KNURL_COUNT) * Math.PI * 2
      pos.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius)
      euler.set(0, -angle, 0)
      quat.setFromEuler(euler)
      matrix.compose(pos, quat, scale)
      mesh.setMatrixAt(i, matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  }, [radius, y, height])

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, KNURL_COUNT]}>
      <boxGeometry args={[0.05, height, 0.05]} />
      <meshStandardMaterial color="#3b342a" roughness={0.5} metalness={isLowEnd ? 0.25 : 0.6} />
    </instancedMesh>
  )
}

function Instrument({ triggerSelector }: { triggerSelector: string }) {
  const spin = useRef<THREE.Group>(null)
  const progress = useRef(0)

  // прогрес секції (0..1) обертає інструмент — скрол = точне юстування
  useEffect(() => {
    const st = ScrollTrigger.create({
      trigger: triggerSelector,
      start: 'top bottom',
      end: 'bottom top',
      scrub: true,
      onUpdate: (self) => {
        progress.current = self.progress
      },
    })
    return () => st.kill()
  }, [triggerSelector])

  useFrame((state) => {
    const g = spin.current
    if (!g) return
    const t = state.clock.elapsedTime
    const p = progress.current
    g.rotation.y = p * Math.PI * 2 + t * 0.06
    g.position.y = Math.sin(t * 0.5) * 0.06
  })

  const metal = isLowEnd
    ? { roughness: 0.55, metalness: 0.25 }
    : { roughness: 0.42, metalness: 0.55 }

  return (
    // нахил як у макрозйомці — бачимо корпус по діагоналі
    <group rotation={[0.5, 0, -0.35]}>
      <group ref={spin}>
        {BODY.map(([radius, height, y], i) => (
          <mesh key={i} position={[0, y, 0]}>
            <cylinderGeometry args={[radius, radius, height, 64]} />
            <meshStandardMaterial color="#2c261e" {...metal} envMapIntensity={0.9} />
          </mesh>
        ))}

        {/* два пояси кнурлінгу — фокусувальне й діафрагмове кільця */}
        <KnurlRing radius={1.11} y={-0.7} height={0.46} />
        <KnurlRing radius={1.07} y={-0.05} height={0.5} />

        {/* фірмове теракотове кільце */}
        <mesh position={[0, 0.31, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.21, 0.028, 20, 96]} />
          <meshStandardMaterial color="#b4552d" roughness={0.35} metalness={0.3} />
        </mesh>

        {/* передня лінза — темне опукле скло */}
        <mesh position={[0, 1.12, 0]} scale={[1, 0.32, 1]}>
          <sphereGeometry args={[0.66, 48, 32]} />
          {isLowEnd ? (
            <meshStandardMaterial color="#16120d" roughness={0.15} metalness={0.4} />
          ) : (
            <meshPhysicalMaterial
              color="#16120d"
              roughness={0.06}
              metalness={0.3}
              clearcoat={1}
              clearcoatRoughness={0.1}
              envMapIntensity={1.3}
            />
          )}
        </mesh>
      </group>
    </group>
  )
}

/** Прецизійний "об'єктив" — контент вʼюшки спільного канваса. */
export default function ClayScene({ triggerSelector }: { triggerSelector: string }) {
  return (
    <>
      {/* камера далі, ніж було: вʼюшка вужча за екран, інакше об'єкт обрізається */}
      <PerspectiveCamera makeDefault position={[0, 0.2, 7.2]} fov={40} />
      {!isLowEnd && <StudioEnv />}
      <hemisphereLight args={['#fdf7ea', '#b6a684', isLowEnd ? 0.8 : 0.45]} />
      <directionalLight position={[4, 5, 3]} intensity={1.3} color="#ffedd6" />
      {/* золотий контровий — як у макрозйомці з референсу */}
      <directionalLight position={[-4, 2.5, -3]} intensity={1.9} color="#ffd9a8" />
      <Instrument triggerSelector={triggerSelector} />
    </>
  )
}
