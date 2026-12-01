import type { SubId } from './config'
import type { Pair } from './components/PairList'

export type FieldType = 'line' | 'area' | 'photo' | 'photos' | 'pairs'
export interface FieldDef {
  key: string
  label: string                 // 修改頁標籤
  type: FieldType
  cardLabel?: string | false    // 卡片上的標籤；false＝不顯示標籤
  placeholder?: string
  hints?: [string, string]      // pairs：姓名／專長 placeholder
}
export interface Mood { id: string; date: string; text: string; photo: string }
export type Item = { id: string; name: string; kind?: string; moods?: Mood[] } & Record<string, any>
export type { Pair }

export interface ListConfig {
  id: SubId
  title: string
  defaultName: string           // 新增卡片的預設名稱（後面接 一、二、三…）
  intro: string
  introFootnote?: string
  help: string                  // 「？」視窗；預設同引言
  introButton: string
  fields: FieldDef[]
  link?: { text: string; href: string }
  search?: { fake: (q: string) => Partial<Item>[]; previewKeys: string[] }
  go?: { label: string; hint: string; tip?: string }
  editTip?: string              // 第一次進修改頁
  generalTip?: string           // 第一次進一般頁
  nameOptions?: string[]        // 3-1：標題下拉
  kindOptions?: string[]        // 5-1：地點／活動
  kindFields?: Record<string, string[]>
  moods?: boolean
}

const line = (key: string, label: string, extra: Partial<FieldDef> = {}): FieldDef => ({ key, label, type: 'line', ...extra })
const area = (key: string, label: string, extra: Partial<FieldDef> = {}): FieldDef => ({ key, label, type: 'area', ...extra })

const streets = ['文昌街', '民權東路', '中山北路', '忠孝東路', '溫州街', '和平西路']
const districts = ['大安區', '內湖區', '士林區']
const fake3 = (q: string, suffix: string[], fill: (i: number) => Partial<Item>): Partial<Item>[] =>
  [0, 1, 2].map((i) => ({
    name: `${q}${suffix[i]}`,
    address: `臺北市${districts[i]}${streets[(i * 2 + q.length) % streets.length]}${12 + i * 37}號`,
    phone: `02 ${2700 + i * 413} ${1000 + i * 2371}`,
    ...fill(i),
  }))

const MOA = 'https://www.moa.gov.tw/'

export const LISTS: Partial<Record<SubId, ListConfig>> = {
  '1-2': {
    id: '1-2', title: '醫療機構', defaultName: '醫療機構',
    intro: '毛孩慢慢老去時，專業的醫療機構是最重要的夥伴。提前找好合適的醫療機構與醫生，了解服務範圍，並實際去現場觀察環境，飼主和寵物都能更安心喔！',
    help: '毛孩慢慢老去時，專業的醫療機構是最重要的夥伴。提前找好合適的醫療機構與醫生，了解服務範圍，並實際去現場觀察環境，飼主和寵物都能更安心喔！',
    introButton: '開始規劃',
    link: { text: '農業部全國獸醫師執業、診療機構開業查詢', href: MOA },
    fields: [
      line('address', '地址'), line('phone', '電話/聯絡方式'), area('items', '醫治項目'),
      { key: 'doctors', label: '推薦醫師', type: 'pairs', hints: ['醫師姓名', '專長'] },
      area('env', '診療環境'), area('hardware', '硬體設施'), area('night', '夜間與急診服務'), area('referral', '轉診機制'), area('notes', '其他注意事項'),
    ],
    search: {
      previewKeys: ['address', 'phone', 'items'],
      fake: (q) => fake3(q, ['動物醫院', '動物診所', '寵物醫療中心'], (i) => ({
        items: ['犬貓內外科專業醫療及手術、癱瘓復健長照、影像科、心臟科、牙科、專業全身健康檢查', '犬貓內外科手術、復健長照', '犬貓一般內外科、疫苗與健康檢查'][i],
      })),
    },
    go: { label: '出發看看', hint: '導航至醫療機構，解鎖更多任務。', tip: '點「出發看看」即可導航至醫療機構，解鎖更多任務。' },
    editTip: '查詢到適合的機構後，可以前往農業部「全國獸醫師執業、診療機構開業查詢」系統確認業者是否合法經營。\n\n填寫完基本資料後，記得儲存喔！',
  },
  '2-1': {
    id: '2-1', title: '長照機構', defaultName: '長照機構',
    intro: '寵物長照機構提供短期、長期、定期復健、到府照護等多樣化、客製化的服務。長照服務讓毛孩可以受到更全方位的呵護，也幫助飼主從忙碌的照護生活中得到喘息，儲備力量陪伴寵物走下一哩路。',
    help: '寵物長照機構提供短期、長期、定期復健、到府照護等多樣化、客製化的服務。長照服務讓毛孩可以受到更全方位的呵護，也幫助飼主從忙碌的照護生活中得到喘息，儲備力量陪伴寵物走下一哩路。',
    introButton: '開始規劃',
    link: { text: '農業部合法寵物業者名單', href: MOA },
    fields: [line('address', '地址'), line('phone', '電話/聯絡方式'), area('services', '服務項目'), area('env', '環境'), area('notes', '其他注意事項')],
    search: {
      previewKeys: ['address', 'phone', 'services'],
      fake: (q) => fake3(q, ['寵物長照中心', '毛孩安親園', '銀髮寵物照護所'], (i) => ({ services: ['安親、公園散步、長照', '日間照顧、復健按摩', '行動不便毛孩照護'][i] })),
    },
    go: { label: '出發看看', hint: '導航至長照機構，解鎖更多任務。', tip: '點「出發看看」即可導航至長照機構，進一步認識環境並解鎖更多任務。' },
    editTip: '在選擇合適的機構前，可以先在機構官網等處查詢許可字號，再前往農業部「寵物登記管理資訊網 - 合法寵物業者名單」確認業者是否合法經營。\n\n填寫完基本資料後，記得儲存喔！',
  },
  '2-2': {
    id: '2-2', title: '親友支援', defaultName: '親友',
    intro: '辛苦的長照路上不必孤單，必要時就向身邊的親友們尋求協助吧！分擔照護壓力的同時，也讓身邊的人們更了解你和毛孩的生活。',
    help: '辛苦的長照路上不必孤單，必要時就向身邊的親友們尋求協助吧！分擔照護壓力的同時，也讓身邊的人們更了解你和毛孩的生活。\n\n填寫基本資料、提醒事項、上傳照片後，即可一鍵生成「幫手小卡」，把重要的照護資訊一次告訴親友，也表達你的感謝。',
    introButton: '新增親友',
    fields: [
      line('address', '地址'), line('phone', '電話/聯絡方式'), area('help', '可以幫忙什麼'), area('remind', '提醒事項'), area('thanks', '感謝的話'),
      { key: 'photo', label: '毛孩照片', type: 'photo' },
    ],
    go: { label: '製作幫手小卡', hint: '一張卡片裡把重要的事全部說完，包含你的感謝！', tip: '一鍵生成「幫手小卡」，把重要的照護資訊一次告訴親友，也表達你的感謝。' },
    editTip: '填寫基本資料、提醒事項、上傳照片後，記得儲存喔！',
  },
  '3-1': {
    id: '3-1', title: '我們的起點', defaultName: '我們的起點',
    intro: '還記得你與毛孩第一次相遇嗎？\n\n研究指出，寵物長照、臨終經驗深深影響飼主對毛孩生命週期的想法和感覺，甚至更甚多年的相處經驗。*\n\n不過，我們也可以藉這個時刻回想與毛孩共同生活的起點，有助於我們更全面理解、記憶牠們的生命週期。\n\n回想第一次見面、第一次一起回家、第一次玩在一起、第一次和家人碰面的時刻，用圖畫、文字、影片或是其他方式，記錄美好的點點滴滴吧！',
    introFootnote: '*Joo, S., Chun, MS. Moving through pets’ end of life: South Korean pet owners’ experiences and implications for veterinary practices. BMC Vet Res 22, 328 (2026).',
    help: '還記得你與毛孩第一次相遇嗎？\n\n研究指出，寵物長照、臨終經驗深深影響飼主對毛孩生命週期的想法和感覺，甚至更甚多年的相處經驗。*\n\n不過，我們也可以藉這個時刻回想與毛孩共同生活的起點，有助於我們更全面理解、記憶牠們的生命週期。\n\n回想第一次見面、第一次一起回家、第一次玩在一起、第一次和家人碰面的時刻，用圖畫、文字、影片或是其他方式，記錄美好的點點滴滴吧！',
    introButton: '新增回憶',
    nameOptions: ['第一次見面', '第一次一起回家', '第一次出遠門', '自訂'],
    fields: [
      area('story', '寫點什麼吧', { cardLabel: false }),
      { key: 'photos', label: '照片上傳', type: 'photos', cardLabel: false },
    ],
  },
  '3-2': {
    id: '3-2', title: '喜歡的地點', defaultName: '地點',
    intro: '毛孩老了，或許不像以前那樣精力滿滿，但還是可以享受出門玩耍的樂趣喔！從熟悉的地點開始，回味以前發生的種種，一起創造新的老年回憶。\n\n適時規劃出門玩的行程，也可以讓毛孩不會覺得每次出門、搭車就是去看醫生，藉此降低焦慮與恐懼感。',
    help: '毛孩老了，或許不像以前那樣精力滿滿，但還是可以享受出門玩耍的樂趣喔！從熟悉的地點開始，回味以前發生的種種，一起創造新的老年回憶。\n\n適時規劃出門玩的行程，也可以讓毛孩不會覺得每次出門、搭車就是去看醫生，藉此降低焦慮與恐懼感。',
    introButton: '新增地點',
    fields: [line('address', '地址'), area('memory', '特別的回憶'), { key: 'photo', label: '照片上傳', type: 'photo', cardLabel: false }],
    go: { label: '出發看看', hint: '導航至喜歡的地點，解鎖更多任務。', tip: '點「出發看看」即可導航至喜歡的地點，解鎖更多任務。' },
  },
  '4-1': {
    id: '4-1', title: '緊急聯絡人', defaultName: '聯絡人',
    intro: '當毛孩離開時，悲傷可能讓我們一時不知所措。提前留下信任的親友、醫師聯絡資訊，讓你需要緊急協助時，能有依靠。',
    help: '當毛孩離開時，悲傷可能讓我們一時不知所措。提前留下信任的親友、醫師聯絡資訊，讓你需要緊急協助時，能有依靠。',
    introButton: '新增聯絡人',
    fields: [line('address', '地址'), line('phone', '電話/聯絡方式')],
    generalTip: '上下拖曳卡片可以排序聯絡順序喔！',
  },
  '4-2': {
    id: '4-2', title: '禮儀服務', defaultName: '禮儀公司',
    intro: '與毛孩道別的路上有溫暖也有艱辛，而禮儀服務陪伴牠們走完最後一哩路，有尊嚴地離開這個世界。\n\n禮儀與殯葬公司提供寵物離世後的接體、喪葬、告別儀式、紀念物製作等服務，有多樣化的組合，如喪葬包含集體、個別，水化、火化等方式。預先查詢好機構，決定適合毛孩的道別方式，也是一種美好的陪伴。',
    help: '與毛孩道別的路上有溫暖也有艱辛，而禮儀服務陪伴牠們走完最後一哩路，有尊嚴地離開這個世界。\n\n禮儀與殯葬公司提供寵物離世後的接體、喪葬、告別儀式、紀念物製作等服務，有多樣化的組合，如喪葬包含集體、個別，水化、火化等方式。預先查詢好機構，決定適合毛孩的道別方式，也是一種美好的陪伴。',
    introButton: '開始規劃',
    fields: [
      line('address', '地址'), line('phone', '電話/聯絡方式'), area('pickup', '接體方式'), area('handling', '遺體處理'), area('placement', '骨灰安置'),
      area('ceremony', '告別儀式'), area('other', '其他服務'), area('fee', '收費'), area('env', '環境'), area('notes', '其他注意事項'),
    ],
    search: {
      previewKeys: ['address', 'phone', 'pickup'],
      fake: (q) => fake3(q, ['寵物生命禮儀', '毛孩安息園', '寵物追思中心'], (i) => ({
        pickup: ['24小時專人接體，提供到府接送', '預約接體', '專人到府接送'][i],
        handling: ['遺體SPA、冰存、個別或團體火化', '個別火化', ''][i],
      })),
    },
    go: { label: '出發看看', hint: '導航至禮儀服務機構，解鎖更多任務。', tip: '點「出發看看」即可導航至禮儀服務機構，進一步認識環境並解鎖更多任務。' },
  },
  '5-1': {
    id: '5-1', title: '放鬆旅程', defaultName: '地點',
    intro: '照顧毛孩的日子裡，也別忘了留一點時間給自己。先記下幾個喜歡的活動和地點，讓APP提醒你為自己預留放鬆的空間。\n\n充飽電後，不妨留下一點紀錄，讓未來的你知道自己值得休息的時光。',
    help: '照顧毛孩的日子裡，也別忘了留一點時間給自己。先記下幾個喜歡的活動和地點，讓APP提醒你為自己預留放鬆的空間。\n\n充飽電後，不妨留下一點紀錄，讓未來的你知道自己值得休息的時光。',
    introButton: '新增旅程',
    kindOptions: ['地點', '活動'],
    kindFields: { 地點: ['address', 'memo'], 活動: ['memo'] },
    fields: [line('address', '地址'), area('memo', '給自己的提醒')],
    moods: true,
  },
  '5-2': {
    id: '5-2', title: '諮商機構', defaultName: '諮商機構',
    intro: '照顧毛孩的路上，你的情緒也很重要。無論是面對照護壓力、離別的不安，或只是想找個人說說話，都可以尋求專業諮商機構的支持。\n\n提前整理諮商機構資訊，讓需要時的你，能找到一個安心傾訴的地方。',
    help: '照顧毛孩的路上，你的情緒也很重要。無論是面對照護壓力、離別的不安，或只是想找個人說說話，都可以尋求專業諮商機構的支持。\n\n提前整理諮商機構資訊，讓需要時的你，能找到一個安心傾訴的地方。',
    introButton: '開始規劃',
    fields: [
      line('address', '地址'), line('phone', '電話/聯絡方式'),
      { key: 'counselors', label: '推薦諮商師', type: 'pairs', hints: ['諮商師姓名', '專長'] },
      area('mode', '諮商形式'), area('fee', '收費'), area('env', '環境'), area('notes', '其他注意事項'),
    ],
    search: {
      previewKeys: ['address', 'phone'],
      fake: (q) => fake3(q, ['心理諮商所', '身心診所', '心理健康中心'], (i) => ({
        counselors: [[{ a: '陳美莉', b: '失落與哀傷' }], [{ a: '王語彤', b: '情緒調適' }], [{ a: '林建宏', b: '家庭與關係' }]][i],
      })),
    },
    go: { label: '出發看看', hint: '導航至諮商機構，解鎖更多任務。', tip: '點「出發看看」即可導航至諮商機構，進一步認識環境並解鎖更多任務。' },
  },
}
