import { Canvas } from '@react-three/fiber'
import { View, Preload } from '@react-three/drei'
import AutoDpr from '../three/AutoDpr'
import { GLOBAL_DPR, isLowEnd } from '../three/quality'
import './SceneCanvas.css'

/**
 * ЄДИНИЙ WebGL-контекст на весь сайт. Кожна секція оголошує <View>
 * у своєму DOM, а цей канвас рендерить усі видимі вʼюшки скісором
 * в одному draw-циклі. Один контекст + один RAF + автокулінг
 * невидимих сцен = головна оптимізація для слабких пристроїв.
 */
export default function SceneCanvas() {
  return (
    <Canvas
      className="scene-canvas"
      dpr={GLOBAL_DPR}
      frameloop="always"
      shadows={!isLowEnd}
      eventSource={document.body}
      gl={{
        antialias: !isLowEnd,
        alpha: true,
        powerPreference: 'high-performance',
        stencil: false,
      }}
    >
      <View.Port />
      <AutoDpr min={GLOBAL_DPR[0]} max={GLOBAL_DPR[1]} />
      <Preload all />
    </Canvas>
  )
}
