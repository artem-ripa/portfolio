import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { FIELD_SEGMENTS } from './quality'

/* Simplex noise (Ashima / MIT) */
export const SNOISE = /* glsl */ `
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3 permute(vec3 x) { return mod289(((x * 34.0) + 10.0) * x); }
float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod289(i);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}
`

export const VERTEX = /* glsl */ `
uniform float uTime;
uniform float uAmp;
uniform float uFreq;
varying float vElev;
varying float vFog;
varying vec3 vNormalW;
${SNOISE}

/* для нормалей досить двох октав — дрібна рябизна на нахил майже не впливає */
float duneHeightCoarse(vec2 p, float t) {
  float e = snoise(vec2(p.x * uFreq + t, p.y * uFreq * 1.15 - t * 0.6)) * uAmp;
  e += snoise(vec2(p.x * uFreq * 2.7 - t * 0.4, p.y * uFreq * 2.9 + t * 0.3)) * uAmp * 0.33;
  return e;
}

void main() {
  vec3 pos = position;
  float t = uTime * 0.05;
  float e0 = duneHeightCoarse(pos.xy, t);
  // дрібна рябизна додається поверх грубого рельєфу
  float e = e0 + snoise(vec2(pos.x * uFreq * 7.5, pos.y * uFreq * 8.0 + t * 1.2)) * uAmp * 0.06;
  pos.z += e;
  vElev = e / max(uAmp, 0.0001);

  // аналітична нормаль (градієнт висоти) — гладке освітлення без фасеток
  float eps = 0.25;
  float ex = duneHeightCoarse(pos.xy + vec2(eps, 0.0), t);
  float ey = duneHeightCoarse(pos.xy + vec2(0.0, eps), t);
  vec3 nLocal = normalize(vec3(-(ex - e0) / eps, -(ey - e0) / eps, 1.0));
  vNormalW = normalize(mat3(modelMatrix) * nLocal);

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  vFog = smoothstep(4.5, 15.0, -mv.z);
  gl_Position = projectionMatrix * mv;
}
`

export const FRAGMENT = /* glsl */ `
uniform vec3 uLow;
uniform vec3 uMid;
uniform vec3 uHigh;
uniform vec3 uBg;
varying float vElev;
varying float vFog;
varying vec3 vNormalW;
void main() {
  vec3 col = mix(uLow, uMid, smoothstep(-1.15, 0.15, vElev));
  col = mix(col, uHigh, smoothstep(0.15, 1.2, vElev));

  // низьке тепле сонце ліпить схили
  vec3 nrm = normalize(vNormalW);
  vec3 sun = normalize(vec3(-0.55, 0.4, 0.45));
  float diff = clamp(dot(nrm, sun), 0.0, 1.0);
  col *= 0.76 + 0.38 * diff;
  // золотий відблиск на гребенях, звернених до сонця
  col += vec3(1.0, 0.82, 0.55) * pow(diff, 7.0) * 0.18;

  col = mix(col, uBg, vFog); // рельєф розчиняється в небо на горизонті
  gl_FragColor = vec4(col, 1.0);
}
`

export type DunePalette = {
  low: string
  mid: string
  high: string
  sky: string
}

type Props = {
  palette: DunePalette
  /** амплітуда рельєфу (1 = класичні дюни, 2.4 = каньйон) */
  amp?: number
  /** базова частота шуму */
  freq?: number
  /** нахил площини; менше значення = більш "вертикальний" шовк */
  tilt?: number
  positionY?: number
  /** зовнішній прогрес скролу (0..1) — камера пливе крізь сцену */
  progress?: React.MutableRefObject<number>
  pointerParallax?: boolean
}

/**
 * Універсальне "поле" з simplex-рельєфом: дюни, каньйон або шовк —
 * залежно від амплітуди, частоти й нахилу.
 */
export default function DuneField({
  palette,
  amp = 1.15,
  freq = 0.11,
  tilt = -Math.PI / 2.25,
  positionY = -1.6,
  progress,
  pointerParallax = true,
}: Props) {
  const group = useRef<THREE.Group>(null)

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uAmp: { value: amp },
      uFreq: { value: freq },
      uLow: { value: new THREE.Color(palette.low) },
      uMid: { value: new THREE.Color(palette.mid) },
      uHigh: { value: new THREE.Color(palette.high) },
      uBg: { value: new THREE.Color(palette.sky) },
    }),
    // палітра фіксується на маунті — сцени не міняють кольори на льоту
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  useFrame((state, delta) => {
    uniforms.uTime.value += delta
    const g = group.current
    if (!g) return
    const p = progress?.current ?? 0
    // скрол веде камеру, а рельєф росте назустріч — пейзаж живе разом зі скролом
    uniforms.uAmp.value = amp * (0.78 + 0.5 * p)
    g.position.z = THREE.MathUtils.lerp(g.position.z, p * 2.4, 0.06)
    g.position.y = THREE.MathUtils.lerp(
      g.position.y,
      positionY + p * 0.5 + (pointerParallax ? state.pointer.y * 0.12 : 0),
      0.04,
    )
    if (pointerParallax) {
      g.rotation.z = THREE.MathUtils.lerp(g.rotation.z, state.pointer.x * 0.03, 0.02)
    }
  })

  return (
    <group ref={group} position={[0, positionY, 0]} rotation={[tilt, 0, 0]}>
      <mesh>
        {/* сітка з тиру якості: нормалі аналітичні, фасеток не буде */}
        <planeGeometry args={[42, 26, FIELD_SEGMENTS[0], FIELD_SEGMENTS[1]]} />
        <shaderMaterial vertexShader={VERTEX} fragmentShader={FRAGMENT} uniforms={uniforms} />
      </mesh>
    </group>
  )
}
