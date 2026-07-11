import { PerspectiveCamera } from '@react-three/drei'
import DuneField from '../three/DuneField'

type Props = {
  /** прогрес скролу hero (0..1) — дюни ростуть і пливуть назустріч */
  progress?: React.MutableRefObject<number>
}

/** Дюни hero — контент вʼюшки спільного канваса. */
export default function HeroScene({ progress }: Props) {
  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 2.3, 7.5]} fov={44} />
      <DuneField
        palette={{ low: '#b98a5c', mid: '#e2c294', high: '#f9ead0', sky: '#f4e3c2' }}
        progress={progress}
      />
    </>
  )
}
