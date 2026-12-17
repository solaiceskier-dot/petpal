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
import k1 from '../../assets/v2/props/k1.svg'
import k2 from '../../assets/v2/props/k2.svg'
import k3 from '../../assets/v2/props/k3.svg'
import k4 from '../../assets/v2/props/k4.svg'
import k5 from '../../assets/v2/props/k5.svg'
import hk from '../../assets/v2/props/hk.svg'
import hm from '../../assets/v2/props/hm.svg'
import hc from '../../assets/v2/props/hc.svg'
import hr from '../../assets/v2/props/hr.svg'

export type PropCat = 'med' | 'care' | 'rite' | 'mind'
export interface PropCard { no: string; name: string; tag: string; img: string; what: string; when: string; price: string; how?: string }

/** 各類別的名稱、色系（Figma：珍藏地點／長照山谷／道別港灣）、文案 */
export const CAT_INFO: Record<PropCat, { label: string; deep: string; soft: string; main: string; place: string; lockHint: string; unit: string; head: string; goto?: string; gotoLabel?: string }> = {
  med: { label: '醫療', deep: '#9a5424', soft: '#fcefe2', main: '#f4b880', place: '醫院', lockHint: '拜訪醫院取得', unit: '間醫院', head: hm, goto: '/forest/med', gotoLabel: '前往醫療規劃' },
  care: { label: '長照', deep: '#6f6224', soft: '#f7f3e0', main: '#e6d9a2', place: '長照機構', lockHint: '參訪長照機構', unit: '間長照機構', head: hc, goto: '/forest/care', gotoLabel: '前往長照規劃' },
  mind: { label: '心靈', deep: '#2f7d6a', soft: '#e6f4ee', main: '#9fd3c1', place: '心靈天空', lockHint: '在心靈天空獲得', unit: '次心靈記錄', head: hk, goto: '/sky/menu', gotoLabel: '前往心靈天空' },
  rite: { label: '禮儀', deep: '#3a6070', soft: '#eaf1f4', main: '#b8cfd9', place: '禮儀公司', lockHint: '參訪禮儀公司', unit: '間禮儀公司', head: hr, goto: '/forest/rite', gotoLabel: '前往禮儀規劃' },
}

/** 道具卡目錄。內容為示意文字，可再依實際資料修改 */
export const CATALOG: Record<PropCat, PropCard[]> = {
  med: [
    { no: '01', name: '醫用繃帶', tag: '傷口護理', img: m1, what: '彈性自黏、不黏毛，用來包覆與固定傷口或敷料。', when: '術後傷口保護、皮膚受傷、需要暫時固定敷料時，依醫師指示使用。', price: '一捲約幾十到百元；院內包紮依各診所收費為準。' },
    { no: '02', name: '寵物眼藥水', tag: '眼部護理', img: m2, what: '改善結膜炎、角膜刺激或乾眼等眼睛不適的藥水。', when: '眼睛紅腫、分泌物變多、頻繁眨眼或揉眼，經醫師診斷後點用。', price: '一瓶約一兩百到四五百元，依成分而異。' },
  ],
  care: [
    { no: '01', name: '寵物推車', tag: '行動輔助', img: c1, what: '讓行動不便或體力變差的毛孩也能安穩外出透氣。', when: '長距離散步、後腳無力、術後復原期或天氣不佳需要保護時。', price: '約一兩千到數千元，依尺寸與功能而異。' },
    { no: '02', name: '防滑地墊', tag: '居家環境', img: c2, what: '鋪在光滑地板上增加抓地力，降低滑倒與關節負擔。', when: '走路不穩、起身困難、地板為磁磚或木地板。', price: '依尺寸約數百到數千元。' },
  ],
  rite: [
    { no: '01', name: '紀念相框', tag: '紀念留存', img: r1, what: '把最喜歡的照片放進相框，擺在看得見的地方陪伴你。', when: '現在就可以。想留下毛孩模樣、佈置紀念角落或告別儀式時。', price: '約兩三百到一千多元，依材質與尺寸而異。', how: '挑一張毛孩最放鬆的照片，列印後放進相框；也可以先把照片存在手機相簿。' },
    { no: '02', name: '掌印拓印', tag: '紀念留存', img: r2, what: '用黏土或印泥留下毛孩的腳掌印，作為獨一無二的紀念。', when: '告別前後，或想為陪伴的時光留下一份實體紀錄。', price: '自製材料約一兩百元；禮儀公司製作依方案報價。', how: '準備無毒黏土或寵物專用印泥，趁毛孩放鬆時輕輕按壓；也可以請禮儀公司協助。' },
  ],
  mind: [
    { no: '01', name: '花圈', tag: '地點陪伴', img: k1, what: '又與毛孩度過了美好的時光！把記憶都保存下來，在心裡串成美麗的花圈吧。', when: '帶毛孩出門、抵達喜歡的地點時獲得。', price: '這是一張紀念卡，不需要任何費用。' },
    { no: '02', name: '小腳印', tag: '一路相伴', img: k2, what: '每一個腳印，都是一起走過的路。', when: '紀錄回憶、陪伴毛孩的日子裡獲得。', price: '這是一張紀念卡，不需要任何費用。' },
    { no: '03', name: '手寫信', tag: '寫給牠的話', img: k3, what: '把說不出口的話寫下來，牠都聽得見。', when: '想念或想說些什麼的時候獲得。', price: '這是一張紀念卡，不需要任何費用。' },
    { no: '04', name: '燭光', tag: '溫柔陪伴', img: k4, what: '點一盞小小的光，陪自己靜靜待一會兒。', when: '為自己留下喘息的時間後獲得。', price: '這是一張紀念卡，不需要任何費用。' },
    { no: '05', name: '紀念相框', tag: '珍藏時光', img: r1, what: '把最喜歡的那一刻放進相框，隨時都看得見。', when: '記錄下珍貴的回憶後獲得。', price: '這是一張紀念卡，不需要任何費用。' },
    { no: '06', name: '相伴時光', tag: '飼主陪伴', img: k5, what: '謝謝你一直陪在牠身邊，你們都很棒。', when: '持續照顧與陪伴，累積了好多心意時獲得。', price: '這是一張紀念卡，不需要任何費用。' },
  ],
}

export interface Got { cat: PropCat; no: string; from: string; date: number; pid?: string }
const KEY = () => `props:got:${activePetId()}`
export const loadGot = () => load<Got[]>(KEY(), [])

/** 完成一次拜訪並翻開道具卡：依序發下一張未獲得的卡；同一筆規劃重複進入不會重複發卡 */
export function awardProp(cat: PropCat, from: string, pid: string, random = false): PropCard | null {
  const got = loadGot()
  const same = got.find((g) => g.pid === pid && g.cat === cat)
  const list = CATALOG[cat]
  if (same) return list.find((p) => p.no === same.no) ?? null
  const left = list.filter((p) => !got.some((g) => g.cat === cat && g.no === p.no))
  const next = random ? left[Math.floor(Math.random() * left.length)] : left[0]
  if (!next) return null
  save(KEY(), [...got, { cat, no: next.no, from, date: Date.now(), pid }])
  return next
}
export const peekProp = (cat: PropCat, pid: string): PropCard | null => {
  const g = loadGot().find((x) => x.pid === pid && x.cat === cat)
  return g ? CATALOG[cat].find((p) => p.no === g.no) ?? null : null
}

/** 心靈卡：喘息／回憶每累積 3 次新增，隨機給一張（回傳 pid 供翻卡頁領取；未達門檻回傳 null） */
export function countMind(kind: 'memory' | 'respite', every = 3): string | null {
  const key = `mind:count:${activePetId()}:${kind}`
  const n = load<number>(key, 0) + 1
  save(key, n)
  if (n % every !== 0) return null
  const left = CATALOG.mind.filter((p) => !loadGot().some((g) => g.cat === 'mind' && g.no === p.no))
  return left.length ? `${kind}-${n}` : null
}
