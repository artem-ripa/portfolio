import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { ContactShadows, PerspectiveCamera } from '@react-three/drei'
import * as THREE from 'three'
import DuneField, { type DunePalette } from '../three/DuneField'
import StudioEnv from '../three/StudioEnv'
import { isLowEnd, SPHERE_SEGS } from '../three/quality'

export type PlateVariant = 'canyon' | 'dunes' | 'cairn' | 'arch' | 'silk'

type ProgressRef = React.MutableRefObject<number>

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

/* ── Кернь: гладкі дзен-камені, складені пірамідою ──────────── */

const CAIRN_STONES = [
  { scale: [1.7, 0.62, 1.35] as const, y: -1.35, rotZ: 0.04, color: '#ece3d2' },
  { scale: [1.18, 0.5, 0.98] as const, y: -0.28, rotZ: -0.06, color: '#d9cdb6' },
  { scale: [0.78, 0.38, 0.66] as const, y: 0.55, rotZ: 0.05, color: '#c4b69c' },
  { scale: [0.42, 0.26, 0.38] as const, y: 1.14, rotZ: -0.04, color: '#efe6d4' },
]

function Cairn({ progress }: { progress: ProgressRef }) {
  const group = useRef<THREE.Group>(null)
  const stoneRefs = useRef<(THREE.Mesh | null)[]>([])

  useFrame((state) => {
    const g = group.current
    if (!g) return
    const p = progress.current
    g.rotation.y = p * 1.1 - 0.3 + state.pointer.x * 0.08
    g.position.y = -0.1 + p * 0.3

    // камені опускаються з неба і складаються в кернь один за одним
    stoneRefs.current.forEach((mesh, i) => {
      if (!mesh) return
      const k = smoothstep(0.1 + i * 0.07, 0.34 + i * 0.07, p)
      const target = CAIRN_STONES[i]
      mesh.position.y = target.y + (1 - k) * 4.5
      const s = 0.7 + 0.3 * k
      mesh.scale.set(target.scale[0] * s, target.scale[1] * s, target.scale[2] * s)
    })
  })

  return (
    <>
      <group ref={group}>
        {CAIRN_STONES.map((stone, i) => (
          <mesh
            key={i}
            ref={(el) => {
              stoneRefs.current[i] = el
            }}
            position={[0, stone.y, 0]}
            rotation={[0, i * 0.7, stone.rotZ]}
            scale={[...stone.scale]}
          >
            <sphereGeometry args={[1, SPHERE_SEGS[0], SPHERE_SEGS[1]]} />
            {isLowEnd ? (
              <meshStandardMaterial color={stone.color} roughness={0.4} metalness={0} />
            ) : (
              <meshPhysicalMaterial
                color={stone.color}
                roughness={0.32}
                metalness={0}
                clearcoat={0.55}
                clearcoatRoughness={0.3}
                envMapIntensity={0.9}
              />
            )}
          </mesh>
        ))}
      </group>
      {!isLowEnd && (
        <ContactShadows
          position={[0, -2.05, 0]}
          opacity={0.38}
          scale={9}
          blur={2.8}
          far={3}
          resolution={256}
          color="#6b5638"
        />
      )}
    </>
  )
}

/* ── Архітектура: колони виростають із плити в темпі скролу ── */

const COLUMN_HEIGHT = 3.35
const SLAB_TOP = 0.28

function ArchComposition({ progress }: { progress: ProgressRef }) {
  const group = useRef<THREE.Group>(null)
  const columnRefs = useRef<(THREE.Mesh | null)[]>([])

  const columns = useMemo(() => {
    const cols: [number, number][] = []
    for (const x of [-2.6, -0.9, 0.9, 2.6]) for (const z of [-1.5, 1.5]) cols.push([x, z])
    return cols
  }, [])

  useFrame((state) => {
    const g = group.current
    if (!g) return
    const p = progress.current
    // камера "об'їжджає" будову разом зі скролом
    g.rotation.y = -0.4 + p * 0.55 + state.pointer.x * 0.04

    // колони виростають із плити одна за одною — будівництво в темпі скролу
    columnRefs.current.forEach((mesh, i) => {
      if (!mesh) return
      const k = smoothstep(0.12 + i * 0.05, 0.38 + i * 0.05, p)
      const scaleY = 0.06 + 0.94 * k
      mesh.scale.y = scaleY
      mesh.position.y = SLAB_TOP + (COLUMN_HEIGHT * scaleY) / 2
    })
  })

  // будмайданчик на світанку: фундаментна плита + вертикальні колони,
  // ще без даху — оммаж першому кадру референс-відео
  return (
    <group ref={group} position={[0, -1.55, 0]}>
      <mesh position={[0, 0.14, 0]} receiveShadow castShadow>
        <boxGeometry args={[7.2, 0.28, 4.6]} />
        <meshStandardMaterial color="#ded2b8" roughness={0.9} />
      </mesh>
      <mesh position={[2.4, 0.42, 0]} receiveShadow castShadow>
        <boxGeometry args={[2.2, 0.28, 4.6]} />
        <meshStandardMaterial color="#e4d8be" roughness={0.9} />
      </mesh>
      {columns.map(([x, z], i) => (
        <mesh
          key={`${x}:${z}`}
          ref={(el) => {
            columnRefs.current[i] = el
          }}
          position={[x, SLAB_TOP + COLUMN_HEIGHT / 2, z]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.22, COLUMN_HEIGHT, 0.22]} />
          <meshStandardMaterial color="#e9decb" roughness={0.85} />
        </mesh>
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[80, 80]} />
        <meshStandardMaterial color="#e9dcbe" roughness={1} />
      </mesh>
    </group>
  )
}

/* ── Палітри польових варіантів ─────────────────────────────── */

const FIELD_PRESETS: Record<
  Exclude<PlateVariant, 'cairn' | 'arch'>,
  { palette: DunePalette; amp: number; freq: number; tilt: number; camY: number }
> = {
  canyon: {
    palette: { low: '#7c4c2e', mid: '#b0713f', high: '#e8bd85', sky: '#f4e2c0' },
    amp: 2.5,
    freq: 0.085,
    tilt: -Math.PI / 2.35,
    camY: 1.1,
  },
  dunes: {
    palette: { low: '#a56a3e', mid: '#d99e63', high: '#f8dcab', sky: '#f7e6c4' },
    amp: 1.25,
    freq: 0.11,
    tilt: -Math.PI / 2.25,
    camY: 2.1,
  },
  silk: {
    palette: { low: '#b0714b', mid: '#e0b992', high: '#faf0dd', sky: '#f6ead6' },
    amp: 0.85,
    freq: 0.32,
    tilt: -Math.PI / 3.1,
    camY: 1.3,
  },
}

/* ── Контент вʼюшки одного плейта ───────────────────────────── */

type Props = {
  variant: PlateVariant
  progress: ProgressRef
}

/** Сцена одного "кіноплейта" — рендериться вʼюшкою спільного канваса. */
export default function PlateScene({ variant, progress }: Props) {
  if (variant === 'cairn') {
    return (
      <>
        <color attach="background" args={['#f1e9d8']} />
        <PerspectiveCamera makeDefault position={[0, 0.25, 7.8]} fov={38} />
        {!isLowEnd && <StudioEnv />}
        <hemisphereLight args={['#fdf7ea', '#a8946f', isLowEnd ? 0.85 : 0.5]} />
        <directionalLight position={[4.5, 5, 3]} intensity={1.6} color="#ffedd6" />
        <directionalLight position={[-4, 0, 2]} intensity={0.3} color="#d9c6a6" />
        <Cairn progress={progress} />
      </>
    )
  }

  if (variant === 'arch') {
    return (
      <>
        <color attach="background" args={['#f2e0c0']} />
        <PerspectiveCamera makeDefault position={[10, 1.3, 11.5]} fov={26} />
        <fog attach="fog" args={['#f2e0c0', 12, 34]} />
        <hemisphereLight args={['#fdf3e0', '#b09a72', isLowEnd ? 0.95 : 0.65]} />
        <directionalLight
          position={[-8, 4.5, 5]}
          intensity={2.6}
          color="#ffdfae"
          castShadow={!isLowEnd}
          shadow-mapSize={[1024, 1024]}
          shadow-camera-left={-9}
          shadow-camera-right={9}
          shadow-camera-top={9}
          shadow-camera-bottom={-9}
        />
        <ArchComposition progress={progress} />
      </>
    )
  }

  const preset = FIELD_PRESETS[variant]
  return (
    <>
      <color attach="background" args={[preset.palette.sky]} />
      <PerspectiveCamera makeDefault position={[0, preset.camY, 7.5]} fov={44} />
      <DuneField
        palette={preset.palette}
        amp={preset.amp}
        freq={preset.freq}
        tilt={preset.tilt}
        progress={progress}
      />
    </>
  )
}
