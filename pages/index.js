import { useState, useEffect, useCallback } from 'react'
import Head from 'next/head'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  'https://ibylsrdtzvcattgzyhvq.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlieWxzcmR0enZjYXR0Z3p5aHZxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg5MzA3NDMsImV4cCI6MjA5NDUwNjc0M30.VFZWJ2Ycve8iUai4hgA_pCw3Y2ZibsbF44qJbBVghB8'
)

const TASKS = [
  { id: 'fajr', title: 'Fajr Prayer', arabic: 'صلاة الفجر', time: '5:00 AM', icon: '🌙', bg: '#0b1e3a', accent: '#4a9eda', desc: 'Dawn prayer — the first light of the day' },
  { id: 'azkar_sabah', title: 'Azkar Al Sabah', arabic: 'أذكار الصباح', time: 'Morning', icon: '☀️', bg: '#2a1800', accent: '#f0a500', desc: 'Morning remembrance — after Fajr until sunrise' },
  { id: 'azkar_masa', title: "Azkar Al Masa'a", arabic: 'أذكار المساء', time: '8:00 PM', icon: '🌅', bg: '#1a0a2e', accent: '#c47ade', desc: 'Evening remembrance — after Asr until Maghrib' },
]

function todayDate() { return new Date().toISOString().slice(0, 10) }

function TaskCard({ task, userName }) {
  const [checkins, setCheckins] = useState([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)

  const fetchCheckins = useCallback(async () => {
    const { data, error } = await supabase.from('checkins').select('name, checked_at').eq('task_id', task.id).eq('date', todayDate()).order('checked_at', { ascending: true })
    if (error) console.error('fetch error:', error)
    setCheckins(data || [])
    setLoading(false)
  }, [task.id])

  useEffect(() => {
    fetchCheckins()
    const interval = setInterval(fetchCheckins, 5000)
    return () => clearInterval(interval)
  }, [fetchCheckins])

  const isChecked = checkins.some(c => c.name.toLowerCase() === userName.toLowerCase())

  const handleToggle = async () => {
    if (busy) return
    setBusy(true)
    if (isChecked) {
      const { error } = await supabase.from('checkins').delete().eq('task_id', task.id).eq('date', todayDate()).eq('name', userName)
      if (error) console.error('delete error:', error)
    } else {
      const { error } = await supabase.from('checkins').insert({ task_id: task.id, date: todayDate(), name: userName })
      if (error) console.error('insert error:', error)
    }
    await fetchCheckins()
    setBusy(false)
  }

  return (
    <div style={{ background: task.bg, border: `1px solid ${task.accent}55`, borderRadius: 20, padding: 28, marginBottom: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 28 }}>{task.icon}</span>
          <div>
            <div style={{ color: 'white', fontSize: 20, fontWeight: 700 }}>{task.title}</div>
            <div style={{ color: task.accent, fontSize: 18 }}>{task.arabic}</div>
            <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 12, marginTop: 2 }}>{task.time} · {task.desc}</div>
          </div>
        </div>
        <button onClick={handleToggle} disabled={busy} style={{ width: 56, height: 56, borderRadius: 14, border: isChecked ? 'none' : `2px solid ${task.accent}`, background: isChecked ? task.accent : 'transparent', color: isChecked ? 'white' : task.accent, fontSize: 22, cursor: busy ? 'wait' : 'pointer', flexShrink: 0 }}>
          {busy ? '…' : isChecked ? '✓' : '○'}
        </button>
      </div>
      <div style={{ borderTop: `1px solid ${task.accent}33`, paddingTop: 14 }}>
        <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: 11, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 10 }}>Completed today · {loading ? '…' : checkins.length}</div>
        {loading ? <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: 13 }}>Loading…</div>
          : checkins.length === 0 ? <div style={{ color: 'rgba(255,255,255,0.25)', fontSize: 13, fontStyle: 'italic' }}>Be the first to complete this today ✨</div>
          : <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{checkins.map((c, i) => <div key={i} style={{ background: `${task.accent}22`, border: `1px solid ${task.accent}55`, borderRadius: 20, padding: '4px 12px', color: 'rgba(255,255,255,0.8)', fontSize: 13, fontWeight: c.name.toLowerCase() === userName.toLowerCase() ? 700 : 400 }}>✓ {c.name}</div>)}</div>}
      </div>
    </div>
  )
}

export default function Home() {
  const [userName, setUserName] = useState('')
  const [nameInput, setNameInput] = useState('')
  const [showModal, setShowModal] = useState(true)

  useEffect(() => {
    try { const saved = localStorage.getItem('dhikr_name'); if (saved) { setUserName(saved); setShowModal(false) } } catch {}
  }, [])

  const handleSubmit = () => {
    if (!nameInput.trim()) return
    try { localStorage.setItem('dhikr_name', nameInput.trim()) } catch {}
    setUserName(nameInput.trim())
    setShowModal(false)
  }

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })

  return (
    <>
      <Head>
        <title>Daily Worship Tracker</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <style>{`* { box-sizing: border-box; margin: 0; padding: 0; } body { background: #050814; color: white; font-family: Georgia, serif; }`}</style>
      </Head>

      {showModal && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(5,8,20,0.9)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: '#0d1b35', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 24, padding: '48px 36px', maxWidth: 380, width: '90%', textAlign: 'center' }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🕌</div>
            <h2 style={{ color: '#f0c060', fontSize: 26, marginBottom: 12 }}>Welcome</h2>
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 15, marginBottom: 28, lineHeight: 1.6 }}>Enter your name to track your daily worship with your group</p>
            <input autoFocus value={nameInput} onChange={e => setNameInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSubmit()} placeholder="Your name…" style={{ width: '100%', padding: '13px 16px', marginBottom: 14, background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 12, color: 'white', fontSize: 16, outline: 'none', textAlign: 'center' }} />
            <button onClick={handleSubmit} style={{ width: '100%', padding: '13px', background: 'linear-gradient(135deg, #b87d20, #f0c060)', border: 'none', borderRadius: 12, color: '#1a0d00', fontSize: 16, fontWeight: 700, cursor: 'pointer' }}>Begin →</button>
          </div>
        </div>
      )}

      <div style={{ maxWidth: 560, margin: '0 auto', padding: '44px 18px 72px' }}>
        <div style={{ textAlign: 'center', marginBottom: 44 }}>
          <div style={{ fontSize: 52, marginBottom: 12 }}>🕌</div>
          <h1 style={{ color: '#f0c060', fontSize: 30, fontWeight: 700, marginBottom: 6 }}>Daily Worship Tracker</h1>
          <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 20, marginBottom: 8 }}>متابعة العبادات اليومية</div>
          <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: 13 }}>{today}</div>
          {userName && (
            <div style={{ marginTop: 16, display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 20, padding: '6px 16px' }}>
              <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)' }}>Tracking as</span>
              <span style={{ fontSize: 14, color: '#f0c060', fontWeight: 600 }}>{userName}</span>
              <button onClick={() => setShowModal(true)} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.3)', cursor: 'pointer', fontSize: 12 }}>change</button>
            </div>
          )}
        </div>
        {TASKS.map(task => <TaskCard key={task.id} task={task} userName={userName || 'Anonymous'} />)}
        <div style={{ textAlign: 'center', marginTop: 40, color: 'rgba(255,255,255,0.2)', fontSize: 13 }}>Resets every day at midnight · Shared with everyone</div>
      </div>
    </>
  )
}
