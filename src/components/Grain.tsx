import { isLowEnd } from '../three/quality'
import './Grain.css'

/** Ледь помітне кіно-зерно поверх усього сайту. На слабких — статичне. */
export default function Grain() {
  return <div className={isLowEnd ? 'grain grain--static' : 'grain'} aria-hidden="true" />
}
