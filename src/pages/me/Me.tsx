import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useProfile } from '../../data/game'
import { PencilIcon } from '../../components/Icons'
import BottomNav from '../../components/BottomNav'
import s from './me.module.css'

const MENU: [string, string][] = [['帳號', '/me/account'], ['通知與提醒', '/me/notify'], ['顯示', '/me/display'], ['隱私設定', '/me/privacy'], ['支援', '/me/support'], ['資料中心', '/me/data']]

export default function Me() {
  const nav = useNavigate()
  const { owner, pets, petIdx, setPetIdx } = useProfile()
  const pet = pets[Math.min(petIdx, pets.length - 1)]
  return (
    <div className="scroll" style={{ background: '#f4f4f4' }}>
      <div className={s.page}>
        <div className={s.top}>
          <div className={s.photo}>{owner.photo && <img src={owner.photo} alt="" />}</div>
          <div className={s.who}>
            <h2>{owner.nick}</h2>
            <p>{owner.region}<br />飼養經驗{owner.years}年{owner.months}個月<br />共同照護人:{owner.carers[0]?.replace(/^豆咪/, '') ?? '—'}</p>
          </div>
          <button className={s.edit} onClick={() => nav('/me/owner')} aria-label="編輯飼主資料"><PencilIcon width={22} height={22} /></button>
        </div>

        <div className={s.tabs}>
          {pets.map((p, i) => (
            <button key={p.id} className={`${s.tab} ${i === petIdx ? s.tabOn : ''}`} onClick={() => setPetIdx(i)}>{p.memorial ? '🕊 ' : p.species === '貓' ? '喵孩' : '毛孩'}{p.name}</button>
          ))}
          <button className={s.tabAdd} onClick={() => nav('/me/pet/new')}>+ 新增</button>
        </div>
        {pet && (
          <div className={`${s.panel} ${pet.memorial ? s.mem : ''}`}>
            <div className={s.grid}>
              <div className={s.fields}>
                <div className={s.f}><label>物種</label><span>{pet.species}・{pet.breed}{pet.gender === '男生' ? ' (公)' : pet.gender === '女生' ? ' (母)' : ''}</span></div>
                <div className={s.f}><label>年齡</label><span>{pet.ageY}歲{pet.ageM}個月</span></div>
                <div className={s.f}><label>體重</label><span>{pet.weight} 公斤</span></div>
              </div>
              {pet.photo ? <img className={`${s.pet} ${pet.memorial ? s.gray : ''}`} src={pet.photo} alt="" /> : <div className={s.pet} />}
            </div>
            <div className={s.wide}>
              <div className={s.f}><label style={{ width: 60 }}>疾病或診斷</label><span>{pet.disease || '—'}</span></div>
              <div className={s.f}><label style={{ width: 60 }}>用藥</label><span>{pet.meds.length ? pet.meds.map((m) => `${m.name} ${m.freq.split('・')[0]}`).join('、') : '—'}</span></div>
              <div className={s.f}><label style={{ width: 60 }}>活動時間</label><span>{pet.activity || '—'}</span></div>
            </div>
            <div className={s.foot}>
              <span>{pet.memorial ? '永遠的家人 🕊' : `上次更新: ${pet.updated}`}</span>
              <button onClick={() => nav(`/me/pet/${pet.id}`)}><PencilIcon width={18} height={18} />編輯資料</button>
            </div>
          </div>
        )}

        <div className={s.menu}>
          {MENU.map(([t, to]) => <button key={t} onClick={() => nav(to)}>{t}</button>)}
        </div>
      </div>
      <BottomNav />
    </div>
  )
}
