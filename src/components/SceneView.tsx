import type { ReactNode } from 'react'
import { View } from '@react-three/drei'

/**
 * Лінивий місток до drei <View>: секції імпортують ЦЕЙ модуль через
 * lazy(), тож three/drei не потрапляють у головний бандл — мобільні
 * та reduced-motion користувачі взагалі не завантажують WebGL-код.
 */
export default function SceneView({
  children,
  className = 'scene-view',
}: {
  children: ReactNode
  className?: string
}) {
  return <View className={className}>{children}</View>
}
