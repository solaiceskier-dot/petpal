/** 重新整理（F5／重開）時清除所有儲存資料與「首次使用」旗標，方便測試第一次流程。要保留資料改成 false。 */
export const CLEAR_ON_LOAD = true

export type SubId = '1-1' | '1-2' | '2-1' | '2-2' | '3-1' | '3-2' | '3-3' | '4-1' | '4-2' | '5-1' | '5-2'
export interface Section { id: string; name: string; color: string; soft: string; subs: { id: SubId; label: string }[] }

export const SECTIONS: Section[] = [
  { id: 'forest', name: '醫護森林', color: '#c1e1ba', soft: '#edf7eb', subs: [
    { id: '1-1', label: '寵物生活品質評估量表' }, { id: '1-2', label: '醫療機構' } ] },
  { id: 'valley', name: '長照山谷', color: '#e1dfba', soft: '#efeed9', subs: [
    { id: '2-1', label: '長照機構' }, { id: '2-2', label: '親友支援' } ] },
  { id: 'garden', name: '回憶花園', color: '#f8ccd7', soft: '#fbe6eb', subs: [
    { id: '3-1', label: '我們的起點' }, { id: '3-2', label: '喜歡的地點' }, { id: '3-3', label: '紀念小物' } ] },
  { id: 'harbor', name: '道別港灣', color: '#c5d7de', soft: '#dce8ee', subs: [
    { id: '4-1', label: '緊急聯絡人' }, { id: '4-2', label: '禮儀服務' } ] },
  { id: 'hollow', name: '心靈樹洞', color: '#e1cab1', soft: '#f1e4d6', subs: [
    { id: '5-1', label: '放鬆旅程' }, { id: '5-2', label: '諮商機構' } ] },
]
