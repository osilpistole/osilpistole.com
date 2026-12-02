// src/pages/NicheFinderPage.jsx
//
// The Kingdom Niche Finder: free guide sign-up page at /niche-finder.
// Both forms post to /api/niche-finder-submit, which emails the guide
// (public/downloads/kingdom-niche-finder.pdf) and adds the lead to Kit.
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

const GUIDE_URL = '/downloads/kingdom-niche-finder.pdf'
const DISPLAY = { fontFamily: "'Cormorant Garamond', Georgia, serif" }
const DAWN = {
  background:
    'radial-gradient(120% 75% at 50% 112%, rgba(245,200,66,0.55) 0%, rgba(245,200,66,0.14) 38%, rgba(44,44,42,0) 62%), linear-gradient(180deg, #1c1c1a 0%, #2c2c2a 58%, #3b3424 100%)',
}

const STEPS = [
  { label: 'First', title: 'Hear it', text: 'Three listening questions to bring before God, before any research.' },
  { label: 'Step 1', title: 'Start with demand', text: 'The 10-minute YouTube check that shows whether people are already asking.' },
  { label: 'Step 2', title: 'Match it to you', text: 'Three filters and the Time Machine exercise.' },
  { label: 'Step 3', title: 'Niche down', text: 'One person, one problem, one sentence.' },
  { label: 'Step 4', title: 'List their 2 a.m. questions', text: 'Turn real questions into your first 12 video ideas.' },
  { label: 'Step 5', title: 'Test it fast', text: 'A 90-day plan and the four numbers to watch.' },
]

const FOR = [
  'You are a founder, ministry leader, coach or creative with an idea you believe came from God.',
  'You want both: a clear word and proof that people need it.',
  'You are ready to test it in public within 90 days.',
]

const NOT_FOR = [
  'You are looking for a trend to chase.',
  'You want someone else to hear God for you.',
]

function useReveal(threshold = 0.1) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setVisible(true); obs.disconnect() }
    }, { threshold })
    obs.observe(el)
    return () => obs.disconnect()
  }, [threshold])
  return [ref, visible]
}

function Reveal({ children, delay = 0, className = '' }) {
  const [ref, visible] = useReveal()
  return (
    <div ref={ref} className={className} style={{
      opacity: visible ? 1 : 0,
      transform: visible ? 'translateY(0)' : 'translateY(22px)',
      transition: `opacity 0.9s cubic-bezier(0.22,1,0.36,1) ${delay}s, transform 0.9s cubic-bezier(0.22,1,0.36,1) ${delay}s`,
    }}>
      {children}
    </div>
  )
}

function SignupForm({ idPrefix }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState('idle') // idle | sending | done | error

  async function handleSubmit(e) {
    e.preventDefault()
    setStatus('sending')
    try {
      const r = await fetch('/api/niche-finder-submit', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), email: email.trim() }),
      })
      setStatus(r.ok ? 'done' : 'error')
    } catch {
      setStatus('error')
    }
  }

  if (status === 'done') {
    return (
      <div className="mt-10 mx-auto max-w-xl" role="status">
        <p className="font-heading font-semibold text-sunrise text-lg">Check your inbox. Your guide is on its way.</p>
        <a href={GUIDE_URL} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block font-heading text-sm font-bold text-white/80 underline underline-offset-4 hover:text-white">
          Or download it now →
        </a>
      </div>
    )
  }

  const input = 'w-full rounded-full bg-white/10 border border-white/25 px-5 py-3.5 text-white placeholder-white/55 focus:outline-none focus:ring-2 focus:ring-sunrise'
  return (
    <form onSubmit={handleSubmit} className="mt-10 mx-auto max-w-xl">
      <div className="flex flex-col sm:flex-row gap-3">
        <label className="sr-only" htmlFor={`${idPrefix}-name`}>First name</label>
        <input id={`${idPrefix}-name`} type="text" autoComplete="given-name" placeholder="First name" value={name} onChange={(e) => setName(e.target.value)} className={`${input} sm:w-40`} />
        <label className="sr-only" htmlFor={`${idPrefix}-email`}>Email</label>
        <input id={`${idPrefix}-email`} type="email" required autoComplete="email" placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} className={`${input} sm:flex-1`} />
        <button type="submit" disabled={status === 'sending'} className="inline-flex items-center justify-center bg-sunrise text-ink font-heading font-bold text-base px-8 py-3.5 rounded-full shadow-[0_8px_28px_rgba(245,200,66,0.35)] hover:bg-[#f0be2e] hover:-translate-y-0.5 transition-all duration-300 whitespace-nowrap disabled:opacity-70">
          {status === 'sending' ? 'Sending…' : 'Send Me the Guide →'}
        </button>
      </div>
      {status === 'error' && (
        <p className="mt-3 text-sm text-white/80" role="alert">Something went wrong. Please try again.</p>
      )}
    </form>
  )
}

export default function NicheFinderPage() {
  useEffect(() => {
    document.title = 'The Kingdom Niche Finder · Free Guide · Osil Pistole'
  }, [])

  return (
    <div className="bg-parchment text-ink font-body overflow-x-hidden">

      {/* ── HERO ─────────────────────────────────────────────────── */}
      <section className="relative min-h-[88svh] flex items-center justify-center overflow-hidden" style={DAWN}>
        <div className="relative z-10 max-w-3xl mx-auto text-center px-6 py-32">
          <p className="font-heading text-[10px] font-bold uppercase tracking-[0.26em] sm:tracking-[0.38em] text-white/75 mb-7">
            Kingdom Niche Finder · Free Guide
          </p>
          <h1
            className="text-white leading-[0.95] tracking-tight text-[clamp(48px,9vw,96px)] font-light italic"
            style={{ ...DISPLAY, textShadow: '0 2px 28px rgba(0,0,0,0.4)' }}
          >
            You heard it.<br /><span className="text-sunrise">Now test it.</span>
          </h1>
          <p className="mt-8 text-white/85 text-base md:text-lg leading-[1.7] max-w-xl mx-auto">
            A free guide for Christian founders and ministry leaders with an idea from God and no clear way to say who it is for. Five steps and one prompt to find your niche, check it against real demand and name it in one sentence.
          </p>
          <SignupForm idPrefix="hero" />
          <p className="mt-7 font-heading text-[10px] tracking-[0.32em] uppercase text-white/55">
            5 steps · 1 prompt · Sent to your inbox
          </p>
        </div>
      </section>

      {/* ── THE TURN ─────────────────────────────────────────────── */}
      <section className="px-6 py-24 md:py-28">
        <Reveal className="max-w-2xl mx-auto">
          <p className="font-heading text-[10px] font-bold uppercase tracking-[0.38em] text-ink/55 mb-6 flex items-center gap-2">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-growth" />If this is you
          </p>
          <h2 className="font-heading font-bold text-3xl md:text-4xl leading-tight tracking-tight">You are not short on vision.</h2>
          <div className="mt-8 space-y-5 text-lg leading-relaxed text-ink/80">
            <p>You have carried the idea for months, maybe years. You have prayed over it. People keep telling you to do something with it.</p>
            <p>But when someone asks who it is for, the answer comes out vague. So you wait. Or you post and hear nothing back.</p>
            <p>Hearing God and testing the market are not opposites. This guide puts them in order: hear it first, then test it, then build it.</p>
          </div>
        </Reveal>
      </section>

      {/* ── WHAT IS INSIDE ───────────────────────────────────────── */}
      <section className="px-6 pb-24 md:pb-28">
        <div className="max-w-4xl mx-auto">
          <Reveal>
            <h2 className="font-heading font-bold text-3xl md:text-4xl leading-tight tracking-tight text-center">
              Five steps. One prompt.<br className="hidden sm:block" /> One clear sentence.
            </h2>
          </Reveal>
          <ol className="mt-12 grid gap-4 sm:grid-cols-2">
            {STEPS.map((s, i) => (
              <li key={s.title}>
                <Reveal delay={Math.min(i * 0.06, 0.3)} className="h-full rounded-2xl bg-white border border-ink/10 p-6">
                  <p className="font-heading text-[11px] font-bold uppercase tracking-[0.25em] text-ink/50">{s.label}</p>
                  <h3 className="mt-2 font-heading font-semibold text-lg">{s.title}</h3>
                  <p className="mt-2 text-ink/75 leading-relaxed">{s.text}</p>
                </Reveal>
              </li>
            ))}
          </ol>
          <Reveal className="mt-4 rounded-2xl bg-ink text-white p-6 md:p-8 flex flex-col sm:flex-row sm:items-center gap-4">
            <span className="inline-flex shrink-0 items-center justify-center w-10 h-10 rounded-full bg-sunrise text-ink font-heading font-bold">+</span>
            <div>
              <h3 className="font-heading font-semibold text-lg">The Kingdom Niche Finder prompt</h3>
              <p className="mt-1 text-white/75 leading-relaxed">Paste it into Claude or ChatGPT and it walks you through every step, checking your idea against real YouTube data.</p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── WHO IT IS FOR ────────────────────────────────────────── */}
      <section className="px-6 pb-24 md:pb-28">
        <div className="max-w-4xl mx-auto grid gap-6 sm:grid-cols-2">
          <Reveal className="rounded-2xl border border-growth/40 bg-growth/10 p-7">
            <h3 className="font-heading font-bold text-lg">This is for you if</h3>
            <ul className="mt-4 space-y-3 text-ink/80 leading-relaxed">
              {FOR.map((t) => (
                <li key={t} className="flex gap-3"><span className="mt-2.5 w-1.5 h-1.5 rounded-full bg-growth shrink-0" /><span>{t}</span></li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.08} className="rounded-2xl border border-ink/10 bg-white p-7">
            <h3 className="font-heading font-bold text-lg">This is not for you if</h3>
            <ul className="mt-4 space-y-3 text-ink/70 leading-relaxed">
              {NOT_FOR.map((t) => (
                <li key={t} className="flex gap-3"><span className="mt-2.5 w-1.5 h-1.5 rounded-full bg-ink/30 shrink-0" /><span>{t}</span></li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* ── FINAL CALL ───────────────────────────────────────────── */}
      <section className="px-6 py-24 md:py-28 text-center" style={DAWN}>
        <div className="max-w-2xl mx-auto">
          <h2 className="text-white text-5xl md:text-6xl leading-none font-light italic" style={DISPLAY}>
            Name what God<br /><span className="text-sunrise">put in you.</span>
          </h2>
          <p className="mt-6 text-white/80 text-lg leading-relaxed">The guide is free. It goes straight to your inbox.</p>
          <SignupForm idPrefix="footer" />
          <p className="mt-5 text-xs text-white/50">
            You will get the guide, then occasional emails from me. Unsubscribe anytime. <Link to="/privacy" className="underline underline-offset-2 hover:text-white/80">Privacy</Link>
          </p>
        </div>
      </section>

      {/* ── AUTHOR ───────────────────────────────────────────────── */}
      <section className="px-6 py-16">
        <div className="max-w-2xl mx-auto text-center">
          <p className="font-heading font-bold text-lg">Osil Pistole</p>
          <p className="mt-2 text-ink/70 leading-relaxed">Speaker, consultant and mentor. 30 years of business experience. Prophetic leader and voice.</p>
          <Link to="/about" className="mt-4 inline-block font-heading text-sm font-bold text-ink hover:text-[#8a6500] transition-colors">About Osil →</Link>
        </div>
      </section>
    </div>
  )
}
