import { useState, useEffect, useCallback, useRef } from 'react'
import { supabase } from './supabaseClient'

// ─── Task definitions ────────────────────────────────────────────────────────
const TASKS = [
  {
    id: 'fajr',
    title: 'Fajr Prayer',
    arabic: 'صلاة الفجر',
    time: '5:00 AM',
    icon: '🌙',
    bg: 'linear-gradient(135deg, #0b1e3a 0%, #0d2a50 100%)',
    border: 'rgba(74,158,218,0.3)',
    accent: '#4a9eda',
    glow: 'rgba(74,158,218,0.25)',
    desc: 'Dawn prayer — the first light of the day',
  },
  {
    id: 'azkar_sabah',
    title: 'Azkar Al Sabah',
    arabic: 'أذكار الصباح',
    time: 'Morning',
    icon: '☀️',
    bg: 'linear-gradient(135deg, #2a1800 0%, #3d2400 100%)',
    border: 'rgba(240,165,0,0.3)',
    accent: '#f0a500',
    glow: 'rgba(240,165,0,0.2)',
    desc: 'Morning remembrance — after Fajr until sunrise',
  },
  {
    id: 'azkar_masa',
    title: "Azkar Al Masa'a",
    arabic: 'أذكار المساء',
    time: '8:00 PM',
    icon: '🌅',
    bg: 'linear-gradient(135deg, #1a0a2e 0%, #26103f 100%)',
    border: 'rgba(196,122,222,0.3)',
    accent: '#c47ade',
    glow: 'rgba(196,122,222,0.2)',
    desc: 'Evening remembrance — after Asr until Maghrib',
  },
]

// ─── Helpers ─────────────────────────────────────────────────────────────────
function todayDate() {
  return new Date().toISOString().slice(0, 10) // YYYY-MM-DD
}

// ─── Stars background ─────────────────────────────────────────────────────────
const STARS = Array.from({ length: 70 }, (_, i) => ({
  id: i,
  x: (Math.sin(i * 7.3) * 0.5 + 0.5) * 100,
  y: (Math.sin(i * 3.7) * 0.5 + 0.5) * 100,
  size: (Math.sin(i * 11.1) * 0.5 + 0.5) * 2 + 0.4,
  delay: (Math.sin(i * 5.9) * 0.5 + 0.5) * 5,
  dur: (Math.sin(i * 2.3) * 0.5 + 0.5) * 3 + 2,
}))

function StarField() {
  return (
    <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0, overflow: 'hidden' }}>
      {STARS.map(s => (
        <div key={s.id} style={{
          position: 'absolute',
          left: `${s.x}%`, top: `${s.y}%`,
          width: s.size, height: s.size,
          borderRadius: '50%',
          background: 'white',
          opacity: 0,
          animation: `twinkle ${s.dur}s ${s.delay}s infinite`,
        }} />
      ))}
      {/* Nebula blobs */}
      <div style={{ position:'absolute', top:'10%', left:'5%', width:300, height:300, borderRadius:'50%', background:'radial-gradient(circle, rgba(74,100,200,0.06) 0%, transparent 70%)', filter:'blur(40px)' }} />
      <div style={{ position:'absolute', bottom:'20%', right:'8%', width:250, height:250, borderRadius:'50%', background:'radial-gradient(circle, rgba(180,80,200,0.05) 0%, transparent 70%)', filter:'blur(40px)' }} />
    </div>
  )
}

// ─── Name modal ───────────────────────────────────────────────────────────────
function NameModal({ onSubmit }) {
  const [val, setVal] = useState('')
  return (
    <div style={{
      position:'fixed', inset:0, zIndex:200,
      background:'rgba(5,8,20,0.88)',
      display:'flex', alignItems:'center', justifyContent:'center',
      backdropFilter:'blur(10px)',
    }}>
      <div style={{
        background:'linear-gradient(145deg, #0d1b35, #130d2e)',
        border:'1px solid rgba(255,255,255,0.12)',
        borderRadius:24, padding:'52px 40px',
        maxWidth:400, width:'90%',
        textAlign:'center',
        boxShadow:'0 40px 100px rgba(0,0,0,0.7)',
        animation:'slideUp 0.45s cubic-bezier(.22,.68,0,1.2)',
      }}>
        <div style={{ fontSize:52, marginBottom:16 }}>🕌</div>
        <h2 style={{
          fontFamily:"'Playfair Display', serif",
          color:'#f0c060', fontSize:28, fontWeight:700, marginBottom:10,
        }}>Welcome</h2>
        <p style={{
          color:'rgba(255,255,255,0.45)', fontSize:15,
          fontFamily:"'Crimson Text', serif", lineHeight:1.7, marginBottom:32,
        }}>
          Enter your name to join the group<br />and track your daily worship together
        </p>
        <input
          autoFocus
          value={val}
          onChange={e => setVal(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && val.trim() && onSubmit(val.trim())}
          placeholder="Your name…"
          style={{
            width:'100%', padding:'14px 18px',
            background:'rgba(255,255,255,0.06)',
            border:'1px solid rgba(255,255,255,0.18)',
            borderRadius:12, color:'white', fontSize:17,
            outline:'none', textAlign:'center',
            fontFamily:"'Crimson Text', serif",
            marginBottom:14,
            transition:'border-color 0.2s',
          }}
          onFocus={e => e.target.style.borderColor = 'rgba(240,192,96,0.5)'}
          onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.18)'}
        />
        <button
          onClick={() => val.trim() && onSubmit(val.trim())}
          style={{
            width:'100%', padding:'14px',
            background:'linear-gradient(135deg, #b87d20, #f0c060)',
            border:'none', borderRadius:12,
            color:'#1a0d00', fontSize:16, fontWeight:700,
            cursor:'pointer',
            fontFamily:"'Playfair Display', serif",
            letterSpacing:'0.5px',
            transition:'opacity 0.2s',
          }}
          onMouseEnter={e => e.target.style.opacity = '0.88'}
          onMouseLeave={e => e.target.style.opacity = '1'}
        >
          Begin →
        </button>
      </div>
    </div>
  )
}

// ─── Single task card ─────────────────────────────────────────────────────────
function TaskCard({ task, userName }) {
  const [checkins, setCheckins] = useState([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const channelRef = useRef(null)

  const fetchCheckins = useCallback(async () => {
    const { data } = await supabase
      .from('checkins')
      .select('name, checked_at')
      .eq('task_id', task.id)
      .eq('date', todayDate())
      .order('checked_at', { ascending: true })
    setCheckins(data || [])
    setLoading(false)
  }, [task.id])

  useEffect(() => {
    fetchCheckins()

    // real-time subscription
    channelRef.current = supabase
      .channel(`checkins-${task.id}`)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'checkins',
        filter: `task_id=eq.${task.id}`,
      }, () => fetchCheckins())
      .subscribe()

    return () => {
      supabase.removeChannel(channelRef.current)
    }
  }, [fetchCheckins, task.id])

  const isChecked = checkins.some(c => c.name.toLowerCase() === userName.toLowerCase())

  const handleToggle = async () => {
    if (busy) return
    setBusy(true)
    if (isChecked) {
      await supabase.from('checkins').delete()
        .eq('task_id', task.id)
        .eq('date', todayDate())
        .eq('name', userName)
    } else {
      await supabase.from('checkins').insert({
        task_id: task.id,
        date: todayDate(),
        name: userName,
      })
    }
    await fetchCheckins()
    setBusy(false)
  }

  const fmt = iso => {
    const d = new Date(iso)
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  return (
    <div style={{
      background: task.bg,
      border: `1px solid ${isChecked ? task.accent + '66' : task.border}`,
      borderRadius: 22,
      padding: '28px 28px 24px',
      position: 'relative',
      overflow: 'hidden',
      transition: 'transform 0.25s, box-shadow 0.25s',
      boxShadow: isChecked
        ? `0 8px 40px ${task.glow}, 0 2px 8px rgba(0,0,0,0.4)`
        : '0 4px 24px rgba(0,0,0,0.4)',
      transform: isChecked ? 'translateY(-3px)' : 'none',
    }}>
      {/* corner glow */}
      <div style={{
        position:'absolute', top:-40, right:-40,
        width:140, height:140, borderRadius:'50%',
        background: task.accent,
        opacity: isChecked ? 0.13 : 0.07,
        filter:'blur(35px)',
        transition:'opacity 0.3s',
      }} />

      {/* header row */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:18 }}>
        <div style={{ display:'flex', gap:12, alignItems:'center' }}>
          <span style={{ fontSize:32, lineHeight:1 }}>{task.icon}</span>
          <div>
            <div style={{
              fontFamily:"'Playfair Display', serif",
              color:'white', fontSize:20, fontWeight:700, lineHeight:1.15,
            }}>{task.title}</div>
            <div style={{
              fontFamily:"'Amiri', serif",
              color: task.accent, fontSize:19, marginTop:1,
            }}>{task.arabic}</div>
            <div style={{
              color:'rgba(255,255,255,0.38)', fontSize:12,
              marginTop:3, fontFamily:"'Crimson Text', serif",
            }}>{task.time} · {task.desc}</div>
          </div>
        </div>

        {/* tick button */}
        <button
          onClick={handleToggle}
          disabled={busy}
          aria-label={isChecked ? 'Unmark' : 'Mark done'}
          style={{
            flexShrink:0,
            width:54, height:54,
            borderRadius:15,
            border: isChecked ? 'none' : `2px solid ${task.accent}77`,
            background: isChecked
              ? `linear-gradient(135deg, ${task.accent}dd, ${task.accent}99)`
              : 'rgba(255,255,255,0.04)',
            cursor: busy ? 'wait' : 'pointer',
            display:'flex', alignItems:'center', justifyContent:'center',
            fontSize: isChecked ? 22 : 20,
            color: isChecked ? '#fff' : task.accent,
            transition:'all 0.25s',
            boxShadow: isChecked ? `0 4px 20px ${task.glow}` : 'none',
          }}
        >
          {busy ? '⏳' : isChecked ? '✓' : '○'}
        </button>
      </div>

      {/* divider */}
      <div style={{
        height:1,
        background:`linear-gradient(90deg, ${task.accent}55, transparent)`,
        marginBottom:16,
      }} />

      {/* checkins list */}
      <div>
        <div style={{
          color:'rgba(255,255,255,0.35)', fontSize:11,
          fontFamily:"'Crimson Text', serif",
          letterSpacing:'1.2px', textTransform:'uppercase',
          marginBottom:10,
        }}>
          Completed today · {loading ? '…' : checkins.length}
        </div>

        {loading ? (
          <div style={{ color:'rgba(255,255,255,0.25)', fontSize:13, animation:'pulse 1.2s infinite' }}>Loading…</div>
        ) : checkins.length === 0 ? (
          <div style={{
            color:'rgba(255,255,255,0.22)', fontSize:14,
            fontStyle:'italic', fontFamily:"'Crimson Text', serif",
          }}>Be the first to complete this today ✨</div>
        ) : (
          <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
            {checkins.map((c, i) => (
              <div key={i} style={{
                display:'flex', alignItems:'center', gap:6,
                background:`${task.accent}1a`,
                border:`1px solid ${task.accent}44`,
                borderRadius:20, padding:'5px 12px',
              }}>
                <span style={{ fontSize:10, color: task.accent }}>✓</span>
                <span style={{
                  color:'rgba(255,255,255,0.82)', fontSize:13,
                  fontFamily:"'Crimson Text', serif",
                  fontWeight: c.name.toLowerCase() === userName.toLowerCase() ? 600 : 400,
                }}>{c.name}</span>
                <span style={{ color:'rgba(255,255,255,0.28)', fontSize:11 }}>{fmt(c.checked_at)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Root App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [userName, setUserName] = useState('')
  const [showModal, setShowModal] = useState(true)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    try {
      const saved = localStorage.getItem('dhikr_username')
      if (saved) { setUserName(saved); setShowModal(false) }
    } catch {}
  }, [])

  const handleName = name => {
    try { localStorage.setItem('dhikr_username', name) } catch {}
    setUserName(name)
    setShowModal(false)
  }

  const today = mounted
    ? new Date().toLocaleDateString('en-US', { weekday:'long', year:'numeric', month:'long', day:'numeric' })
    : ''

  return (
    <div style={{
      minHeight:'100vh',
      background:'linear-gradient(160deg, #050814 0%, #0b1020 45%, #080514 100%)',
      position:'relative',
    }}>
      <StarField />
      {showModal && <NameModal onSubmit={handleName} />}

      <div style={{
        position:'relative', zIndex:1,
        maxWidth:560, margin:'0 auto',
        padding:'44px 18px 72px',
      }}>
        {/* ── Header ── */}
        <div style={{ textAlign:'center', marginBottom:48, animation:'fadeIn 0.7s ease both' }}>
          <div style={{ fontSize:56, marginBottom:14 }}>🕌</div>
          <h1 style={{
            fontFamily:"'Playfair Display', serif",
            fontSize:32, fontWeight:700,
            background:'linear-gradient(135deg, #c8922a, #f0c060, #ffe4a0)',
            WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent',
            backgroundClip:'text',
            marginBottom:6, lineHeight:1.2,
          }}>
            Daily Worship Tracker
          </h1>
          <div style={{
            fontFamily:"'Amiri', serif", fontSize:22,
            color:'rgba(255,255,255,0.38)', marginBottom:10,
          }}>متابعة العبادات اليومية</div>
          <div style={{ color:'rgba(255,255,255,0.28)', fontSize:13, letterSpacing:'0.4px' }}>
            {today}
          </div>

          {userName && (
            <div style={{
              marginTop:18,
              display:'inline-flex', alignItems:'center', gap:8,
              background:'rgba(255,255,255,0.05)',
              border:'1px solid rgba(255,255,255,0.1)',
              borderRadius:20, padding:'7px 18px',
            }}>
              <span style={{ fontSize:13, color:'rgba(255,255,255,0.42)' }}>Tracking as</span>
              <span style={{ fontSize:14, color:'#f0c060', fontWeight:600 }}>{userName}</span>
              <button onClick={() => setShowModal(true)} style={{
                background:'none', border:'none',
                color:'rgba(255,255,255,0.28)', cursor:'pointer',
                fontSize:12, padding:0, marginLeft:2,
                fontFamily:"'Crimson Text', serif",
              }}>change</button>
            </div>
          )}
        </div>

        {/* ── Cards ── */}
        <div style={{ display:'flex', flexDirection:'column', gap:20 }}>
          {TASKS.map((task, i) => (
            <div key={task.id} style={{ animation:`fadeIn 0.55s ease ${i * 0.13}s both` }}>
              <TaskCard task={task} userName={userName || 'Anonymous'} />
            </div>
          ))}
        </div>

        {/* ── Footer ── */}
        <div style={{
          textAlign:'center', marginTop:52,
          color:'rgba(255,255,255,0.18)', fontSize:13, lineHeight:2,
        }}>
          <div>Resets every day at midnight · Shared in real-time</div>
          <div style={{ fontFamily:"'Amiri', serif", fontSize:18, marginTop:4, color:'rgba(255,255,255,0.12)' }}>
            بسم الله الرحمن الرحيم
          </div>
        </div>
      </div>
    </div>
  )
}
