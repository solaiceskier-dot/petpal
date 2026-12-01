import type { SubId } from './config'

export interface FieldDef { key: string; label: string; type: 'line' | 'area' | 'photo'; rows?: number; placeholder?: string }
export type Item = { id: string; name: string; kind?: string; moods?: Mood[] } & Record<string, any>
export interface Mood { id: string; date: string; text: string; photo: string; note?: string }

export interface ListConfig {
  id: SubId
  defaultTitle: string
  help: string
  intro: string
  introButton: string
  namePlaceholder: string
  fields: FieldDef[]
  /** 查詢→加入清單 */
  search?: { placeholder: string; badge?: string; fake: (q: string) => Partial<Item>[] }
  go?: { label: string; tip: string }
  editTip?: string
  generalTip?: string
  nameOptions?: string[]          // 3-1：卡片標題下拉
  kindOptions?: string[]          // 5-1：地點／活動
  kindFields?: Record<string, string[]> // 各種類顯示的欄位
  moods?: boolean                 // 5-1：心情記錄
}

const line = (key: string, label: string, placeholder = ''): FieldDef => ({ key, label, type: 'line', placeholder })
const area = (key: string, label: string, rows = 3, placeholder = ''): FieldDef => ({ key, label, type: 'area', rows, placeholder })
const photo = (key: string, label: string): FieldDef => ({ key, label, type: 'photo' })

const street = ['文昌街', '民權東路', '中山北路', '忠孝東路', '溫州街', '和平西路']
const fake3 = (q: string, suffix: string[], fill: (i: number) => Partial<Item>): Partial<Item>[] =>
  [0, 1, 2].map((i) => ({
    name: `${q}${suffix[i]}`,
    address: `臺北市${['大安區', '內湖區', '士林區'][i]}${street[(i * 2 + q.length) % street.length]}${12 + i * 37}號`,
    phone: `02 ${2700 + i * 413} ${1000 + i * 2371}`,
    ...fill(i),
  }))

export const LISTS: Partial<Record<SubId, ListConfig>> = {
  '1-2': {
    id: '1-2', defaultTitle: '醫療機構', namePlaceholder: '醫療機構名稱',
    help: '把毛孩看診的動物醫院整理在這裡，需要時可以快速找到地址、電話和重要的醫療資訊。\n\n可以用搜尋加入，也可以按右上角「＋」自己新增。',
    intro: '毛孩生病或需要照護時，事先知道去哪裡、找誰，會讓人安心許多。\n\n在這裡整理看診的醫療機構，記下地址、電話、推薦的醫師與夜間急診資訊，需要的時候一目了然。',
    introButton: '開始規劃',
    fields: [line('address', '地址'), line('phone', '電話/聯絡方式'), area('items', '醫治項目'), line('doctor', '推薦醫師'), area('env', '診療環境'), area('hardware', '硬體設施'), area('night', '夜間與急診服務'), area('referral', '轉診機制'), area('notes', '其他注意事項')],
    search: { placeholder: '輸入地址或醫療機構名稱', badge: '合法執業確認', fake: (q) => fake3(q, ['動物醫院', '動物診所', '寵物醫療中心'], (i) => ({ items: ['犬貓內外科專業醫療及手術、癱瘓復健長照、影像科、心臟科、牙科、專業全身健康檢查', '犬貓內外科手術、復健長照', '犬貓一般內外科、疫苗與健康檢查'][i], doctor: ['張軒祐', '林怡君', '陳柏宇'][i], env: ['貓犬分開候診，乾淨整潔，通風良好', '', ''][i] })) },
    go: { label: '出發看看', tip: '準備好就按「出發看看」，之後會帶你導航到這間醫療機構。' },
    editTip: '資料先自動儲存在這個瀏覽器裡。可以隨時補充看診的心得、醫師與夜間急診資訊，返回即可完成。',
  },
  '2-1': {
    id: '2-1', defaultTitle: '長照機構', namePlaceholder: '長照機構名稱',
    help: '整理適合毛孩的長照、安親或日間照顧機構，方便比較與聯絡。\n\n可以用搜尋加入，也可以按右上角「＋」自己新增。',
    intro: '毛孩年紀漸長、需要更多照顧時，長照或安親機構可以分擔日常的負擔。\n\n先把考慮中的機構記下來，比較服務內容、空間與預約方式，再慢慢決定。',
    introButton: '開始規劃',
    fields: [line('address', '地址'), line('phone', '電話/聯絡方式'), area('services', '服務項目'), area('space', '環境與空間'), area('booking', '預約與收費'), area('notes', '其他注意事項')],
    search: { placeholder: '輸入地址或長照機構名稱', fake: (q) => fake3(q, ['寵物長照中心', '毛孩安親園', '銀髮寵物照護所'], (i) => ({ services: ['安親、公園散步、長照', '日間照顧、復健按摩', '行動不便毛孩照護'][i], space: ['專屬獨立空間', '', ''][i], booking: ['全預約制', '', ''][i] })) },
    go: { label: '出發看看', tip: '準備好就按「出發看看」，之後會帶你導航到這間機構。' },
    editTip: '資料先自動儲存在這個瀏覽器裡。可以隨時補充服務、環境與預約方式，返回即可完成。',
  },
  '2-2': {
    id: '2-2', defaultTitle: '親友', namePlaceholder: '親友名稱',
    help: '記下能幫忙照顧毛孩的親友，以及需要他們協助的事，必要時可以做成小卡交給對方。',
    intro: '照顧毛孩不用一個人扛。\n\n把可以幫忙的親友、需要協助的事和注意事項寫下來，再做成幫手小卡，請他們輕鬆上手。',
    introButton: '新增親友',
    fields: [line('address', '地址'), line('phone', '聯絡電話'), area('help', '協助事項'), area('notes', '注意事項'), area('thanks', '想對他說的話'), photo('photo', '照片')],
    go: { label: '製作幫手小卡', tip: '「製作幫手小卡」會把這位親友的協助事項整理成一張小卡，方便傳給對方。' },
    editTip: '資料先自動儲存在這個瀏覽器裡。協助事項寫得越清楚，對方越容易幫上忙。',
  },
  '3-1': {
    id: '3-1', defaultTitle: '我們的起點', namePlaceholder: '回憶標題',
    help: '記下和毛孩一路走來的第一次：第一次見面、第一次一起回家、第一次出遠門……\n\n標題可以從選單挑選，也可以直接點標題自己改。',
    intro: '每一段陪伴，都從某個「第一次」開始。\n\n寫下那些剛認識的日子：牠的樣子、你的心情，和一起經歷的小事，讓回憶一直都在。',
    introButton: '新增回憶',
    nameOptions: ['第一次見面', '第一次一起回家', '第一次出遠門', '自訂'],
    fields: [area('story', '回憶故事', 4), photo('photo', '照片'), photo('photo2', '照片')],
  },
  '3-2': {
    id: '3-2', defaultTitle: '喜歡的地點', namePlaceholder: '地點名稱',
    help: '記下毛孩喜歡的地點，以及在那裡發生的特別回憶。',
    intro: '公園、河堤、家附近的小巷……毛孩總有幾個最愛的地方。\n\n把牠喜歡的地點和發生過的故事記下來，想牠的時候，也可以再去走走。',
    introButton: '新增地點',
    fields: [line('address', '地址'), area('memory', '特別的回憶', 3), photo('photo', '照片')],
    go: { label: '出發看看', tip: '準備好就按「出發看看」，之後會帶你導航到這個地點。' },
  },
  '4-1': {
    id: '4-1', defaultTitle: '緊急聯絡人', namePlaceholder: '聯絡人名稱',
    help: '緊急時可以聯絡、能代為照顧毛孩的人。長按卡片可以調整順序，越前面越優先聯絡。',
    intro: '萬一發生意外，誰可以第一時間接手照顧毛孩？\n\n先留下緊急聯絡人的名字與電話，並依優先順序排列，讓重要的時刻不慌亂。',
    introButton: '新增聯絡人',
    fields: [line('phone', '聯絡電話'), line('relation', '關係'), area('notes', '備註')],
    generalTip: '卡片可以長按拖曳調整順序，排在越前面越優先聯絡；長按不動可以刪除。',
  },
  '4-2': {
    id: '4-2', defaultTitle: '禮儀服務', namePlaceholder: '禮儀公司名稱',
    help: '提前了解寵物禮儀服務的內容與費用，並記下想聯絡的公司。\n\n可以用搜尋加入，也可以按右上角「＋」自己新增。',
    intro: '面對離別，提前了解選擇，會讓人比較有餘裕好好道別。\n\n在這裡整理禮儀公司的服務、儀式與費用計算，不急著決定，只是先準備。',
    introButton: '開始規劃',
    fields: [line('address', '地址'), line('phone', '電話/聯絡方式'), area('pickup', '接體服務'), area('cremation', '遺體處理與火化'), area('placement', '安置方式'), area('ceremony', '告別儀式'), area('extra', '其他服務'), area('price', '費用計算'), area('env', '環境設施'), area('notes', '其他注意事項')],
    search: { placeholder: '輸入地址或禮儀公司名稱', fake: (q) => fake3(q, ['寵物生命禮儀', '毛孩安息園', '寵物追思中心'], (i) => ({ pickup: ['24小時專人接體，提供到府接送', '預約接體', ''][i], cremation: ['遺體SPA、冰存、個別或團體火化', '個別火化', ''][i], placement: ['帶回、晉塔、樹葬、花葬、灑葬', '', ''][i] })) },
    go: { label: '出發看看', tip: '準備好就按「出發看看」，之後會帶你導航到這間禮儀公司。' },
  },
  '5-1': {
    id: '5-1', defaultTitle: '放鬆旅程', namePlaceholder: '名稱',
    help: '為自己安排放鬆的地點或活動，並留下當下的心情。',
    intro: '陪伴毛孩的路上，也別忘了照顧自己。\n\n安排幾個讓你放鬆的地點或小活動，走一走、坐一坐，再把心情留下來。',
    introButton: '新增旅程',
    kindOptions: ['地點', '活動'],
    kindFields: { 地點: ['address', 'memory'], 活動: ['memory'] },
    fields: [line('address', '地址'), area('memory', '特別的回憶', 3)],
    moods: true,
    go: { label: '出發看看', tip: '準備好就按「出發看看」，之後會帶你導航到這個地點。' },
  },
  '5-2': {
    id: '5-2', defaultTitle: '諮商機構', namePlaceholder: '諮商機構名稱',
    help: '整理想諮詢的心理諮商機構與推薦的諮商師。\n\n可以用搜尋加入，也可以按右上角「＋」自己新增。',
    intro: '悲傷需要被好好陪伴。\n\n如果覺得自己需要一點專業的支持，可以先把想了解的諮商機構與諮商師記下來。',
    introButton: '開始規劃',
    fields: [line('address', '地址'), line('phone', '電話/聯絡方式'), line('counselor', '推薦諮商師'), line('specialty', '專長'), area('env', '諮商環境'), area('hardware', '費用與時段'), area('notes', '其他注意事項')],
    search: { placeholder: '輸入地址或諮商機構名稱', fake: (q) => fake3(q, ['心理諮商所', '身心診所', '心理健康中心'], (i) => ({ counselor: ['陳美莉', '王語彤', '林建宏'][i], specialty: ['失落與哀傷', '情緒調適', '家庭與關係'][i] })) },
    go: { label: '出發看看', tip: '準備好就按「出發看看」，之後會帶你導航到這間諮商機構。' },
  },
}

export const LABELS: Record<string, string> = Object.fromEntries(
  Object.values(LISTS).flatMap((c) => c!.fields.map((f) => [`${c!.id}:${f.key}`, f.label])),
)
