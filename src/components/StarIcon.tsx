import type { CSSProperties, SVGProps } from 'react'

/** Figma 版本 2 的圓角五角星（心靈天空統一使用） */
export const STAR_PATH = 'M28.5386 3.217C31.2937 -1.07234 37.563 -1.07233 40.3181 3.21701L47.2004 13.9321C48.1484 15.408 49.6158 16.4741 51.3123 16.9196L63.6298 20.154C68.5606 21.4487 70.4979 27.4112 67.2699 31.3569L59.2059 41.2136C58.0953 42.5712 57.5347 44.2963 57.6353 46.0474L58.3656 58.7615C58.6579 63.851 53.5859 67.5361 48.8358 65.6853L36.9696 61.0619C35.3353 60.4251 33.5214 60.4251 31.887 61.0619L20.0209 65.6853C15.2708 67.5361 10.1988 63.851 10.4911 58.7615L11.2213 46.0474C11.3219 44.2963 10.7614 42.5712 9.65074 41.2136L1.58681 31.3569C-1.64124 27.4112 0.296103 21.4487 5.22687 20.154L17.5443 16.9196C19.2409 16.4741 20.7083 15.408 21.6562 13.9321L28.5386 3.217Z'
export const STAR_W = 68.8567
export const STAR_H = 66.1707



interface P { color?: string; size?: number; rotate?: number; glow?: string; style?: CSSProperties; className?: string }
/** 單顆星星：size ＝ 寬度，高度依原比例 */
export default function StarIcon({ color = '#fff5cb', size = 40, rotate = 0, glow, style, className }: P) {
  const h = (size * STAR_H) / STAR_W
  return (
    <svg className={className} width={size} height={h} viewBox={`0 0 ${STAR_W} ${STAR_H}`} aria-hidden
      style={{ transform: rotate ? `rotate(${rotate}deg)` : undefined, filter: glow ? `drop-shadow(0 0 8px ${glow})` : undefined, overflow: 'visible', ...style }}>
      <path d={STAR_PATH} fill={color} />
    </svg>
  )
}

/** 放在其他 <svg> 內使用：以中心點 (cx,cy)、寬度 w、旋轉 r 繪製 */
export function StarG({ cx, cy, w, r = 0, color, ...rest }: { cx: number; cy: number; w: number; r?: number; color: string } & Omit<SVGProps<SVGPathElement>, 'transform'>) {
  return <path d={STAR_PATH} fill={color} transform={`translate(${cx} ${cy}) rotate(${r}) scale(${w / STAR_W}) translate(${-STAR_W / 2} ${-STAR_H / 2})`} {...rest} />
}
