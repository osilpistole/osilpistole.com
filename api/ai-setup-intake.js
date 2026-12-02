// Vercel serverless function.
// Receives the Done-For-You AI Setup intake form (every buyer is sent to
// /ai-setup/start after ThriveCart checkout), emails the answers to Osil
// via Resend, and sends the client a short confirmation with next steps.

export const maxDuration = 15

const RESEND_API_URL = 'https://api.resend.com/emails'
const FROM = 'Osil Pistole <osil@osilpistole.com>'
const OSIL_INBOX = 'osil@osilpistole.com'
const KICKOFF_URL = 'https://calendly.com/osilpistolecoaching/sessions'

// Longest answer accepted per field, so one paste can't flood the inbox.
const MAX_LEN = 4000
const MAX_LEN_SAMPLES = 15000

const FIELDS = [
  'contact_name',
  'business_name',
  'email',
  'phone',
  'website',
  'package',
  'business_about',
  'tasks',
  'hours_per_week',
  'apps',
  'ai_plan',
  'writing_samples',
  'never_do',
  'timing',
  'anything_else',
]

const PACKAGES = {
  one: 'One task, $500',
  three: 'Up to three tasks, $1,000',
}

const TIMING = {
  christmas: 'Before Christmas',
  january: 'First two weeks of January',
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed' })
    return
  }

  const resendKey = process.env.RESEND_API_KEY
  if (!resendKey) {
    res.status(500).json({ ok: false, error: 'RESEND_API_KEY is not configured on Vercel.' })
    return
  }

  let raw
  try {
    raw = typeof req.body === 'string' ? JSON.parse(req.body) : req.body
  } catch {
    res.status(400).json({ ok: false, error: 'Invalid JSON.' })
    return
  }
  if (!raw || typeof raw !== 'object') {
    res.status(400).json({ ok: false, error: 'Invalid form.' })
    return
  }

  // Honeypot: people never see this field, so anything in it is a bot.
  if (raw.hp_field) {
    res.status(200).json({ ok: true })
    return
  }

  const form = clean(raw)

  if (!form.contact_name || !form.business_name || !form.email || !form.tasks) {
    res.status(400).json({
      ok: false,
      error: 'Please fill in your name, business, email and the tasks you want to hand off.',
    })
    return
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
    res.status(400).json({ ok: false, error: 'Please check your email address.' })
    return
  }

  const packageLabel = PACKAGES[form.package] || 'Package not chosen'
  const submittedAt = new Date().toLocaleString('en-US', {
    timeZone: 'America/Los_Angeles',
    dateStyle: 'medium',
    timeStyle: 'short',
  })

  // ---- Email 1: the answers, to Osil ------------------------------
  try {
    const r1 = await fetch(RESEND_API_URL, {
      method: 'POST',
      headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: FROM,
        to: [OSIL_INBOX],
        reply_to: form.email,
        subject: `AI Setup intake: ${form.business_name} (${packageLabel})`,
        html: buildOsilEmailHtml(form, packageLabel, submittedAt),
      }),
    })
    if (!r1.ok) {
      const errBody = await r1.text().catch(() => '')
      console.error('Resend (internal) error:', r1.status, errBody)
      res.status(500).json({ ok: false, error: 'Your answers did not send.' })
      return
    }
  } catch (err) {
    console.error('Resend internal exception:', err)
    res.status(500).json({ ok: false, error: 'Your answers did not send.' })
    return
  }

  // ---- Email 2: confirmation to the client (best-effort) ----------
  try {
    await fetch(RESEND_API_URL, {
      method: 'POST',
      headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: FROM,
        to: [form.email],
        reply_to: OSIL_INBOX,
        subject: 'I got your answers. Here is what happens next.',
        html: buildClientConfirmationHtml(form),
      }),
    })
  } catch (err) {
    // Don't fail the request if the confirmation email fails.
    console.warn('Client confirmation email failed:', err)
  }

  res.status(200).json({ ok: true })
}

// Keep only known fields, as trimmed strings within length limits.
function clean(raw) {
  const out = {}
  for (const key of FIELDS) {
    const val = raw[key]
    if (val == null) {
      out[key] = ''
      continue
    }
    const max = key === 'writing_samples' ? MAX_LEN_SAMPLES : MAX_LEN
    out[key] = String(val).trim().slice(0, max)
  }
  out.email = out.email.slice(0, 254)
  return out
}

// ==================================================================
// Email templates
// ==================================================================

function buildOsilEmailHtml(form, packageLabel, submittedAt) {
  const styles = `
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #2C2C2A; line-height: 1.6; max-width: 640px; margin: 0 auto; padding: 24px; background: #F7F4EE; }
    h1 { font-size: 22px; margin: 0 0 4px; }
    h2 { font-size: 13px; text-transform: uppercase; letter-spacing: 0.18em; color: #8A6D00; margin: 32px 0 12px; padding-bottom: 6px; border-bottom: 1px solid rgba(44,44,42,0.12); }
    p { margin: 0 0 12px; font-size: 15px; }
    .contact { background: #ffffff; border: 1px solid rgba(44,44,42,0.08); border-radius: 12px; padding: 16px 20px; margin-bottom: 8px; }
    .contact a { color: #2C2C2A; }
    .pill { display: inline-block; background: #F5C842; color: #2C2C2A; font-size: 12px; font-weight: 700; padding: 4px 12px; border-radius: 999px; margin-top: 10px; }
    .label { font-size: 12px; text-transform: uppercase; letter-spacing: 0.15em; color: rgba(44,44,42,0.55); font-weight: 700; margin-top: 16px; }
    .val { font-size: 15px; color: #2C2C2A; margin-top: 2px; white-space: pre-wrap; }
    .empty { color: rgba(44,44,42,0.35); font-style: italic; }
    .footer { margin-top: 32px; padding-top: 16px; border-top: 1px solid rgba(44,44,42,0.12); font-size: 12px; color: rgba(44,44,42,0.5); }
  `

  const row = (label, val) => {
    const empty = val == null || val === ''
    return `
      <div class="label">${escape(label)}</div>
      <div class="val${empty ? ' empty' : ''}">${empty ? '(not answered)' : escape(val)}</div>
    `
  }

  return `<!doctype html>
<html>
<head><meta charset="utf-8" /><style>${styles}</style></head>
<body>
  <h1>New AI Setup intake</h1>
  <p style="color: rgba(44,44,42,0.55); font-size: 13px; margin: 0 0 20px;">Received ${escape(submittedAt)} (Pacific)</p>

  <div class="contact">
    <div style="font-size: 18px; font-weight: 700;">${escape(form.business_name)}</div>
    <div style="font-size: 14px; color: rgba(44,44,42,0.65); margin-top: 4px;">${escape(form.contact_name)}</div>
    <div style="margin-top: 10px; font-size: 14px;">
      <a href="mailto:${escape(form.email)}">${escape(form.email)}</a>${form.phone ? ` &nbsp;·&nbsp; ${escape(form.phone)}` : ''}
    </div>
    ${form.website ? `<div style="margin-top: 6px; font-size: 14px;">${escape(form.website)}</div>` : ''}
    <div class="pill">${escape(packageLabel)}</div>
  </div>

  <h2>The hand-off</h2>
  ${row('What the business does and who it serves', form.business_about)}
  ${row('Tasks to hand off', form.tasks)}
  ${row('Hours a week on those tasks', form.hours_per_week)}

  <h2>Tools</h2>
  ${row('Apps for email, calendar, invoicing, booking and social', form.apps)}
  ${row('AI they pay for', form.ai_plan)}

  <h2>Voice</h2>
  ${row('Writing samples', form.writing_samples)}
  ${row('Never say or do', form.never_do)}

  <h2>Timing</h2>
  ${row('Setup timing', TIMING[form.timing] || '')}
  ${row('Anything else', form.anything_else)}

  <div class="footer">
    Reply to this email to reach ${escape(form.email)} directly.
  </div>
</body>
</html>`
}

function buildClientConfirmationHtml(form) {
  const styles = `
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #2C2C2A; line-height: 1.7; max-width: 560px; margin: 0 auto; padding: 24px; background: #F7F4EE; }
    p { margin: 0 0 14px; font-size: 15px; }
    ol { margin: 0 0 18px; padding-left: 22px; font-size: 15px; }
    li { margin-bottom: 8px; }
    .sig { margin-top: 24px; font-size: 15px; color: rgba(44,44,42,0.75); }
  `
  const firstName = form.contact_name.split(/\s+/)[0] || 'Hi'
  const january = form.timing === 'january'

  const build = january
    ? 'I build and test it on your real examples in early January.'
    : 'I build and test it on your real examples within 5 business days of our call.'
  const install = january
    ? 'We install it together on Zoom in the first two weeks of January. You also get a short video to rewatch and 7 days of support.'
    : 'We install it together on Zoom. You also get a short video to rewatch and 7 days of support.'

  return `<!doctype html>
<html>
<head><meta charset="utf-8" /><style>${styles}</style></head>
<body>
  <p>${escape(firstName)},</p>

  <p>Thank you. I got your answers, and I'm reading them now.</p>

  <p>Here is what happens next.</p>
  <ol>
    <li>Book your 1-hour Zoom kickoff with the link below.</li>
    <li>On that call, we pick the tasks that will save you the most time. I'll confirm in writing what each one will do.</li>
    <li>${build}</li>
    <li>${install}</li>
  </ol>

  <p style="margin: 4px 0 22px;"><a href="${KICKOFF_URL}" style="display: inline-block; background: #2C2C2A; color: #F7F4EE; padding: 12px 24px; border-radius: 999px; font-weight: 700; text-decoration: none;">Book your kickoff</a></p>

  <p>Have a past quote, template or post you'd like me to work from? Reply to this email and attach it.</p>

  <p class="sig">Osil</p>
</body>
</html>`
}

// Minimal HTML escape.
function escape(str) {
  if (str == null) return ''
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}
