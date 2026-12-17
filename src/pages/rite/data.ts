import { uid, useStored } from '../../data/storage'
import type { Question } from '../forest/data'

export const BASE = '/forest/rite'
export interface RiteOrg { id: string; name: string; addr: string; hours: string; phone: string; dist: string; note: string; tags: string[]; help: [string, string][]; pin: [number, number] }
export const RITE_TAGS = ['到府接送', '全天可以聯絡', '單獨火化', '道別儀式', '樹葬', '骨灰安放', '紀念物', '協助註銷登記']
export const AREAS = ['新北市永和區', '新北市中和區', '台北市大安區', '台北市中正區', '桃園市桃園區', '台中市西屯區', '高雄市前鎮區']
export const RITE_ORGS: RiteOrg[] = [
  { id: 'r1', name: '晨光寵物禮儀', addr: '新北市永和區中正路 128 號', hours: '24 小時可聯絡', phone: '02-2921-5560', dist: '1.8 km', note: '可到家裡接送', tags: ['到府接送', '全天可以聯絡', '單獨火化', '道別儀式', '紀念物', '協助註銷登記'], pin: [74, 40],
    help: [['接牠過去', '可到家裡或動物醫院'], ['單獨火化', '可以帶牠回家'], ['好好說再見', '有安靜的道別空間，時間可以先約好'], ['留下紀念', '毛髮、掌印']] },
  { id: 'r2', name: '靜海寵物紀念', addr: '新北市永和區福和路 66 號', hours: '09:00–20:00', phone: '02-2929-3318', dist: '3.5 km', note: '有道別空間', tags: ['單獨火化', '道別儀式', '骨灰安放', '紀念物'], pin: [16, 56],
    help: [['接牠過去', '請家人自行送達，可先電話預約'], ['單獨火化', '單獨進行，可以全程陪同'], ['好好說再見', '有道別室，可以預約半小時到一小時'], ['留下紀念', '毛髮、掌印、骨灰安放']] },
  { id: 'r3', name: '樹語寵物禮儀', addr: '新北市中和區景平路 502 號', hours: '10:00–18:00', phone: '02-2245-7701', dist: '6.1 km', note: '可樹葬', tags: ['到府接送', '樹葬', '紀念物', '協助註銷登記'], pin: [46, 34],
    help: [['接牠過去', '可到家裡接送，需提前預約'], ['樹葬', '把骨灰安放在樹下，歸於自然'], ['好好說再見', '可以先看過園區再決定'], ['留下紀念', '毛髮、掌印、樹葬紀念牌']] },
]

export interface RitePlan {
  id: string; oid: string; name: string; addr: string; phone: string; hours: string; dist: string
  notes: string; questions: Question[]; feeling: string; help: string; fee: string; contract: string; thoughts: string; visits: number
}
export const FEELINGS = ['可以放心', '再看看別間', '不太適合', '說不上來']

/** 「為豆豆想的事」四題 */
export interface RQ { id: 'how' | 'where' | 'keep' | 'who'; label: string; title: string; multi?: boolean; opts: [string, string][]; short: Record<string, string> }
export const RQS: RQ[] = [
  { id: 'how', label: '怎麼送牠', title: '你希望怎麼送{pet}？', opts: [['單獨進行', '只有{pet}，可以帶牠回家'], ['和其他毛孩一起', '有同伴一起走'], ['請公立單位協助', '由各縣市動保處辦理，方式依當地規定'], ['還沒想好', '先空著，我們不會催你']], short: { 單獨進行: '單獨火化', 和其他毛孩一起: '集體火化', 請公立單位協助: '公立單位', 還沒想好: '' } },
  { id: 'where', label: '之後在哪裡', title: '{pet}之後想安放在哪裡？', opts: [['帶回家', '放在家裡，天天都看得到'], ['安放在塔位', '有固定的地方可以去探望'], ['樹葬', '歸於自然，在樹下安息'], ['還沒想好', '先空著，我們不會催你']], short: { 帶回家: '帶回家', 安放在塔位: '塔位', 樹葬: '樹葬', 還沒想好: '' } },
  { id: 'keep', label: '想留下什麼', title: '想為{pet}留下什麼？', multi: true, opts: [['一撮毛髮', '小小一撮，可以放進紀念瓶'], ['腳掌印', '黏土或印泥，留下牠的足跡'], ['照片與影片', '整理成相簿或相框'], ['還沒想好', '先空著，我們不會催你']], short: { 一撮毛髮: '一撮毛髮', 腳掌印: '腳掌印', 照片與影片: '照片', 還沒想好: '' } },
  { id: 'who', label: '誰會陪著', title: '那一天，誰會陪著{pet}？', multi: true, opts: [['我自己', '想自己靜靜陪牠'], ['家人', '一起說再見'], ['朋友', '請信任的人陪我'], ['還沒想好', '先空著，我們不會催你']], short: { 我自己: '我自己', 家人: '家人', 朋友: '朋友', 還沒想好: '' } },
]
/** 回答 → 搜尋條件 */
export function tagsFromAnswers(a: Record<string, string[]>): string[] {
  const t = new Set<string>(['到府接送'])
  if (a.how?.includes('單獨進行')) t.add('單獨火化')
  if (a.where?.includes('樹葬')) t.add('樹葬')
  if (a.where?.includes('安放在塔位')) t.add('骨灰安放')
  if ((a.keep ?? []).some((x) => x !== '還沒想好')) t.add('紀念物')
  return RITE_TAGS.filter((x) => t.has(x))
}
export const summary = (a: Record<string, string[]>, q: RQ) => (a[q.id] ?? []).map((x) => q.short[x]).filter(Boolean).join('、')

export interface RiteState { ans: Record<string, string[]>; plans: RitePlan[]; mark: string[] }
export function useRite(petId: string) {
  const [st, setSt] = useStored<RiteState>(`forest:rite:${petId}`, { ans: {}, plans: [], mark: [] })
  const setAns = (id: string, v: string[]) => setSt((s) => ({ ...s, ans: { ...s.ans, [id]: v } }))
  const patch = (id: string, f: Partial<RitePlan> | ((p: RitePlan) => Partial<RitePlan>)) => setSt((s) => ({ ...s, plans: s.plans.map((p) => (p.id === id ? { ...p, ...(typeof f === 'function' ? f(p) : f) } : p)) }))
  const ensure = (o: RiteOrg): string => {
    const ex = st.plans.find((p) => p.oid === o.id); if (ex) return ex.id
    const id = uid()
    setSt((s) => ({ ...s, plans: [...s.plans, { id, oid: o.id, name: o.name, addr: o.addr, phone: o.phone, hours: o.hours, dist: o.dist, notes: '', questions: [], feeling: '', help: o.help.map((h) => h[0]).join('、'), fee: '', contract: '', thoughts: '', visits: 0 }] }))
    return id
  }
  const remove = (oid: string) => setSt((s) => ({ ...s, plans: s.plans.filter((p) => p.oid !== oid) }))
  return { st, setSt, setAns, patch, ensure, remove }
}

export function makeRiteQuestions(text: string, pet = '毛孩'): Question[] {
  const q = (cat: string, t: string): Question => ({ id: uid(), cat, q: t, checked: false, a: '' })
  const out = [
    q('陪牠到最後', '家人可以在旁邊陪著嗎？有多少時間說再見？'),
    q('帶牠回家', `怎麼確認帶回來的是${pet}？可以保留毛髮嗎？`),
    q('費用', '哪些是一定要的？有沒有之後才會加的費用？'),
  ]
  if (/紀念|掌印|毛髮|相框/.test(text)) out.push(q('紀念物', '可以做哪些紀念物？製作需要多久？費用怎麼算？'))
  if (/樹葬|塔位|安放/.test(text)) out.push(q('之後在哪裡', '安放的地點可以先參觀嗎？之後想去探望要怎麼預約？'))
  return out
}
