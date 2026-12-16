import type { SVGProps } from 'react'
const b = (p: SVGProps<SVGSVGElement>) => ({ width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, ...p })
export const UsersIcon = (p: SVGProps<SVGSVGElement>) => <svg {...b(p)}><circle cx="9" cy="8.5" r="3.2" /><path d="M3 19c.4-3.2 2.8-5 6-5s5.6 1.8 6 5" /><circle cx="17" cy="9.5" r="2.4" /><path d="M16.5 14.2c2.6-.2 4.2 1.2 4.5 3.8" /></svg>
export const UserIcon = (p: SVGProps<SVGSVGElement>) => <svg {...b(p)}><circle cx="12" cy="8.5" r="3.6" /><path d="M5 20c.6-4 3.4-6 7-6s6.4 2 7 6" /></svg>
export const BellIcon = (p: SVGProps<SVGSVGElement>) => <svg {...b(p)}><path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15z" /><path d="M10 21h4" /></svg>
export const TextSizeIcon = (p: SVGProps<SVGSVGElement>) => <svg {...b(p)}><path d="M4 7V5h10v2M9 5v13M6.5 18h5M14 11h6M17 11v7M15.5 18h3" /></svg>
export const LockIcon = (p: SVGProps<SVGSVGElement>) => <svg {...b(p)}><rect x="5" y="11" width="14" height="9.5" rx="2.4" /><path d="M8.5 11V8.5a3.5 3.5 0 0 1 7 0V11" /><circle cx="12" cy="15.5" r="1" fill="currentColor" /></svg>
export const HeartFrameIcon = (p: SVGProps<SVGSVGElement>) => <svg {...b(p)}><rect x="3.5" y="5" width="17" height="14" rx="3.5" /><path d="M12 15.2s-3.2-1.9-3.2-4a1.8 1.8 0 0 1 3.2-1.1 1.8 1.8 0 0 1 3.2 1.1c0 2.1-3.2 4-3.2 4z" /></svg>
export const HelpCircleIcon = (p: SVGProps<SVGSVGElement>) => <svg {...b(p)}><circle cx="12" cy="12" r="8.5" /><path d="M9.7 9.7a2.4 2.4 0 1 1 3.6 2.1c-.9.5-1.3 1-1.3 1.9" /><circle cx="12" cy="16.8" r=".5" fill="currentColor" /></svg>
export const ChevRightIcon = (p: SVGProps<SVGSVGElement>) => <svg {...b({ width: 14, height: 14, strokeWidth: 2, ...p })}><path d="m9 5 7 7-7 7" /></svg>
export const TrashSmallIcon = (p: SVGProps<SVGSVGElement>) => <svg {...b({ width: 15, height: 15, ...p })}><path d="M5 7h14M10 7V5h4v2M6.5 7l.8 12h9.4l.8-12M10 10.5v6M14 10.5v6" /></svg>
export const PencilSmallIcon = (p: SVGProps<SVGSVGElement>) => <svg {...b({ width: 14, height: 14, ...p })}><path d="m4 20 .8-4L16 4.8a1.8 1.8 0 0 1 2.5 0l.7.7a1.8 1.8 0 0 1 0 2.5L8 19.2z" /><path d="m14 7 3 3" /></svg>
export const DownIcon = (p: SVGProps<SVGSVGElement>) => <svg {...b({ width: 10, height: 10, strokeWidth: 3, ...p })}><path d="m5 9 7 7 7-7" /></svg>
