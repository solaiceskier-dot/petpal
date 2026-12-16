import { useNavigate } from 'react-router-dom'
import { useProfile } from '../../data/game'
import BottomNav from '../../components/BottomNav'
import { BellIcon, HeartFrameIcon, HelpCircleIcon, LockIcon, UsersIcon } from '../../components/IconsV2'
import { Row } from './ui'
import s from './me.module.css'

const STARS: [number, number, number][] = [[44, 30, 9], [180, 28, 6], [306, 46, 13], [354, 98, 10], [252, 122, 7], [344, 174, 10]]

export default function Me() {
  const nav = useNavigate()
  const { owner, pets, petIdx, setPetIdx } = useProfile()
  const idx = Math.min(Math.max(petIdx, 0), Math.max(0, pets.length - 1))
  const pet = pets[idx]
  const first = pets[0]?.name ?? '毛孩'
  return (
    <div className={s.page}>
      <div className={s.hero}>
        {STARS.map(([x, y, z], i) => <i key={i} style={{ left: x, top: y, fontSize: z }}>✦</i>)}
        <h1>我的小天地</h1>
        <div className={s.me}>
          <div className={s.avatar}>{owner.photo && <img src={owner.photo} alt="" />}</div>
          <div className={s.who}>
            <b>{owner.nick}</b>
            <span>{owner.region}・陪伴毛孩 {owner.years} 年 {owner.months} 個月</span>
            <span>共同照護夥伴：{owner.carers[0] ?? '尚未邀請'}</span>
          </div>
        </div>
        <button className={s.edit} onClick={() => nav('/me/owner')}>編輯</button>
      </div>

      <div className={s.inner} style={{ paddingTop: 0 }}>
        <h2 className={s.h2}>我的毛孩</h2>
        <div className={s.chips}>
          {pets.map((p, i) => <button key={p.id} className={`${s.chip} ${i === idx ? s.chipOn : ''}`} onClick={() => setPetIdx(i)}>{p.name}</button>)}
          <button className={`${s.chip} ${s.chipNew}`} onClick={() => nav('/me/pet/new')}>＋ 迎接新成員</button>
        </div>

        {pet && (
          <div className={s.pet}>
            {pet.photo ? <img className={`${s.photo} ${pet.memorial ? s.gray : ''}`} src={pet.photo} alt="" /> : <div className={s.photo} />}
            <div className={s.nameRow}><b>{pet.name}</b><span className={s.tag}>{pet.species}・{pet.breed}・{pet.gender}</span></div>
            <div className={s.stats}>
              <div className={s.stat}><b>{pet.ageY} 歲 {pet.ageM} 個月</b><small>年紀</small></div>
              <div className={s.stat}><b>{pet.weight || '—'} 公斤</b><small>體重</small></div>
              <div className={s.stat}><b>{pet.activity || '—'}</b><small>每日散步</small></div>
            </div>
            <h3 className={s.h3}>身體與照護</h3>
            <div className={s.kv}><label>健康狀況</label><div>{pet.disease || <span className={s.empty}>尚未填寫</span>}</div></div>
            <div className={s.kv}><label>日常用藥</label><div>{pet.meds.length ? pet.meds.map((m) => <div key={m.id}>{m.name} {m.freq}</div>) : <span className={s.empty}>尚未填寫</span>}</div></div>
            <div className={s.kv}><label>飲食備註</label><div>{pet.diet || <span className={s.empty}>尚未填寫</span>}</div></div>
            <div className={s.foot}><span>{pet.updated}更新</span><button className={s.cta} onClick={() => nav(`/me/pet/${pet.id}`)}>記錄{pet.name}的近況</button></div>
          </div>
        )}

        <h2 className={s.h2}>我的設定</h2>
        <div className={s.card}>
          <Row tile={s.t1} icon={<UsersIcon />} title="帳號與照護夥伴" sub={`Apple ID 登入・${pets.length} 隻毛孩・${owner.carers.length} 位照護夥伴`} onClick={() => nav('/me/account')} />
          <Row tile={s.t2} icon={<BellIcon />} title="提醒與通知" sub="用藥、散步休息提醒・22:00–08:00 安靜時段" onClick={() => nav('/me/notify')} />
          <Row tile={s.t3} icon={<span>字</span>} title="閱讀與顯示" sub="字體大小、深色模式・繁體中文" onClick={() => nav('/me/display')} />
          <Row tile={s.t4} icon={<LockIcon />} title="隱私設定" sub="資料分享與權限" onClick={() => nav('/me/privacy')} />
          <Row tile={s.t5} icon={<HeartFrameIcon />} title="回憶保存" sub="匯出相簿、備份與還原・上次備份：昨天" onClick={() => nav('/me/memory')} />
          <Row tile={s.t6} icon={<HelpCircleIcon />} title="需要幫忙嗎" sub="常見問題、意見回饋、使用條款" onClick={() => nav('/me/help')} />
        </div>
        <span hidden>{first}</span>
      </div>
      <BottomNav />
    </div>
  )
}
