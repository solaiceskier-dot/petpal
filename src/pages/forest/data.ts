import { uid, useStored } from '../../data/storage'
import { useLocation } from 'react-router-dom'
import { useProfile } from '../../data/game'

export interface Hospital { id: string; name: string; addr: string; hours: string; phone: string; rating: number; area: string; tags: string[]; services: string[]; pin: [number, number]; dist: string }
export const AREAS = ['新北市永和區', '新北市中和區', '台北市大安區', '台北市中正區', '桃園市桃園區', '台中市西屯區', '高雄市前鎮區']
export const TAGS = ['24H 急診', '安寧緩和', '到府服務', '夜間門診', '中西醫合併']
export const HOSPITALS: Hospital[] = [
  { id: 'h1', name: '慶生動物醫院', addr: '新北市永和區得和路 261 號', hours: '09:00–21:00（12:30–15:00 午休）', phone: '02-2923-1301', rating: 4.2, area: '新北市永和區', tags: ['安寧緩和', '夜間門診'], services: ['老年犬貓慢性病照護', '安寧緩和、疼痛控制', '居家皮下輸液教學'], pin: [50, 36], dist: '1.2 km' },
  { id: 'h2', name: '永安動物醫院', addr: '新北市永和區永安路 88 號', hours: '24 小時', phone: '02-2923-5566', rating: 4.5, area: '新北市永和區', tags: ['24H 急診', '夜間門診'], services: ['24 小時急診與加護', '內科、腎臟病管理', '住院照護'], pin: [75, 56], dist: '1.8 km' },
  { id: 'h3', name: '康福動物醫院', addr: '新北市永和區中正路 410 號', hours: '10:00–20:00', phone: '02-2928-7712', rating: 4.0, area: '新北市永和區', tags: ['到府服務', '中西醫合併', '安寧緩和'], services: ['到府看診與安寧陪伴', '中西醫結合調養', '疼痛與營養諮詢'], pin: [21, 24], dist: '2.1 km' },
  { id: 'h4', name: '仁愛動物醫院', addr: '新北市永和區仁愛路 12 號', hours: '09:30–21:30', phone: '02-2926-3040', rating: 4.3, area: '新北市永和區', tags: ['夜間門診', '24H 急診'], services: ['一般內外科', '牙科與皮膚科', '夜間門診'], pin: [24, 66], dist: '2.6 km' },
  { id: 'h5', name: '安心動物醫院', addr: '新北市永和區福和路 305 號', hours: '10:00–19:00', phone: '02-2929-1002', rating: 4.6, area: '新北市永和區', tags: ['安寧緩和', '到府服務'], services: ['安寧緩和醫療', '居家照護指導', '生命末期陪伴諮詢'], pin: [83, 30], dist: '3.0 km' },
]

export interface Question { id: string; cat: string; q: string; checked: boolean; a: string }
export interface Plan {
  id: string; hid?: string; name: string; addr: string; hours: string; dist: string; doctor: string; note: string; category: string; phone: string
  fee: string; treat: string; drugs: string; thoughts: string; prep: string; questions: Question[]; visits: number
}
export const CATS = ['一般看診', '夜間急診', '住院加護', '到府安寧']
const seedPlans = (): Plan[] => [
  { id: 'p-seed1', name: '寵樂動物醫院', addr: '新北市永和區文化路 30 號', hours: '09:00–21:00', dist: '1.2 km', doctor: '林醫師', note: '之後感冒可以來這間；院內有皮下輸液組、止痛貼片。', category: '一般看診', phone: '02-2920-0000', fee: '', treat: '感冒、腸胃不適、慢性腎病回診', drugs: '皮下輸液組、止痛貼片', thoughts: '', prep: '', questions: [], visits: 0 },
  { id: 'p-seed2', name: '豆皮動物醫院', addr: '新北市永和區竹林路 7 號', hours: '09:00–21:00', dist: '1.2 km', doctor: '林醫師', note: '醫生能在 12:30 幫忙安排看診。', category: '夜間急診', phone: '02-2921-1111', fee: '', treat: '', drugs: '', thoughts: '', prep: '', questions: [], visits: 0 },
]
export function usePlans(petId: string) {
  const flow = useFlow()
  const [plans, setPlans] = useStored<Plan[]>(`forest:${flow.kind}:${petId}`, flow.seeds())
  const patch = (id: string, f: Partial<Plan> | ((p: Plan) => Partial<Plan>)) => setPlans((l) => l.map((p) => (p.id === id ? { ...p, ...(typeof f === 'function' ? f(p) : f) } : p)))
  const ensure = (h: Hospital): string => {
    const ex = plans.find((p) => p.hid === h.id)
    if (ex) return ex.id
    const id = uid()
    setPlans((l) => [...l, { id, hid: h.id, name: h.name, addr: h.addr, hours: h.hours.split('（')[0], dist: h.dist, doctor: '', note: '', category: flow.cats[0], phone: h.phone, fee: '', treat: '', drugs: '', thoughts: '', prep: '', questions: [], visits: 0 }])
    return id
  }
  return { plans, setPlans, patch, ensure }
}

/** 目前規劃的寵物（預設上次選的） */
export function useForestPet() {
  const { pets } = useProfile()
  const [pid, setPid] = useStored<string>('forest:pet', '')
  const pet = pets.find((p) => p.id === pid) ?? pets[0]
  return { pets, pet, setPid }
}

/** AI 整理提問：不串接 AI，依輸入文字用幾套示意內容模擬 */
export function makeQuestions(text: string, hospital: string): Question[] {
  const q = (cat: string, t: string): Question => ({ id: uid(), cat, q: t, checked: false, a: '' })
  const out = [
    q('環境', '怕生的毛孩有沒有安靜一點的等候空間？候診區跟住院區是分開的嗎？'),
    q('毛孩目前狀況', '最近食慾、精神或行為有點怪怪的，這樣算嚴重嗎？可能是什麼原因？'),
    q('照顧與警惕', '平常吃喝、作息或照顧上要注意什麼？出現哪些狀況一定要馬上回來？'),
  ]
  if (/費用|錢|價|貴/.test(text)) out.push(q('費用', `在${hospital}做長期照護與定期回診，大約需要多少預算？有沒有可以分次或組合的方案？`))
  if (/人員|態度|醫師|溝通/.test(text)) out.push(q('人員態度', '醫師與護理人員願意花時間說明治療選項嗎？可以先預約較長的看診時間嗎？'))
  return out
}

export interface Prop { no: string; name: string; tag: string; icon: string; what: string; when: string; price: string }
export const PROPS: Prop[] = [
  { no: '07', name: '拋棄式尿墊', tag: '居家照護', icon: '🐾', what: '吸水防漏、保持乾淨，避免毛孩尿濕或弄髒環境。', when: '緊張漏尿、術後／住院／生病、外出搭車、幼犬貓訓練，或觀察尿量與顏色。', price: '一包約幾十到兩百多元（單片多為幾塊到十幾塊）；院內使用依各診所收費為準。' },
  { no: '12', name: '皮下輸液組', tag: '醫療用品', icon: '💧', what: '協助毛孩補充水分，常用於慢性腎病或食慾不佳時。', when: '醫師評估需要居家補液時，依指示頻率與劑量使用。', price: '耗材約數十到兩百元一組；藥水與衛教依院所收費為準。' },
  { no: '19', name: '止痛貼片', tag: '疼痛控制', icon: '🩹', what: '持續釋放止痛成分，減輕關節或術後疼痛。', when: '醫師開立後貼於指定位置，觀察毛孩的活動與食慾變化。', price: '依品項與天數而異，建議與醫師確認後購買。' },
  { no: '23', name: '防滑運動鞋墊', tag: '行動輔助', icon: '👟', what: '增加肉墊抓地力，降低老年毛孩在地板滑倒的風險。', when: '走路不穩、起身困難、地板光滑的居家環境。', price: '一組約一兩百到數百元。' },
]


// ───────── 長照規劃（Figma「長照規劃」區塊；流程同醫療，換資料與文案）─────────
export const CARE_TAGS = ['日托照顧', '餵食照護', '到府照護', '復健與輔具', '清潔護理', '短期住宿', '安寧陪伴']
export const CARE_CATS = ['日間照顧', '到府照護', '短期住宿', '復健輔具']
export const CARE_ORGS: Hospital[] = [
  { id: 'c1', name: '安心長照中心', addr: '新北市永和區安樂路 56 號', hours: '08:30–19:30', phone: '02-2922-4410', rating: 4.6, area: '新北市永和區', tags: ['日托照顧', '餵食照護', '清潔護理'], services: ['日托照顧：白天陪伴與觀察', '餵食照護：依獸醫指示備餐', '協助起身、翻身與清潔'], pin: [50, 36], dist: '0.9 km' },
  { id: 'c2', name: '樂齡日間照顧站', addr: '新北市永和區成功路 18 號', hours: '08:00–20:00', phone: '02-2927-3381', rating: 4.4, area: '新北市永和區', tags: ['日托照顧', '餵食照護', '短期住宿'], services: ['白天托顧與放風', '少量多餐餵食、服藥協助', '短期住宿與試托'], pin: [74, 55], dist: '1.2 km' },
  { id: 'c3', name: '暖暖到府照護', addr: '新北市永和區保平路 77 號', hours: '需預約', phone: '02-2926-8890', rating: 4.3, area: '新北市永和區', tags: ['到府照護', '餵食照護', '安寧陪伴'], services: ['到府餵食、服藥與清潔', '居家環境與動線建議', '安寧陪伴與家屬支持'], pin: [22, 26], dist: '2.4 km' },
  { id: 'c4', name: '活力復健輔具中心', addr: '新北市永和區福和路 190 號', hours: '09:00–18:00', phone: '02-2929-6075', rating: 4.5, area: '新北市永和區', tags: ['復健與輔具', '清潔護理', '日托照顧'], services: ['水療與關節活動復健', '輔具試用與調整（吊帶、輪椅）', '行動力評估與居家建議'], pin: [24, 66], dist: '2.9 km' },
  { id: 'c5', name: '海灣短期住宿所', addr: '新北市永和區仁愛路 203 號', hours: '24 小時', phone: '02-2924-1520', rating: 4.2, area: '新北市永和區', tags: ['短期住宿', '餵食照護', '安寧陪伴'], services: ['短期住宿與夜間照看', '長者專屬安靜房', '緊急狀況聯絡獸醫'], pin: [83, 30], dist: '3.2 km' },
]
const careSeeds = (): Plan[] => [
  { id: 'c-seed1', hid: 'c2', name: '樂齡日間照顧站', addr: '新北市永和區成功路 18 號', hours: '08:00–20:00', dist: '1.2 km', doctor: '王照護員', note: '地板有防滑墊，豆豆願意走進去；人員會幫忙起身與翻身。', category: '日間照顧', phone: '02-2927-3381', fee: '每日 800 元', treat: '餵食、起身與翻身、清潔', drugs: '防滑墊、輔助吊帶', thoughts: '地板有防滑墊，人員說明很仔細', prep: '', questions: [], visits: 1 },
]
export const CARE_PROPS: Prop[] = [
  { no: '01', name: '後肢輔助帶', tag: '行動輔助', icon: '🦮', what: '托住毛孩後半身的提帶，讓牠起身、上下階梯時省力。', when: '後腳無力、上下階梯、起身如廁。', price: '一般約數百到一兩千元，依尺寸與品牌而異。' },
  { no: '02', name: '防滑地墊', tag: '居家環境', icon: '🟫', what: '鋪在光滑地板上增加抓地力，降低滑倒與關節負擔。', when: '走路不穩、起身困難、地板為磁磚或木地板。', price: '依尺寸約數百到數千元。' },
  { no: '03', name: '餵食輔助杯', tag: '飲食照護', icon: '🥣', what: '斜口與增高設計，讓虛弱或吞嚥吃力的毛孩吃喝更輕鬆。', when: '低頭吃飯吃力、食慾差、需要少量多餐。', price: '約一兩百到五百元。' },
  { no: '04', name: '護理清潔濕巾', tag: '清潔護理', icon: '🧻', what: '低敏、免沖洗，協助臥床或行動不便的毛孩保持乾爽。', when: '大小便後、長時間趴臥、無法洗澡時。', price: '一包約一百到三百元。' },
]
export function makeCareQuestions(text: string, org: string): Question[] {
  const q = (cat: string, t: string): Question => ({ id: uid(), cat, q: t, checked: false, a: '' })
  const out = [
    q('照護環境', '地面有防滑嗎？有沒有安靜、可以讓毛孩獨自休息的空間？'),
    q('日常照顧', '怎麼協助起身、餵食和清潔？一天會固定巡看幾次？'),
    q('緊急狀況', '毛孩突然不舒服時，會先聯絡誰？有合作的獸醫院嗎？'),
  ]
  if (/費用|錢|價|貴/.test(text)) out.push(q('費用', `${org}的費用怎麼計算？可以先試托一天再決定嗎？`))
  if (/人員|經驗|態度|溝通/.test(text)) out.push(q('人員經驗', '照護人員有照顧高齡或行動不便毛孩的經驗嗎？一位人員同時照顧幾隻？'))
  return out
}

export interface Flow {
  kind: 'med' | 'care'; base: string; orgs: Hospital[]; tags: string[]; cats: string[]; props: Prop[]; seeds: () => Plan[]
  makeQuestions: (text: string, org: string) => Question[]
  copy: Record<'title' | 'unit' | 'search' | 'add' | 'addToPlan' | 'nearBtn' | 'nearSub' | 'cond' | 'svc' | 'reward' | 'prepIntro' | 'prepPh' | 'staff' | 'fee' | 'feePh' | 'treat' | 'gear' | 'badge' | 'home' | 'empty', string> & { hints: Record<string, string> }
}
export const FLOWS: Record<'med' | 'care', Flow> = {
  med: {
    kind: 'med', base: '/forest/med', orgs: HOSPITALS, tags: TAGS, cats: CATS, props: PROPS, seeds: seedPlans, makeQuestions,
    copy: { title: '醫療規劃', unit: '間醫療院所', search: '查找醫療機構', add: '新增醫療規劃', addToPlan: '加入醫療規劃', nearBtn: '找附近的醫院', nearSub: '用目前位置，搜尋 3 公里內的院所', cond: '條件', svc: '專長與服務',
      reward: '拜訪後會得到一張道具卡，認識之後可能用到的照護用具。', prepIntro: '可以從醫院的環境、人員態度列出觀察清單，也可以寫下你想了解的事情，AI 會幫你整理成拜訪時的提問。',
      prepPh: '挑選醫療院所時，你最看重什麼？\n最近毛孩的狀態怎麼樣呢？\n你目前做了哪些不確定的醫療處置呢？\n（寫得越詳細越好）', staff: '醫師', fee: '費用範圍', feePh: '例：回診 500 元', treat: '可以來處理的狀況', gear: '院內有的藥品／器材', badge: '醫療道具卡', home: '回醫療首頁', empty: '沒有符合的醫療規劃',
      hints: { 等候環境: '等候環境：', 人員態度: '人員態度：', 毛孩近況: '毛孩近況：', 費用: '費用：' } },
  },
  care: {
    kind: 'care', base: '/forest/care', orgs: CARE_ORGS, tags: CARE_TAGS, cats: CARE_CATS, props: CARE_PROPS, seeds: careSeeds, makeQuestions: makeCareQuestions,
    copy: { title: '長照規劃', unit: '間長照機構', search: '查找長照機構', add: '新增長照規劃', addToPlan: '加入長照規劃', nearBtn: '找附近的長照機構', nearSub: '用目前位置，搜尋 3 公里內', cond: '長照項目（可複選）', svc: '長照項目與服務',
      reward: '拜訪或電話諮詢後會得到一張道具卡，認識之後可能用到的照護用具。', prepIntro: '可以從照護環境、人員和費用列出觀察清單，也可以寫下你想了解的事情，AI 會幫你整理成拜訪時的提問。',
      prepPh: '毛孩在哪些時候最需要人幫忙？\n牠現在的行動、吃飯、如廁狀況怎麼樣呢？\n你最擔心照顧上的哪些事情？\n（寫得越詳細越好）', staff: '照護人員', fee: '費用範圍', feePh: '例：每日 800 元', treat: '可以協助的項目', gear: '現場有的設備／輔具', badge: '長照道具卡', home: '回長照首頁', empty: '沒有符合的長照規劃',
      hints: { 照護環境: '照護環境：', 人員經驗: '人員經驗：', 緊急處理: '緊急處理：', 費用: '費用：' } },
  },
}
/** 依路徑判斷目前是醫療或長照流程（/forest/care 開頭為長照） */
export function useFlow(): Flow {
  const { pathname } = useLocation()
  return pathname.startsWith('/forest/care') ? FLOWS.care : FLOWS.med
}
