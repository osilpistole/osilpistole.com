// api/_niche-finder-email.js
//
// Branded email that delivers the Kingdom Niche Finder guide.
// Bright, sunny version: cream and sunshine hero, gold / lavender / green accents.
// Table layout with inline styles so it holds up in Gmail, Apple Mail and Outlook.
// The leading underscore keeps Vercel from serving this file as its own route.

export const GUIDE_URL = 'https://osilpistole.com/downloads/kingdom-niche-finder.pdf'
export const SUN_IMG = 'https://www.osilpistole.com/email/niche-finder-sun.png'

const INK = '#2C2C2A'
const SUNRISE = '#F5C842'
const PARCHMENT = '#FDFAF5'
const MORNING = '#B8A4D8'
const MORNING_TINT = '#F5F0FB'
const GROWTH = '#7DBE6A'
const GROWTH_TINT = '#EEF6EA'
const WARM_TEXT = '#7A6524'
const WARM_MUTED = '#9A8A5A'
const DISPLAY = "'Cormorant Garamond', Georgia, 'Times New Roman', serif"
const HEAD = "Sora, 'Helvetica Neue', Arial, sans-serif"
const BODY = "Inter, 'Helvetica Neue', Arial, sans-serif"

const STEPS = [
  { mark: '', title: 'First, hear it', text: 'Three listening questions to bring before God.' },
  { mark: '1', title: 'Start with demand', text: 'The 10-minute YouTube check.' },
  { mark: '2', title: 'Match it to you', text: 'Three filters and the Time Machine exercise.' },
  { mark: '3', title: 'Niche down', text: 'One person, one problem, one sentence.' },
  { mark: '4', title: 'List their 2 a.m. questions', text: 'Your first 12 video ideas.' },
  { mark: '5', title: 'Test it fast', text: 'A 90-day plan and four numbers to watch.' },
]

export const escapeHtml = (s = '') =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

function markCell({ fill, color = INK, size = 13, content }) {
  return `<td width="46" valign="top" style="padding:0 0 16px;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
                <td width="30" height="30" align="center" valign="middle" bgcolor="${fill}" style="width:30px;height:30px;border-radius:15px;background:${fill};font-family:${HEAD};font-size:${size}px;font-weight:700;line-height:30px;color:${color};">${content}</td>
              </tr></table>
            </td>`
}

function textCell(title, text) {
  return `<td valign="top" style="padding:4px 0 16px;">
              <p style="margin:0;font-family:${HEAD};font-size:15px;font-weight:600;color:${INK};">${title}</p>
              <p style="margin:3px 0 0;font-family:${BODY};font-size:14px;line-height:1.5;color:#6f6f6b;">${text}</p>
            </td>`
}

function stepRow({ mark, title, text }) {
  const mk = mark === ''
    ? markCell({ fill: MORNING, content: '&nbsp;' })
    : markCell({ fill: SUNRISE, content: mark })
  return `<tr>${mk}${textCell(title, text)}</tr>`
}

export function guideEmailHtml(name = '') {
  const safe = escapeHtml(String(name).trim())
  const greeting = safe ? `${safe}, your guide is here.` : 'Your guide is here.'
  const promptRow = `<tr>${markCell({ fill: GROWTH, color: '#ffffff', size: 18, content: '+' })}${textCell('The Kingdom Niche Finder prompt', 'Runs every step for you in Claude or ChatGPT.')}</tr>`

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light">
<title>Your Kingdom Niche Finder guide</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@1,300;1,400&family=Inter:wght@400;600&family=Sora:wght@600;700&display=swap');
  @media (max-width: 620px) {
    .px { padding-left: 24px !important; padding-right: 24px !important; }
    .h1 { font-size: 44px !important; }
    .eyebrow { letter-spacing: 0.2em !important; }
  }
</style>
</head>
<body style="margin:0;padding:0;background:${PARCHMENT};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">Five steps and one prompt. Start with page one.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${PARCHMENT}" style="background:${PARCHMENT};">
  <tr><td align="center" style="padding:28px 12px 40px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;">

      <tr><td align="center" style="padding:0 0 18px;font-family:${HEAD};font-size:15px;font-weight:700;color:${INK};">Osil Pistole</td></tr>

      <tr><td align="center" bgcolor="#FFF6D9" class="px" style="background-color:#FFF6D9;background-image:radial-gradient(ellipse 80% 62% at 50% 0%, rgba(255,222,110,0.70) 0%, rgba(255,222,110,0) 72%), radial-gradient(ellipse 60% 50% at 0% 100%, rgba(184,164,216,0.22) 0%, rgba(184,164,216,0) 70%), radial-gradient(ellipse 60% 50% at 100% 100%, rgba(125,190,106,0.16) 0%, rgba(125,190,106,0) 72%), linear-gradient(180deg, #FFF3C9 0%, #FFFBEE 62%, #FFFDF7 100%);border:1px solid #F6E4A8;border-radius:24px;padding:34px 40px 40px;">
        <img src="${SUN_IMG}" width="104" height="104" alt="" style="display:block;width:104px;height:104px;margin:0 auto 14px;border:0;outline:none;text-decoration:none;">
        <p class="eyebrow" style="margin:0 0 16px;font-family:${HEAD};font-size:10px;font-weight:700;letter-spacing:0.32em;text-transform:uppercase;color:${WARM_TEXT};">Kingdom Niche Finder · Free guide</p>
        <h1 class="h1" style="margin:0;font-family:${DISPLAY};font-style:italic;font-weight:300;font-size:56px;line-height:1.05;color:${INK};">You heard it.<br><span style="background-image:linear-gradient(180deg, rgba(245,200,66,0) 60%, rgba(245,200,66,0.85) 60%, rgba(245,200,66,0.85) 90%, rgba(245,200,66,0) 90%);padding:0 4px;">Now test it.</span></h1>
        <p style="margin:22px 0 0;font-family:${BODY};font-size:16px;line-height:1.6;color:#4A463D;">${greeting}</p>
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:26px auto 0;"><tr>
          <td align="center" bgcolor="${SUNRISE}" style="border-radius:999px;background:${SUNRISE};border:1px solid #E8B923;">
            <a href="${GUIDE_URL}" style="display:inline-block;padding:15px 30px;font-family:${HEAD};font-size:15px;font-weight:700;color:${INK};text-decoration:none;border-radius:999px;">Download your guide &rarr;</a>
          </td>
        </tr></table>
        <p style="margin:18px 0 0;font-family:${HEAD};font-size:10px;letter-spacing:0.28em;text-transform:uppercase;color:${WARM_MUTED};">5 steps · 1 prompt · PDF</p>
      </td></tr>

      <tr><td style="height:18px;line-height:18px;font-size:0;">&nbsp;</td></tr>

      <tr><td class="px" bgcolor="#ffffff" style="background:#ffffff;border:1px solid #F3E6BC;border-radius:20px;padding:30px 34px 14px;">
        <p style="margin:0 0 20px;font-family:${HEAD};font-size:10px;font-weight:700;letter-spacing:0.32em;text-transform:uppercase;color:${WARM_MUTED};"><span style="display:inline-block;width:6px;height:6px;border-radius:3px;background:${SUNRISE};vertical-align:middle;margin-right:8px;"></span>What is inside</p>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
          ${STEPS.map(stepRow).join('\n          ')}
          ${promptRow}
        </table>
      </td></tr>

      <tr><td style="height:18px;line-height:18px;font-size:0;">&nbsp;</td></tr>

      <tr><td class="px" bgcolor="${MORNING_TINT}" style="background:${MORNING_TINT};border:1px solid #E4DAF3;border-radius:20px;padding:22px 30px;font-family:${BODY};font-size:15px;line-height:1.7;color:${INK};">
        <strong style="font-family:${HEAD};">Start here.</strong> Give the three listening questions on page one 20 quiet minutes before you open YouTube.
      </td></tr>

      <tr><td style="height:14px;line-height:14px;font-size:0;">&nbsp;</td></tr>

      <tr><td class="px" bgcolor="${GROWTH_TINT}" style="background:${GROWTH_TINT};border:1px solid #cfe5c6;border-radius:20px;padding:22px 30px;font-family:${BODY};font-size:15px;line-height:1.7;color:${INK};">
        When you have your niche statement, hit reply and send it to me. I would love to hear what God put in you.
      </td></tr>

      <tr><td align="center" style="padding:32px 20px 4px;">
        <p style="margin:0;font-family:${DISPLAY};font-style:italic;font-weight:400;font-size:38px;line-height:1;color:${INK};">Osil</p>
        <div style="width:54px;height:4px;background:${SUNRISE};background-image:linear-gradient(90deg, ${SUNRISE}, ${MORNING}, ${GROWTH});border-radius:2px;margin:12px auto 10px;font-size:0;line-height:0;">&nbsp;</div>
        <p style="margin:0;font-family:${HEAD};font-size:10px;font-weight:700;letter-spacing:0.28em;text-transform:uppercase;color:#8a8a84;">Speaker · Consultant · Mentor</p>
      </td></tr>

      <tr><td align="center" style="padding:24px 20px 0;font-family:${BODY};font-size:11px;line-height:1.6;color:#9c9b95;">
        You are getting this because you asked for the Kingdom Niche Finder at <a href="https://osilpistole.com" style="color:#6f6f6b;">osilpistole.com</a>.
      </td></tr>

    </table>
  </td></tr>
</table>
</body>
</html>`
}
