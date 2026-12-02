// api/niche-finder-submit.js
//
// Vercel serverless function for the /niche-finder sign-up page.
//   1. Emails the Kingdom Niche Finder guide (PDF link) via Resend.
//   2. Adds the lead to Kit when KIT_FORM_ID_NicheFinder is set,
//      plus the KIT_TAG_ID_Niche_Finder tag when that is set.
//   3. Until Kit is set up, emails Osil each signup so no lead is lost.

const SITE = 'https://osilpistole.com'
const GUIDE_URL = `${SITE}/downloads/kingdom-niche-finder.pdf`
const FROM = 'Osil Pistole <osil@osilpistole.com>'
const OWNER = 'osil@osilpistole.com'

const escapeHtml = (s = '') =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

function guideEmailHtml(name) {
  const heading = name ? `${escapeHtml(name)}, your guide is here.` : 'Your guide is here.'
  return `<!doctype html><html><body style="font-family:Georgia,serif;color:#2c2c2a;max-width:600px;margin:0 auto;padding:24px;line-height:1.6;">
    <p style="font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#a37e00;margin:0 0 8px;">The Kingdom Niche Finder</p>
    <h1 style="font-family:Sora,sans-serif;font-size:28px;line-height:1.2;margin:0 0 16px;">${heading}</h1>
    <p>Hear it first, then test it, then build it. These five steps take you from what God placed in you to one clear sentence you can act on this month.</p>
    <p style="margin:28px 0;"><a href="${GUIDE_URL}" style="display:inline-block;background:#F5C842;color:#2c2c2a;font-family:Sora,sans-serif;font-weight:700;text-decoration:none;padding:14px 28px;border-radius:999px;">Download the guide (PDF) &rarr;</a></p>
    <p>Start with the listening questions on page one. Give them 20 quiet minutes before you open YouTube.</p>
    <p>When you have your niche statement, reply to this email and send it to me. I would love to hear what God put in you.</p>
    <p style="margin-top:28px;">&mdash; Osil</p>
  </body></html>`
}

async function sendEmail({ to, subject, html }) {
  if (!process.env.RESEND_API_KEY) throw new Error('Missing RESEND_API_KEY')
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({ from: FROM, to: [to], subject, html }),
  })
  if (!r.ok) throw new Error(`Resend ${r.status}: ${await r.text()}`)
}

// Same two-step pattern as enneagram-submit: subscribe to the form, then tag separately.
async function subscribeToKit({ name, email }) {
  const apiKey = process.env.KIT_API_KEY
  const formId = process.env.KIT_FORM_ID_NicheFinder
  if (!apiKey || !formId) return false

  const formResp = await fetch(`https://api.convertkit.com/v3/forms/${formId}/subscribe`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ api_key: apiKey, email, first_name: name }),
  })
  if (!formResp.ok) throw new Error(`Kit form-subscribe ${formResp.status}: ${await formResp.text()}`)

  const tagId = process.env.KIT_TAG_ID_Niche_Finder
  if (tagId) {
    const tagResp = await fetch(`https://api.convertkit.com/v3/tags/${tagId}/subscribe`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ api_key: apiKey, email, first_name: name }),
    })
    if (!tagResp.ok) console.error('niche-finder-submit Kit tag error:', tagResp.status, await tagResp.text())
  }
  return true
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const { name = '', email = '' } = req.body || {}
  const cleanName = String(name).trim().slice(0, 80)
  const cleanEmail = String(email).trim().toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return res.status(400).json({ error: 'A valid email is required' })
  }

  // Each step is best-effort: a failure is logged and does not block the others.
  let emailed = false
  try {
    await sendEmail({ to: cleanEmail, subject: 'Your Kingdom Niche Finder guide', html: guideEmailHtml(cleanName) })
    emailed = true
  } catch (err) {
    console.error('niche-finder-submit Resend error:', err.message)
  }

  let inKit = false
  try {
    inKit = await subscribeToKit({ name: cleanName, email: cleanEmail })
  } catch (err) {
    console.error('niche-finder-submit Kit error:', err.message)
  }

  if (!inKit) {
    try {
      await sendEmail({
        to: OWNER,
        subject: `New Kingdom Niche Finder signup: ${cleanName || cleanEmail}`,
        html: `<p>${escapeHtml(cleanName) || '(no name given)'} &lt;${escapeHtml(cleanEmail)}&gt; requested the Kingdom Niche Finder guide.</p>
          <p>${emailed ? 'The guide email was sent.' : 'The guide email failed to send. Please send the guide by hand.'}</p>
          <p style="color:#777;font-size:13px;">You get this note because Kit is not connected for the Niche Finder yet. Set KIT_FORM_ID_NicheFinder in Vercel to switch it off.</p>`,
      })
    } catch (err) {
      console.error('niche-finder-submit owner notify error:', err.message)
    }
  }

  return res.status(200).json({ ok: true, emailed })
}
