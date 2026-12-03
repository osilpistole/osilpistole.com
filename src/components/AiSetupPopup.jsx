import { useEffect, useRef, useState } from 'react'

// Homepage popup for the Done-For-You AI Setup offer (/ai-setup).
// Opens a few seconds after the homepage loads, until Christmas.
// Until then it takes the place of whatever popup is passed as
// `fallback` (the Presence popup), which shows again once the offer ends.
// After a visitor closes it, it stays away for a few days.

const OFFER_ENDS = new Date('2026-12-25T00:00:00-08:00')
const SNOOZE_KEY = 'ai-setup-popup-dismissed-at'
const SNOOZE_DAYS = 3
const DELAY_MS = 4000

function offerActive() {
  return new Date() < OFFER_ENDS
}

function recentlyDismissed() {
  try {
    const at = Number(localStorage.getItem(SNOOZE_KEY) || 0)
    return at > 0 && Date.now() - at < SNOOZE_DAYS * 24 * 60 * 60 * 1000
  } catch {
    return false
  }
}

function rememberDismissal() {
  try {
    localStorage.setItem(SNOOZE_KEY, String(Date.now()))
  } catch {
    /* storage unavailable: the popup may show again next visit */
  }
}

const EXAMPLES = [
  'Replying to emails and inquiries',
  'Writing quotes, proposals and invoices',
  'A week of social posts, ready for your approval',
]

export default function AiSetupPopup({ fallback = null }) {
  const active = offerActive()
  const [open, setOpen] = useState(false)
  const [shown, setShown] = useState(false)
  const dialogRef = useRef(null)
  const closeRef = useRef(null)

  useEffect(() => {
    if (!active || recentlyDismissed()) return
    const t = setTimeout(() => setOpen(true), DELAY_MS)
    return () => clearTimeout(t)
  }, [active])

  function dismiss() {
    rememberDismissal()
    setShown(false)
    setTimeout(() => setOpen(false), 200)
  }

  // While open: animate in, lock page scroll, move focus inside,
  // close on Escape and keep Tab inside the dialog.
  useEffect(() => {
    if (!open) return
    const prevOverflow = document.body.style.overflow
    const prevFocus = document.activeElement
    document.body.style.overflow = 'hidden'
    const raf = requestAnimationFrame(() => setShown(true))
    const focusTimer = setTimeout(() => closeRef.current?.focus(), 50)

    function onKey(e) {
      if (e.key === 'Escape') {
        dismiss()
        return
      }
      if (e.key !== 'Tab' || !dialogRef.current) return
      const items = dialogRef.current.querySelectorAll('a[href], button:not([disabled])')
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    window.addEventListener('keydown', onKey)

    return () => {
      document.body.style.overflow = prevOverflow
      cancelAnimationFrame(raf)
      clearTimeout(focusTimer)
      window.removeEventListener('keydown', onKey)
      if (prevFocus && typeof prevFocus.focus === 'function') prevFocus.focus()
    }
  }, [open])

  if (!active) return fallback
  if (!open) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div
        className={`absolute inset-0 bg-ink/55 transition-opacity duration-300 motion-reduce:transition-none ${
          shown ? 'opacity-100' : 'opacity-0'
        }`}
        onClick={dismiss}
        aria-hidden="true"
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="ai-setup-popup-title"
        className={`relative w-full max-w-md max-h-[90vh] overflow-y-auto bg-white rounded-3xl shadow-2xl transition-all duration-300 ease-out motion-reduce:transition-none ${
          shown ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-4 scale-95'
        }`}
      >
        {/* Sunrise header */}
        <div className="relative bg-sunrise px-7 pt-7 pb-6 overflow-hidden">
          <div
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage: 'radial-gradient(circle, #2C2C2A 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
            aria-hidden="true"
          />

          <button
            ref={closeRef}
            type="button"
            onClick={dismiss}
            aria-label="Close"
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-ink/10 hover:bg-ink/20 flex items-center justify-center transition-colors"
          >
            <svg className="w-4 h-4 text-ink" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          <span className="relative inline-flex items-center gap-1.5 bg-ink text-white text-[10px] font-bold uppercase tracking-[0.2em] px-3 py-1.5 rounded-full mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-sunrise animate-pulse motion-reduce:animate-none" />
            Four spots before Christmas
          </span>

          <h2
            id="ai-setup-popup-title"
            className="relative font-heading text-2xl md:text-[28px] font-bold text-ink tracking-tight leading-[1.15] pr-8"
          >
            What would you hand off before the New Year?
          </h2>
        </div>

        {/* Body */}
        <div className="px-7 pt-6 pb-7">
          <p className="text-ink/75 text-[15px] leading-relaxed">
            I&rsquo;ll set up your AI to take your most time-consuming tasks off your shoulders. Built, tested and installed with you.
          </p>

          <ul className="mt-4 space-y-2">
            {EXAMPLES.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-ink text-sm">
                <svg className="w-4 h-4 mt-0.5 shrink-0 text-growth" fill="none" stroke="currentColor" strokeWidth={3} viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                {item}
              </li>
            ))}
          </ul>

          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
            {/* Plain link: /ai-setup is a static page outside the React router */}
            <a
              href="/ai-setup"
              onClick={rememberDismissal}
              className="inline-flex items-center gap-2 bg-ink text-white font-semibold px-6 py-3 rounded-full text-sm hover:bg-ink/85 transition-colors"
            >
              See how it works
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
              </svg>
            </a>
            <button
              type="button"
              onClick={dismiss}
              className="text-ink/55 hover:text-ink text-sm font-medium transition-colors"
            >
              Not now
            </button>
          </div>

          <p className="mt-5 text-ink/55 text-xs leading-relaxed">
            From $500. Your AI lives in your own Claude or ChatGPT account.
          </p>
        </div>
      </div>
    </div>
  )
}
