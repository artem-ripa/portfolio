import { Environment, Lightformer } from '@react-three/drei'

/**
 * Процедурне студійне оточення (без мережевих HDR):
 * великий теплий софтбокс зверху + дві бічні панелі.
 * Дає керамічним поверхням мʼякі преміальні відблиски.
 */
export default function StudioEnv() {
  return (
    <Environment resolution={256} frames={1}>
      <Lightformer
        intensity={1.4}
        color="#fff2df"
        position={[0, 5, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={[10, 10, 1]}
      />
      <Lightformer
        intensity={0.9}
        color="#ffe3c0"
        position={[-5, 1, 2]}
        rotation={[0, Math.PI / 2, 0]}
        scale={[7, 3, 1]}
      />
      <Lightformer
        intensity={0.55}
        color="#f5e8d2"
        position={[5, 0, -1]}
        rotation={[0, -Math.PI / 2, 0]}
        scale={[7, 3, 1]}
      />
    </Environment>
  )
}
