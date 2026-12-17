import { load, uid, useStored } from './storage'
import toyImg from '../assets/bag/toy.png'
import trophyImg from '../assets/bag/trophy.png'
import bedImg from '../assets/bag/bed.png'
import houseImg from '../assets/bag/house.png'
import carrierImg from '../assets/bag/carrier.png'
import wheelchairImg from '../assets/bag/wheelchair.png'
import cardGarden from '../assets/bag/card-garden.jpg'
import cardPark from '../assets/bag/card-park.jpg'
import cardBeach from '../assets/bag/card-beach.jpg'
import cardCafe from '../assets/bag/card-cafe.jpg'
import vetImg from '../assets/nav/vet.jpg'
import ownerImg from '../assets/me/owner.jpg'
import dogImg from '../assets/me/dog.jpg'

export type ThemeId = 'forest' | 'valley' | 'garden' | 'harbor' | 'hollow'
export const THEMES: { id: ThemeId; name: string }[] = [
  { id: 'forest', name: '醫護森林' }, { id: 'valley', name: '長照山谷' }, { id: 'garden', name: '回憶花園' },
  { id: 'harbor', name: '道別港灣' }, { id: 'hollow', name: '心靈樹洞' },
]
export const themeName = (t: ThemeId) => THEMES.find((x) => x.id === t)!.name
export const TOTAL_POINTS: Record<ThemeId, number> = { forest: 10, valley: 8, garden: 6, harbor: 6, hollow: 6 }
export const THEME_BLURB: Record<ThemeId, string> = {
  forest: '陪伴毛孩一起了解健康資訊，從日常生活中開始做起！',
  valley: '小朋友即使還年輕也不能輕忽長期照護！',
  garden: '把和毛孩的美好時光，一點一滴收進回憶裡。',
  harbor: '提前準備好道別的方式，讓離別多一分從容。',
  hollow: '適度的整理心情一下吧!',
}

/** 民國年日期，例如 115.12.1 */
export const rocDate = (d = new Date()) => `${d.getFullYear() - 1911}.${d.getMonth() + 1}.${d.getDate()}`

// ───── 背包 ─────
export interface ExpCard {
  id: string; theme: ThemeId; title: string; img: string; date: string
  owner: string; petInfo: string; tags: string; excerpt: string
  questions?: { q: string; a: string }[]; tip?: string
}
export interface PropCard {
  id: string; theme: ThemeId; name: string; img: string; date: string; count: number
  category: string; tags: string; fit: string; know: string; faq?: { q: string; a: string }
}

const DISCLAIMER = '內容為飼主個人經驗分享，僅供參考，無法取代獸醫師的診斷。'
export { DISCLAIMER }

export const EXP_CATALOG: Record<ThemeId, Omit<ExpCard, 'date'>> = {
  forest: {
    id: 'exp-forest-1', theme: 'forest', title: '陪皮皮看診', img: vetImg, owner: '皮的媽媽', petInfo: '皮皮・14 歲・米克斯｜2026.10.12',
    tags: '#老狗失智 #腿部癱瘓',
    excerpt: '從一開始總期盼醫療能讓牠「完全康復、重新站起來」，到後來學會接受現實：現在的目標不是逆轉時間，而是減輕牠的痛苦、不留遺憾。',
    questions: [
      { q: '關鍵提問', a: '考量到牠現在的年紀與身體狀況，我們目前的治療主要目標是『恢復行走功能』，還是以『減輕肌肉酸痛與日常不適』為主？我該怎麼觀察牠現在是否正在忍痛？' },
      { q: '關鍵提問', a: '牠現在同時有後腿無力疼痛，又有認知退化（如焦慮、半夜不睡覺）的狀況，在用藥或治療上，我們應該優先處理哪一個？某些止痛藥或鎮靜安神藥，會不會反而讓牠昏沉、腳更沒力，或增加肝腎負擔？' },
    ],
    tip: '診間時間很短，出門前先把想問的問題寫在手機裡，會安心很多。',
  },
  valley: {
    id: 'exp-valley-1', theme: 'valley', title: '長照中心的一天', img: cardCafe, owner: '楊小姐', petInfo: '啪搭・16 歲・狗｜2026.09.28',
    tags: '#長照中心 #日常照護',
    excerpt: '六年前啪搭生了一場很難治療的病，需要的照護已經不是我一個人在家顧得來的，我找到台南一間專門照顧老狗的長照中心，決定把牠交給他們。',
    questions: [{ q: '參觀時可以問', a: '每天有幾位照顧者？夜間有沒有人值班？毛孩身體不舒服時，多久會通知家屬？' }],
    tip: '先預約半天試住，觀察毛孩的狀態再決定。',
  },
  garden: {
    id: 'exp-garden-1', theme: 'garden', title: '公園小記', img: cardPark, owner: '皮的媽媽', petInfo: '皮皮・14 歲・米克斯｜2026.10.12',
    tags: '#散步 #回憶',
    excerpt: '以前每天都要來的公園，現在改成慢慢走、常常坐下來。牠聞著熟悉的草地，我拍下牠的背影。',
    questions: [{ q: '給自己的提醒', a: '路線選短一點、帶水和小毯子，累了就回家，沒有關係。' }],
  },
  harbor: {
    id: 'exp-harbor-1', theme: 'harbor', title: '帶你看的海', img: cardBeach, owner: '阿海', petInfo: '小黑・15 歲・米克斯｜2026.08.03',
    tags: '#告別 #紀念',
    excerpt: '最後一個夏天，我們去了牠一直想去的海邊。我把那天的夕陽，也一起存了下來。',
    questions: [{ q: '給自己的提醒', a: '提前想好想和毛孩一起完成的一件事，不必盛大，真心就好。' }],
  },
  hollow: {
    id: 'exp-hollow-1', theme: 'hollow', title: '最初的花園', img: cardGarden, owner: '小森', petInfo: '麻糬・13 歲・貴賓｜2026.05.12',
    tags: '#放鬆 #陪伴',
    excerpt: '照顧牠的空檔，我開始在窗邊種一點植物。看著它們慢慢長大，心情也比較不緊繃。',
    questions: [{ q: '給自己的提醒', a: '每天留十分鐘，只屬於自己。' }],
  },
}

export const PROP_CATALOG: Record<ThemeId, Omit<PropCard, 'date' | 'count'>> = {
  forest: {
    id: 'prop-wheelchair', theme: 'forest', name: '輪椅', img: wheelchairImg, category: '移動輔助輪椅',
    tags: '#腿部癱瘓 #神經退化 #復健代步',
    fit: '毛孩後腿癱瘓或嚴重無力（但前腳仍有力量），每次散步只能拖著後半身前進，或是渴望自己跑跳卻力不從心時',
    know: '在分散脊椎壓力的同時，讓毛孩能靠自己的力量站立、散步甚至小跑，也能避免後半身長期拖行摩擦導致褥瘡或皮膚潰爛。',
    faq: { q: '狗狗一坐上輪椅就僵住不敢動，或是不適應怎麼辦？', a: '循序漸進！剛開始每次穿戴 5～10 分鐘即可，搭配牠最愛的零食在前方引導邁步，讓牠把「穿輪椅＝有好事發生」連結起來；切記不可穿著輪椅睡覺，休息時間一定要脫下讓身體放鬆。' },
  },
  valley: {
    id: 'prop-bed', theme: 'valley', name: '舒服軟墊', img: bedImg, category: '寢具護具', tags: '#臥床照護 #防褥瘡',
    fit: '毛孩活動量降低、長時間躺臥，需要分散壓力與保暖時', know: '選擇透氣、可拆洗的記憶棉材質，並定時翻身，能降低褥瘡風險。',
    faq: { q: '軟墊要多久換洗一次？', a: '建議每週清洗，若有排泄物沾染立即更換，並保持乾燥。' },
  },
  garden: {
    id: 'prop-toy', theme: 'garden', name: '玩具', img: toyImg, category: '陪伴玩具', tags: '#陪玩 #嗅聞',
    fit: '想讓老年毛孩維持好奇心、又不想增加關節負擔時', know: '挑選柔軟、可嗅聞的玩具，以低衝擊的互動取代追逐跑跳。',
    faq: { q: '毛孩對玩具沒興趣怎麼辦？', a: '把零食藏進嗅聞玩具，讓牠用鼻子找，比跑跳更適合高齡毛孩。' },
  },
  harbor: {
    id: 'prop-house', theme: 'harbor', name: '小木屋', img: houseImg, category: '紀念用品', tags: '#安心空間 #紀念',
    fit: '想為毛孩保留一個安靜、有安全感的小角落時', know: '放在牠熟悉、不受打擾的位置，鋪上牠常用的毯子，會更有安全感。',
    faq: { q: '毛孩離開後，這些用品要怎麼處理？', a: '不急著決定，等心情平穩後，再選擇保留、捐贈或做成紀念。' },
  },
  hollow: {
    id: 'prop-trophy', theme: 'hollow', name: '獎盃', img: trophyImg, category: '紀念小物', tags: '#成就 #鼓勵',
    fit: '想為自己和毛孩一路的努力留下一點鼓勵時', know: '每完成一個任務，就替自己和毛孩記上一筆，累積成屬於你們的獎盃。',
    faq: { q: '這個道具有什麼用？', a: '它是旅程中的紀念，提醒你已經走了多遠。' },
  },
}
export const EXTRA_PROPS: Omit<PropCard, 'date' | 'count'>[] = [
  { id: 'prop-carrier', theme: 'harbor', name: '外出提籃', img: carrierImg, category: '外出用品', tags: '#外出 #安全', fit: '帶毛孩就醫或搭車外出時', know: '選擇通風、可從上方開啟的提籃，能減少毛孩被抱起的壓力。' },
]

const seedCards = (): ExpCard[] => [
  { ...EXP_CATALOG.garden, id: 's1', title: '最初的花園..', img: cardGarden, date: '114.5.12' },
  { ...EXP_CATALOG.valley, id: 's2', title: '最初的花園..', img: cardCafe, date: '114.5.12' },
  { ...EXP_CATALOG.hollow, id: 's3', title: '慶生派對..', img: cardGarden, date: '114.5.12' },
  { ...EXP_CATALOG.harbor, id: 's4', title: '帶你看的海', img: cardBeach, date: '115.10.20' },
  { ...EXP_CATALOG.garden, id: 's5', title: '公園小記', img: cardPark, date: '114.5.8' },
]
const seedProps = (): PropCard[] => [
  { ...PROP_CATALOG.garden, date: '114.5.12', count: 1 },
  { ...PROP_CATALOG.hollow, date: '114.5.12', count: 1 },
  { ...PROP_CATALOG.valley, date: '114.5.12', count: 1 },
]
export const EXP_CAP = 60, PROP_CAP = 30

export function useBag() {
  const [cards, setCards] = useStored<ExpCard[]>('bag:cards', seedCards())
  const [props, setProps] = useStored<PropCard[]>('bag:props', seedProps())
  const addCard = (c: Omit<ExpCard, 'date'>) => setCards((l) => (l.some((x) => x.id === c.id) ? l : [...l, { ...c, date: rocDate() }]))
  const addProp = (p: Omit<PropCard, 'date' | 'count'>) => setProps((l) => (l.some((x) => x.id === p.id) ? l.map((x) => (x.id === p.id ? { ...x, count: x.count + 1 } : x)) : [...l, { ...p, date: rocDate(), count: 1 }]))
  return { cards, props, addCard, addProp }
}

// ───── 拜訪紀錄（只記抵達的地點與時間，不存軌跡） ─────
/** 去過的地點：keyword＝當時使用者在「查詢」輸入的地區關鍵字（例如「新北市永和區」）；at＝完成導航任務的日期 YYYY-MM-DD */
export interface Visit { id: string; theme: ThemeId; name: string; address?: string; summary?: string; label?: string; keyword?: string; at: string }
const F = '醫治項目'
const BIG = '犬貓內外科專業醫療及手術、癱瘓復健長照、影像科 、心臟科、牙科、專業全身健康檢查'
const v = (id: string, at: string, theme: ThemeId, name: string, keyword: string, label: string, summary: string): Visit => ({ id, at, theme, name, keyword, label, summary })
// 模擬使用者在不同月份查詢、完成導航任務的紀錄（醫護森林 10 處 → 進度 100%；長照山谷 3 處；心靈樹洞 1 處）
const seedVisits = (): Visit[] => [
  v('v01', '2026-08-16', 'forest', '暖陽動物醫院', '臺中市西屯區', F, '犬貓一般內科、疫苗與健康檢查、牙科洗牙、高齡犬貓定期健檢'),
  v('v02', '2026-08-23', 'valley', '暖暖寵物復健中心', '基隆市', '服務項目', '水療與跑步機復健、按摩、癱瘓犬居家照護指導'),
  v('v03', '2026-09-05', 'valley', '老友寵物安養園', '臺北市內湖區', '服務項目', '日間照顧、長期安養、定期復健、到府照護'),
  v('v04', '2026-09-14', 'forest', '森活動物醫院', '桃園市', F, '內外科與急重症、影像檢查、腫瘤科、安寧緩和醫療諮詢'),
  v('v05', '2026-09-28', 'forest', '康健動物醫院', '新北市板橋區', F, '犬貓內外科、骨科與關節疾病、雷射復健、營養諮詢'),
  v('v06', '2026-10-09', 'forest', '好朋友動物醫院', '臺北市大安區', F, '犬貓內科、皮膚科、眼科、牙科、24 小時夜間急診'),
  v('v07', '2026-10-21', 'forest', '安心動物醫院', '臺北市士林區', F, '老犬老貓門診、慢性腎病與心臟病追蹤、居家安寧照護指導'),
  v('v08', '2026-10-21', 'forest', '貓空動物醫院', '臺北市士林區', F, '貓咪專科（貓友善診間）、慢性病管理、行為諮詢'),
  v('v09', '2026-11-02', 'hollow', '森林系心理諮商所', '臺北市大安區', '諮商形式', '個別諮商、寵物失落與悲傷陪伴、線上諮商'),
  v('v10', '2026-11-06', 'forest', '寵樂動物醫院', '新北市', F, BIG),
  v('v11', '2026-11-12', 'valley', '毛孩長照小屋', '新北市中和區', '服務項目', '安親、公園散步、長照、專屬獨立空間'),
  v('v12', '2026-11-18', 'forest', '唯光動物醫院', '新北市永和區', F, '內外科與檢驗、牙科與口腔、中醫與復健、重症與友善空間'),
  v('v13', '2026-11-24', 'forest', '豆皮動物醫院', '新北市', F, BIG),
  v('v14', '2026-11-24', 'forest', '中盟動物醫院', '新北市', F, '提供動物復健中心與中西獸醫整合醫療。'),
]
const localDate = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
/** 從地址取出「縣市＋行政區」當作關鍵字備援，例如「臺北市大安區」 */
export const areaOf = (addr?: string) => { const m = addr?.match(/^([^市縣]{1,3}[市縣])([^區鄉鎮市]{1,3}[區鄉鎮市])?/); return m ? `${m[1]}${m[2] ?? ''}` : '' }
export function useVisits() {
  const [visits, setVisits] = useStored<Visit[]>('visits', seedVisits())
  const addVisit = (x: Omit<Visit, 'id' | 'at'>) => setVisits((l) => [...l, { ...x, id: uid(), at: localDate() }])
  return { visits, addVisit }
}

// ───── 學習收藏 ─────
export function useSaved() {
  const [saved, setSaved] = useStored<Record<string, string>>('learn:saved', { 'k-joint': '11/28', 'k-dementia': '11/25', 's-1': '11/27', 's-2': '11/20', 'r-4': '11/29', 'r-3': '11/22' })
  const toggle = (id: string) => setSaved((o) => { const n = { ...o }; if (n[id]) delete n[id]; else { const d = new Date(); n[id] = `${d.getMonth() + 1}/${d.getDate()}` } return n })
  return { saved, toggle, has: (id: string) => !!saved[id] }
}

// ───── 個人資料 ─────
export interface Owner { photo: string; nick: string; region: string; years: string; months: string; carers: string[] }
export interface Med { id: string; name: string; freq: string }
export interface Pet {
  id: string; name: string; species: string; breed: string; ageY: string; ageM: string; gender: string; weight: string
  photo: string; stage: string; disease: string; meds: Med[]; diet: string; activity: string; updated: string; memorial?: boolean
}
const seedOwner = (): Owner => ({ photo: ownerImg, nick: '豆咪媽媽', region: '新北市', years: '13', months: '2', carers: ['阿公'] })
const seedPets = (): Pet[] => [
  { id: 'p1', name: '豆豆', species: '狗', breed: '米克斯', ageY: '14', ageM: '5', gender: '男生', weight: '8.2', photo: dogImg, stage: '安寧照護中', disease: '慢性腎衰竭 第4期', meds: [{ id: 'm1', name: '皮下輸液', freq: '每日 1 次・20:00' }, { id: 'm2', name: '止吐藥', freq: '需要時使用' }], diet: '低磷處方飼料，少量多餐；對雞肉過敏', activity: '約 10 分鐘', updated: '5天前' },
  { id: 'p2', name: '小小', species: '貓', breed: '米克斯', ageY: '3', ageM: '2', gender: '女生', weight: '3.6', photo: '', stage: '穩定', disease: '', meds: [], diet: '', activity: '約 30 分鐘', updated: '2週前' },
]
/** 目前選擇的寵物（全站共用；各區資料依寵物 id 分開存） */
export const ACTIVE_PET_KEY = 'pet:active'
export function activePetId(): string {
  const pets = load<Pet[]>('me:pets', seedPets())
  const id = load<string>(ACTIVE_PET_KEY, '')
  return (pets.find((p) => p.id === id) ?? pets[0])?.id ?? 'p1'
}
export function useActivePetId(): string {
  const [pets] = useStored<Pet[]>('me:pets', seedPets())
  const [id] = useStored<string>(ACTIVE_PET_KEY, '')
  return (pets.find((p) => p.id === id) ?? pets[0])?.id ?? 'p1'
}
export function useProfile() {
  const [owner, setOwner] = useStored<Owner>('me:owner', seedOwner())
  const [pets, setPets] = useStored<Pet[]>('me:pets', seedPets())
  const [petIdx, setPetIdx] = useStored<number>('me:petIdx', 0)
  return { owner, setOwner, pets, setPets, petIdx, setPetIdx }
}

export interface Settings { vibrate: boolean; walk: boolean; med: boolean; memoryFreq: string; quietHours: string; range: string; bigFont: boolean; dark: boolean; lang: string; exportFmt: string; lastBackup: string; shareCare: boolean; shareAnon: boolean; permLoc: string; permCam: string; permNotif: string }
export const DEFAULT_SETTINGS: Settings = { vibrate: true, walk: true, med: true, memoryFreq: '每日最多 1 次', quietHours: '22:00–08:00 不打擾', range: '15 m（標準）', bigFont: false, dark: false, lang: '繁體中文', exportFmt: '相簿・JPEG', lastBackup: '昨天', shareCare: true, shareAnon: false, permLoc: '已允許', permCam: '已允許', permNotif: '已允許' }
export function useSettings() {
  const [s, set] = useStored<Settings>('settings', DEFAULT_SETTINGS)
  return [s, (p: Partial<Settings>) => set((o) => ({ ...o, ...p }))] as const
}

export const petAvatar = (p: Pet) => p.photo || ''
