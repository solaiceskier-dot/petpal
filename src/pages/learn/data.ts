export type CatId = 'body' | 'care' | 'decide' | 'bye'
export const CATS: { id: CatId; name: string; color: string; soft: string; title: string; desc: string; sub: string[]; banner: string }[] = [
  { id: 'body', name: '身體變化', color: '#c1e1ba', soft: '#e6f2e2', title: '毛孩怎麼了？', desc: '老化徵兆・行動與關節・感官退化・認知與情緒・常見慢性病', sub: ['老化徵兆', '行動與關節', '感官退化', '認知與情緒', '常見慢性病'], banner: '認識老化與疾病帶來的改變，知道哪些是警訊。' },
  { id: 'care', name: '日常照護', color: '#e1dfba', soft: '#efeed9', title: '平時該如何照顧？', desc: '吃飯與喝水・排泄與清潔・居家環境・輔具與用品・活動與陪伴', sub: ['吃飯與喝水', '排泄與清潔', '居家環境', '輔具與用品', '活動與陪伴'], banner: '把每天的小事做好，毛孩會舒服很多。' },
  { id: 'decide', name: '醫療與決策', color: '#c5d7de', soft: '#e1ebef', title: '與獸醫師有約', desc: '看診與溝通・用藥與保健品・生活品質評估・安寧照護・安樂死的考量', sub: ['看診與溝通', '用藥與保健品', '生活品質評估', '安寧照護', '安樂死的考量'], banner: '學會和獸醫師好好溝通，做出自己安心的決定。' },
  { id: 'bye', name: '告別與心情', color: '#e1cab1', soft: '#f1e6da', title: '如何好好說再見？', desc: '最後的時光・告別與後事・照顧者的壓力・失落與思念', sub: ['最後的時光', '告別與後事', '照顧者的壓力', '失落與思念'], banner: '離別很難，但你不用一個人面對。' },
]
export const catOf = (id: CatId) => CATS.find((c) => c.id === id)!

export interface Knowledge { id: string; cat: CatId; sub: string; title: string; signs: string; learn: string[]; source: string }
export const KNOWLEDGE: Knowledge[] = [
  { id: 'k-aging', cat: 'body', sub: '老化徵兆', title: '狗狗老了，有哪些變化要特別注意？', signs: '眼睛混濁・走路變慢・體重增加・毛髮變差', learn: ['老犬常見的 4 種病：白內障、甲狀腺功能減退、關節炎、失智', '每一種病會出現哪些症狀', '哪些變化不要只當成「老了」，該帶去看獸醫'], source: '品牌專欄｜Royal Canin 台灣' },
  { id: 'k-joint', cat: 'body', sub: '行動與關節', title: '牠不愛爬樓梯、走路卡卡，是關節在痛嗎？', signs: '煩躁不安・不愛上下樓梯・走路卡卡', learn: ['3 種常見關節問題：先天、外傷、退化', '在家防滑、加一座小樓梯的做法', '怎麼溫和地運動，不增加關節負擔'], source: '獸醫師受訪｜健康醫療網（NOWnews）2023.12.12' },
  { id: 'k-dementia', cat: 'body', sub: '認知與情緒', title: '牠好像不認得我了，是失智嗎？', signs: '躲角落發呆・日夜顛倒・隨地上廁所・認不得家人', learn: ['老犬失智最常見的 3 種表現', '在家能做的 3 件事：簡化環境、白天曬太陽、多陪伴', '認不得你，不代表牠不愛你'], source: '新聞編譯｜聯合新聞網 2025.06.23' },
  { id: 'k-eval', cat: 'body', sub: '認知與情緒', title: '懷疑失智時，獸醫怎麼評估？可以怎麼照顧？', signs: '撞牆卡角・無故亂叫・日夜顛倒・個性改變', learn: ['獸醫用量表與檢查確診的流程', '藥物與營養補充有哪些選擇（需與獸醫討論）', '居家防撞、防滑與白天的活動安排'], source: '獸醫師受訪｜香港01（汪喵星球）2022.03.24' },
  { id: 'c-1', cat: 'care', sub: '吃飯與喝水', title: '牠不愛吃飯了，怎麼讓牠願意多吃一點？', signs: '挑食・吃得很慢・體重下降', learn: ['常見的 3 個食慾下降原因', '溫熱、換質地的小技巧', '什麼時候該帶去看獸醫'], source: '獸醫師受訪｜寵物圓桌' },
  { id: 'c-2', cat: 'care', sub: '居家環境', title: '家裡怎麼布置，老狗走起來更安心？', signs: '滑倒・不敢上沙發・夜間找不到路', learn: ['防滑地墊與夜燈的擺法', '把水碗、床位放在好走的位置', '樓梯與門檻的處理'], source: '品牌專欄｜寵物生活' },
  { id: 'c-3', cat: 'care', sub: '輔具與用品', title: '什麼時候該考慮輪椅或護具？', signs: '後腿無力・拖行・站不穩', learn: ['3 種常見輔具與適用狀況', '試用與循序漸進的方法', '輔具不是放棄，而是多一種陪伴'], source: '獸醫師受訪｜寵樂動物醫院' },
  { id: 'd-1', cat: 'decide', sub: '看診與溝通', title: '看診前可以先準備哪些問題？', signs: '診間時間短・資訊太多・怕忘記問', learn: ['5 個一定要問的問題', '怎麼記錄毛孩平常的狀況', '請獸醫師解釋你聽不懂的地方'], source: '獸醫師受訪｜寵物圓桌' },
  { id: 'd-2', cat: 'decide', sub: '生活品質評估', title: '怎麼知道牠現在的生活品質好不好？', signs: '食慾・疼痛・精神・好日子與壞日子', learn: ['5H2M 量表的 7 個面向', '定期記錄看見趨勢', '評估結果怎麼和獸醫討論'], source: '學術文獻編譯｜Villalobos 2004' },
  { id: 'd-3', cat: 'decide', sub: '安寧照護', title: '什麼是安寧照護？跟放棄治療一樣嗎？', signs: '不再積極治療・以舒適為主', learn: ['安寧照護在做什麼', '疼痛與不適的控制', '家人可以怎麼參與'], source: '獸醫師受訪｜健康醫療網' },
  { id: 'b-1', cat: 'bye', sub: '最後的時光', title: '還有多少時間？最後這段日子可以做什麼？', signs: '食慾下降・嗜睡・不想動', learn: ['把握能一起做的小事', '讓牠舒服的環境安排', '寫下想對牠說的話'], source: '心理師專欄｜失落陪伴' },
  { id: 'b-2', cat: 'bye', sub: '告別與後事', title: '寵物離世後，有哪些後事選擇？', signs: '接體・火化・安置', learn: ['常見的後事流程', '集體與個別火化的差別', '提前了解，臨時不慌'], source: '禮儀業者專欄' },
  { id: 'b-3', cat: 'bye', sub: '照顧者的壓力', title: '照顧到很累，是不是我不夠愛牠？', signs: '睡不好・易怒・內疚', learn: ['照顧者疲乏的常見表現', '尋求協助不是軟弱', '給自己喘息的方法'], source: '心理師專欄｜失落陪伴' },
]

export interface Story { id: string; cat: CatId; title: string; meta: string; fee: string; fit: string; author: string; photos: number; mins: number; emoji: string; bg: string }
export const STORIES: Story[] = [
  { id: 's-1', cat: 'care', title: '照顧不來時，我把16歲的啪搭交給老狗長照中心', meta: '狗・16 歲｜難治的病｜長照中心', fee: '飼主未提供', fit: '在家照顧不來，正在考慮長照中心', author: '楊小姐', photos: 9, mins: 3, emoji: '🐕', bg: '#d9d4c8' },
  { id: 's-2', cat: 'bye', title: '阿富在長照中心的最後半年', meta: '狗｜長照中心 6 個月', fee: '飼主未提供', fit: '想知道怎麼陪毛孩走完最後一段路', author: '邱小姐', photos: 6, mins: 2, emoji: '🐶', bg: '#dfe6ee' },
  { id: 's-3', cat: 'care', title: '臥床老狗的一天：一口一口餵、定時翻身', meta: '臥床｜吞嚥退化｜視力退化', fee: '不適用（收容所照護）', fit: '家裡毛孩開始臥床，想學餵食與翻身照護', author: '照護者 文季嬿', photos: 8, mins: 3, emoji: '🦮', bg: '#c9b6a4' },
  { id: 's-4', cat: 'decide', title: '陪牠走過腎臟病的三年：我學到的七件事', meta: '貓｜14 歲｜慢性腎衰竭', fee: '約 NT$ 6,000', fit: '毛孩剛確診慢性病，不知道怎麼開始', author: '林先生', photos: 7, mins: 4, emoji: '🐈', bg: '#d6dde0' },
  { id: 's-5', cat: 'body', title: '牠開始忘記回家的路：我們的失智日常', meta: '狗｜15 歲｜認知障礙', fee: '飼主未提供', fit: '懷疑毛孩失智，想知道別人怎麼做', author: '陳小姐', photos: 5, mins: 3, emoji: '🐩', bg: '#e1dcc9' },
]

export interface Resource { id: string; cat: string; title: string; desc: string; services: string[]; fee: string; fit: string; address: string; phone: string; emoji: string }
export const RES_CATS = ['醫療與安養', '安寧與到府', '長照與復健', '輔具支援', '心理支持']
export const RES_DESC: Record<string, string> = { 醫療與安養: '動物醫院、安養機構', 安寧與到府: '到府安寧、善終諮詢', 長照與復健: '長照園區、復健課程', 輔具支援: '輪椅製作與教學', 心理支持: '照顧者與失落陪伴' }
export const RESOURCES: Resource[] = [
  { id: 'r-1', cat: '醫療與安養', title: '國立臺灣大學附設動物醫院', desc: '大學附設的教學動物醫院，也登錄在臺北市動物醫療機構名冊中。', services: ['動物醫療門診', '可洽詢老病毛孩的安養照護'], fee: '自費（依診療與照護項目）', fit: '需要看診，或需要安排安養照護的老病毛孩', address: '臺北市大安區基隆路三段153號', phone: '02-2739-6828', emoji: '🏥' },
  { id: 'r-2', cat: '醫療與安養', title: '寵樂動物醫院', desc: '大安區動物醫院，獸醫師曾受訪談犬貓關節照護。', services: ['動物醫療門診', '可洽詢老病毛孩的安養照護'], fee: '自費（依診療與照護項目）', fit: '住在大安區附近，需要看診或安養的毛孩', address: '臺北市大安區文昌街89號', phone: '02-2708-7967', emoji: '🏥' },
  { id: 'r-3', cat: '安寧與到府', title: '安家行動寵物醫院', desc: '獸醫師到府，陪毛孩在熟悉的家走最後一段路。', services: ['到府安寧照護', '善終諮詢'], fee: '自費；到府安寧藥物每週約700–1,000 元', fit: '想在家安心度過最後時光的毛孩', address: '到府服務（行動醫院）', phone: '請見官方聯絡管道', emoji: '🚐' },
  { id: 'r-4', cat: '長照與復健', title: '新北市中和動物之家｜動物長照園區', desc: '全國首座動物長照園區，每月開設免費的長照復健課程。', services: ['高齡犬身心變化、關節炎與失智照護', '癱瘓犬日常照護、按摩技巧', '可帶家中老狗一起參加'], fee: '免費', fit: '想學習在家照顧老狗、癱瘓犬技巧的飼主', address: '新北市中和區（中和動物之家）', phone: '新北市動物保護防疫處', emoji: '🏡' },
  { id: 'r-5', cat: '輔具支援', title: '新北市動保處｜動物輪椅協助', desc: '教師主用水管自己做毛孩輪椅，經濟困難也能申請協助。', services: ['水管輪椅製作教學', '清寒家庭可申請免費協助製作'], fee: '清寒家庭可申請免費', fit: '後腳無力或癱瘓、需要輪椅的毛孩', address: '新北市', phone: '新北市動物保護防疫處', emoji: '♿' },
  { id: 'r-6', cat: '心理支持', title: '衛福部 1925 安心專線', desc: '24 小時免付費心理諮詢，照顧者也可以撥打。', services: ['照顧壓力大、睡不好、心情低落時找人聊聊', '毛孩離開後的失落與悲傷'], fee: '免費', fit: '照顧得很累，或毛孩離開後心情難以平復的你', address: '全國', phone: '1925（24 小時）', emoji: '☎️' },
]

export const HELP = {
  knowledge: '毛孩老了、病了，常常不知道該從哪開始了解。\n\n專業知識依照你最想問的四個問題整理：牠怎麼了？在家怎麼照顧？怎麼和獸醫一起決定？怎麼好好說再見？\n\n每篇文章都標示資料來源，可以點「閱讀原文」查證。\n\n內容僅供參考，無法取代獸醫師的診斷。',
  stories: '每一段陪伴都不一樣。\n\n這裡整理了飼主與照護者的真實經驗，讓你/妳在無所適從時能獲得一些方向和指引。',
  resources: '照顧老病毛孩，不必一個人扛。\n\n我們整理了醫療、安寧、長照、輔具與心理支持資源，點「出發看看」即可導航前往，解鎖更多任務。\n\n前往前建議先電話確認服務時間。\n\n心裡難受時，可以撥打 1925 安心專線。',
}
