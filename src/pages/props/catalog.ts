import { load, save } from '../../data/storage'
import { activePetId } from '../../data/game'
import m1 from '../../assets/v2/props/m1.svg'
import m2 from '../../assets/v2/props/m2.svg'
import m3 from '../../assets/v2/props/m3.svg'
import m4 from '../../assets/v2/props/m4.svg'
import m5 from '../../assets/v2/props/m5.svg'
import m6 from '../../assets/v2/props/m6.svg'
import m7 from '../../assets/v2/props/m7.svg'
import c1 from '../../assets/v2/props/c1.svg'
import c2 from '../../assets/v2/props/c2.svg'
import c3 from '../../assets/v2/props/c3.svg'
import c4 from '../../assets/v2/props/c4.svg'
import c5 from '../../assets/v2/props/c5.svg'
import c6 from '../../assets/v2/props/c6.svg'
import r1 from '../../assets/v2/props/r1.svg'
import r2 from '../../assets/v2/props/r2.svg'
import r3 from '../../assets/v2/props/r3.svg'
import r4 from '../../assets/v2/props/r4.svg'
import r5 from '../../assets/v2/props/r5.svg'
import r6 from '../../assets/v2/props/r6.svg'
import hm from '../../assets/v2/props/hm.svg'
import hc from '../../assets/v2/props/hc.svg'
import hr from '../../assets/v2/props/hr.svg'

export type PropCat = 'med' | 'care' | 'rite'
export interface PropCard { no: string; name: string; tag: string; img: string; what: string; when: string; price: string; how?: string }

/** 各類別的名稱、色系（Figma：珍藏地點／長照山谷／道別港灣）、文案 */
export const CAT_INFO: Record<PropCat, { label: string; deep: string; soft: string; main: string; place: string; lockHint: string; unit: string; head: string; goto?: string; gotoLabel?: string }> = {
  med: { label: '醫療', deep: '#2c6e5a', soft: '#eaf6f1', main: '#9fd3c1', place: '醫院', lockHint: '拜訪醫院取得', unit: '間醫院', head: hm, goto: '/forest/med', gotoLabel: '前往醫療規劃' },
  care: { label: '長照', deep: '#6f6224', soft: '#f7f3e0', main: '#e6d9a2', place: '長照機構', lockHint: '參訪長照機構', unit: '間長照機構', head: hc, goto: '/forest/care', gotoLabel: '前往長照規劃' },
  rite: { label: '禮儀', deep: '#3a6070', soft: '#eaf1f4', main: '#b8cfd9', place: '禮儀公司', lockHint: '參訪禮儀公司', unit: '間禮儀公司', head: hr, goto: '/forest/rite', gotoLabel: '前往禮儀規劃' },
}

/** 道具卡目錄。內容為示意文字，可再依實際資料修改 */
export const CATALOG: Record<PropCat, PropCard[]> = {
  med: [
    { no: '01', name: '醫用繃帶', tag: '傷口護理', img: m1, what: '彈性自黏、不黏毛，用來包覆與固定傷口或敷料。', when: '術後傷口保護、皮膚受傷、需要暫時固定敷料時，依醫師指示使用。', price: '一捲約幾十到百元；院內包紮依各診所收費為準。' },
    { no: '02', name: '寵物眼藥水', tag: '眼部護理', img: m2, what: '改善結膜炎、角膜刺激或乾眼等眼睛不適的藥水。', when: '眼睛紅腫、分泌物變多、頻繁眨眼或揉眼，經醫師診斷後點用。', price: '一瓶約一兩百到四五百元，依成分而異。' },
    { no: '03', name: '醫院貼紙', tag: '看診紀念', img: m3, what: '看診結束後給乖乖完成檢查的毛孩的小獎勵。', when: '每次看診或打完針後，貼在手冊或衣服上留作紀念。', price: '多數院所免費贈送。' },
    { no: '04', name: '無針頭餵藥器', tag: '餵藥輔助', img: m4, what: '前端沒有針頭的針筒，可以安全地把藥水送進嘴巴。', when: '需要每天餵液體藥物、營養品，或毛孩不願意自己吃藥時。', price: '一支約十到幾十元，院內通常會附贈。' },
    { no: '05', name: '疫苗接種手冊', tag: '健康紀錄', img: m5, what: '記錄疫苗、驅蟲與健康檢查的小冊子。', when: '施打疫苗、住宿、美容或搬家需要出示接種紀錄時。', price: '通常初診時由院所免費提供。' },
    { no: '06', name: '安撫小點心', tag: '情緒安撫', img: m6, what: '低熱量、好入口的小零食，用來轉移注意力與建立正向印象。', when: '候診、量體重、檢查或處置前後，幫緊張的毛孩放鬆。', price: '一包約幾十到兩百元；有特殊飲食限制時請先詢問醫師。' },
    { no: '07', name: '拋棄式尿墊', tag: '居家照護', img: m7, what: '吸水防漏、保持乾淨，避免毛孩尿濕或弄髒環境。', when: '緊張漏尿、術後／住院／生病、外出搭車、幼犬貓訓練，或觀察尿量與顏色。', price: '一包約幾十到兩百多元（單片多為幾塊到十幾塊）；院內使用依各診所收費為準。' },
  ],
  care: [
    { no: '01', name: '寵物推車', tag: '行動輔助', img: c1, what: '讓行動不便或體力變差的毛孩也能安穩外出透氣。', when: '長距離散步、後腳無力、術後復原期或天氣不佳需要保護時。', price: '約一兩千到數千元，依尺寸與功能而異。' },
    { no: '02', name: '防滑地墊', tag: '居家環境', img: c2, what: '鋪在光滑地板上增加抓地力，降低滑倒與關節負擔。', when: '走路不穩、起身困難、地板為磁磚或木地板。', price: '依尺寸約數百到數千元。' },
    { no: '03', name: '寵物尿布', tag: '清潔護理', img: c3, what: '協助控制漏尿與排便，讓臥床或失禁的毛孩保持乾爽。', when: '失禁、長時間臥床、外出或夜間無法隨時帶出門時。', price: '一包約一兩百到四百元；請依體型選對尺寸並定時更換。' },
    { no: '04', name: '高腳碗架', tag: '飲食照護', img: c4, what: '把碗墊高，減少低頭與頸部的負擔，吃喝更順暢。', when: '頸部或關節不適、吞嚥吃力、年長毛孩吃飯容易嗆到。', price: '約一兩百到五百元。' },
    { no: '05', name: '保暖毯', tag: '舒適保暖', img: c5, what: '柔軟保暖，幫肌肉量變少、怕冷的毛孩維持體溫。', when: '天冷、長時間休息、術後或體溫調節變差的長輩毛孩。', price: '約一兩百到六百元。' },
    { no: '06', name: '支撐靠枕', tag: '臥姿支撐', img: c6, what: '調整臥姿與支撐身體，減少壓迫與褥瘡風險。', when: '長時間趴臥、需要抬高上半身進食或呼吸比較吃力時。', price: '約兩三百到八百元。' },
  ],
  rite: [
    { no: '01', name: '紀念相框', tag: '紀念留存', img: r1, what: '把最喜歡的照片放進相框，擺在看得見的地方陪伴你。', when: '現在就可以。想留下毛孩模樣、佈置紀念角落或告別儀式時。', price: '約兩三百到一千多元，依材質與尺寸而異。', how: '挑一張毛孩最放鬆的照片，列印後放進相框；也可以先把照片存在手機相簿。' },
    { no: '02', name: '掌印拓印', tag: '紀念留存', img: r2, what: '用黏土或印泥留下毛孩的腳掌印，作為獨一無二的紀念。', when: '告別前後，或想為陪伴的時光留下一份實體紀錄。', price: '自製材料約一兩百元；禮儀公司製作依方案報價。', how: '準備無毒黏土或寵物專用印泥，趁毛孩放鬆時輕輕按壓；也可以請禮儀公司協助。' },
    { no: '03', name: '紀念罐', tag: '安放紀念', img: r3, what: '安放毛髮、骨灰或紀念小物的容器。', when: '火化後想把毛孩留在身邊，或收藏象徵性的紀念物時。', price: '約數百到數千元，依材質與工藝而異。', how: '先決定要放什麼（毛髮、小玩具、紀念小物），再挑選大小合適的密封罐；也可以請禮儀公司協助。' },
    { no: '04', name: '花束', tag: '獻花致意', img: r4, what: '以鮮花或乾燥花表達感謝與思念。', when: '告別式、紀念日，或想在紀念角落放上心意時。', price: '約兩三百到一千多元。', how: '選擇毛孩常待的角落擺放，或請花店搭配柔和色系；也能和禮儀公司討論告別式的佈置。' },
    { no: '05', name: '燭光', tag: '追思陪伴', img: r5, what: '點一盞安全的燭光，讓追思的時刻多一點溫暖與平靜。', when: '追思、睡前想念，或紀念日的小儀式。', price: '約幾十到三四百元；請使用穩固燭台並注意用火安全。', how: '準備穩固的燭台或電子蠟燭，放在安全、不易碰倒的地方，在想念牠的時候點亮。' },
    { no: '06', name: '紀念吊牌', tag: '隨身紀念', img: r6, what: '刻上名字或日期的小吊牌，可以隨身攜帶。', when: '想把毛孩帶在身邊、送給家人，或當作日常的小提醒。', price: '約兩三百到一千多元，依材質與刻字而異。', how: '可以請店家刻上名字或日期；也能先在紙上寫下想刻的字，確認後再訂製。' },
  ],
}

export interface Got { cat: PropCat; no: string; from: string; date: number; pid?: string }
const KEY = () => `props:got:${activePetId()}`
export const loadGot = () => load<Got[]>(KEY(), [])

/** 完成一次拜訪並翻開道具卡：依序發下一張未獲得的卡；同一筆規劃重複進入不會重複發卡 */
export function awardProp(cat: PropCat, from: string, pid: string): PropCard | null {
  const got = loadGot()
  const same = got.find((g) => g.pid === pid && g.cat === cat)
  const list = CATALOG[cat]
  if (same) return list.find((p) => p.no === same.no) ?? null
  const next = list.find((p) => !got.some((g) => g.cat === cat && g.no === p.no))
  if (!next) return null
  save(KEY(), [...got, { cat, no: next.no, from, date: Date.now(), pid }])
  return next
}
export const peekProp = (cat: PropCat, pid: string): PropCard | null => {
  const g = loadGot().find((x) => x.pid === pid && x.cat === cat)
  return g ? CATALOG[cat].find((p) => p.no === g.no) ?? null : null
}
