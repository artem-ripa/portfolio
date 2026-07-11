import { PerformanceMonitor } from '@react-three/drei'
import { useThree } from '@react-three/fiber'

type Props = {
  min?: number
  max: number
}

/**
 * Самотюнінг роздільності: PerformanceMonitor міряє реальний FPS
 * і при просіданнях плавно знижує DPR канваса (і повертає назад,
 * коли стає легше). Дешеві пристрої отримують меншу роздільність
 * автоматично, без ручних перемикачів.
 */
export default function AutoDpr({ min = 0.7, max }: Props) {
  const setDpr = useThree((state) => state.setDpr)

  return (
    <PerformanceMonitor
      onChange={({ factor }) => {
        const device = Math.min(window.devicePixelRatio, max)
        setDpr(Math.max(min, min + (device - min) * factor))
      }}
    />
  )
}
