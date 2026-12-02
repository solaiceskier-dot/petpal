import type { SVGProps } from 'react'
const base = (p: SVGProps<SVGSVGElement>) => ({ width: 20, height: 20, viewBox: '0 0 20 20', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, ...p })
export const BackIcon = (p: SVGProps<SVGSVGElement>) => <svg {...base(p)}><path d="M12.5 4 6.5 10l6 6" strokeWidth={2} /></svg>
export const HelpIcon = (p: SVGProps<SVGSVGElement>) => <svg {...base(p)}><circle cx="10" cy="10" r="7.5" /><path d="M7.9 8a2.2 2.2 0 1 1 3.3 1.9c-.8.5-1.2.9-1.2 1.8" /><circle cx="10" cy="14.3" r=".4" fill="currentColor" /></svg>
export const PencilIcon = (p: SVGProps<SVGSVGElement>) => <svg {...base(p)}><path d="m3.5 16.5.7-3.6L13.6 3.5a1.6 1.6 0 0 1 2.3 0l.6.6a1.6 1.6 0 0 1 0 2.3L7.1 15.8z" /><path d="m12 5 3 3" /></svg>
export const TrashIcon = (p: SVGProps<SVGSVGElement>) => <svg {...base(p)}><path d="M4 6h12M8 6V4h4v2M5.5 6l.7 10h7.6l.7-10M8.5 9v4.5M11.5 9v4.5" /></svg>
export const PlusIcon = (p: SVGProps<SVGSVGElement>) => <svg {...base(p)}><path d="M10 4v12M4 10h12" strokeWidth={2} /></svg>
export const SearchIcon = (p: SVGProps<SVGSVGElement>) => <svg {...base(p)}><circle cx="9" cy="9" r="5.5" /><path d="m13.2 13.2 3.3 3.3" /></svg>
export const CheckIcon = (p: SVGProps<SVGSVGElement>) => <svg {...base(p)}><path d="m4 10.5 4 4L16 6" strokeWidth={2} /></svg>
export const ChevronDownIcon = (p: SVGProps<SVGSVGElement>) => <svg {...base(p)}><path d="m5 8 5 5 5-5" strokeWidth={2} /></svg>
export const CameraIcon = (p: SVGProps<SVGSVGElement>) => <svg {...base({ width: 28, height: 28, ...p })}><path d="M3 7h3l1.2-2h5.6L14 7h3v9H3z" /><circle cx="10" cy="11.3" r="2.6" /></svg>
export const PlusCircleIcon = (p: SVGProps<SVGSVGElement>) => <svg {...base({ width: 24, height: 24, viewBox: '0 0 24 24', ...p })}><circle cx="12" cy="12" r="10" strokeWidth={2} /><path d="M12 7v10M7 12h10" strokeWidth={2} /></svg>
export const SmallPlusCircleIcon = (p: SVGProps<SVGSVGElement>) => <svg {...base({ width: 18, height: 18, viewBox: '0 0 18 18', ...p })}><circle cx="9" cy="9" r="7.5" /><path d="M9 5.5v7M5.5 9h7" /></svg>
export const UploadIcon = (p: SVGProps<SVGSVGElement>) => <svg {...base({ width: 32, height: 32, viewBox: '0 0 32 32', strokeWidth: 2, ...p })}><path d="M16 21V6M10 11.5 16 6l6 5.5M5 18v8h22v-8" /></svg>
export const SaveCheckIcon = (p: SVGProps<SVGSVGElement>) => <svg {...base({ width: 24, height: 24, viewBox: '0 0 24 24', strokeWidth: 1.8, ...p })}><path d="m4 12.5 5.5 5.5L20 6.5" /></svg>
export const CalendarIcon = (p: SVGProps<SVGSVGElement>) => <svg {...base({ width: 20, height: 20, ...p })}><rect x="3" y="4.5" width="14" height="12.5" rx="2" /><path d="M3 8.5h14M7 3v3M13 3v3" /></svg>
