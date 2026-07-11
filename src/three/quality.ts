// Оцінка потужності пристрою — один раз на старті.
// Слабкі машини отримують меншу сітку, нижчий DPR, без тіней/clearcoat/envmap.
export const isLowEnd = (() => {
  if (typeof navigator === 'undefined') return false
  const nav = navigator as Navigator & { deviceMemory?: number }
  const mem = nav.deviceMemory ?? 8
  const cores = navigator.hardwareConcurrency ?? 8
  return mem <= 4 || cores <= 4
})()

/** dpr-межі єдиного спільного канваса */
export const GLOBAL_DPR: [number, number] = isLowEnd ? [0.7, 1] : [1, 1.5]

/** сегменти сітки дюн [x, y] */
export const FIELD_SEGMENTS: [number, number] = isLowEnd ? [110, 70] : [160, 100]

/** сегменти сфер дзен-каменів */
export const SPHERE_SEGS: [number, number] = isLowEnd ? [48, 32] : [64, 48]

/** сегменти порцелянового вузла [tubular, radial] */
export const KNOT_SEGS: [number, number] = isLowEnd ? [220, 36] : [320, 48]
