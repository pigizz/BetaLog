export const GRADES = Array.from({ length: 18 }, (_, i) => `V${i}`)
export const STYLES = ['slab', 'vertical', 'overhang', 'roof', 'crimp', 'dyno']

export const gradeNumber = (grade) => Number(grade.slice(1))

// Summary used on logbook cards and the session page
export function summarise(climbs = []) {
  const sent = climbs.filter((c) => c.sent)
  const hardest = sent.reduce((max, c) => Math.max(max, gradeNumber(c.grade)), -1)
  return {
    total: climbs.length,
    sent: sent.length,
    hardest: hardest >= 0 ? `V${hardest}` : null,
  }
}

export const PERIODS = [
  { value: '30', label: 'Last 30 days' },
  { value: '90', label: 'Last 90 days' },
  { value: '365', label: 'Last year' },
]

// Gyms are typed by hand, so "boulder planet" and "Boulder Planet" count as one
const gymKey = (gym) => gym.trim().toLowerCase()

// Each gym the user has climbed at, as filter options in A-Z order
export function listGyms(climbs) {
  const gyms = new Map()
  for (const { sessions } of climbs) {
    const key = gymKey(sessions.gym)
    if (!gyms.has(key)) gyms.set(key, sessions.gym.trim())
  }
  return [...gyms]
    .map(([value, label]) => ({ value, label }))
    .sort((a, b) => a.label.localeCompare(b.label))
}

// First date (YYYY-MM-DD, local time) included in the last `days` days
function periodStart(days, today) {
  const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - days)
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

// Keeps climbs matching every filter that is set; empty filters are ignored
export function filterClimbs(climbs, { grade, style, gym, result, period }, today = new Date()) {
  const from = Number(period) > 0 ? periodStart(Number(period), today) : null
  return climbs.filter((c) =>
    (!grade || c.grade === grade) &&
    (!style || c.style === style) &&
    (!gym || gymKey(c.sessions.gym) === gym) &&
    (!result || c.sent === (result === 'sent')) &&
    (!from || c.sessions.session_date >= from))
}
