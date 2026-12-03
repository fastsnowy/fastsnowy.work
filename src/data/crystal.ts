// Snow-crystal habit estimate shared by the build-time snapshot and the in-page pipeline.
// Based on the Nakaya diagram (temperature x supersaturation); relative humidity at 850 hPa
// stands in for supersaturation, so the result is a rough guide, not a forecast.

export type Habit = 'dendrite' | 'sector' | 'plate' | 'column' | 'none'

export const HABIT_LABEL: Record<Habit, string> = {
  dendrite: '樹枝状',
  sector: '扇形',
  plate: '角板',
  column: '角柱',
  none: '結晶なし',
}

export function classify(t: number, rh: number): Habit {
  if (t > 0) return 'none'
  if (t > -4) return 'plate'
  if (t > -10) return 'column'
  if (t > -22) {
    if (rh >= 90 && t <= -12 && t > -17) return 'dendrite'
    if (rh >= 70) return 'sector'
    return 'plate'
  }
  return 'column'
}

export interface City {
  id: string
  name: string
  lat: number
  lon: number
}

export const CITIES: City[] = [
  { id: 'sapporo', name: '札幌', lat: 43.0618, lon: 141.3545 },
  { id: 'asahikawa', name: '旭川', lat: 43.7706, lon: 142.365 },
  { id: 'aomori', name: '青森', lat: 40.8246, lon: 140.7406 },
  { id: 'niigata', name: '新潟', lat: 37.9161, lon: 139.0364 },
  { id: 'kanazawa', name: '金沢', lat: 36.5613, lon: 136.6562 },
  { id: 'nagano', name: '長野', lat: 36.6486, lon: 138.1948 },
]

export const OPEN_METEO_URL = `https://api.open-meteo.com/v1/forecast?latitude=${CITIES.map(c => c.lat).join(',')}&longitude=${CITIES.map(c => c.lon).join(',')}&current=temperature_2m,snowfall&hourly=temperature_850hPa,relative_humidity_850hPa&forecast_hours=1&timezone=Asia%2FTokyo`

export interface Row {
  city: string
  name: string
  time: string // local JST, e.g. 2026-12-04T02:00
  t2m: number | null
  snowfall: number | null
  t850: number | null
  rh850: number | null
}

export interface MartRow extends Row {
  habit: Habit
}

// biome-ignore lint/suspicious/noExplicitAny: raw API payload
export function toRows(payload: any): Row[] {
  const list = Array.isArray(payload) ? payload : [payload]
  return list.map((p, i) => ({
    city: CITIES[i].id,
    name: CITIES[i].name,
    time: p?.current?.time ?? '',
    t2m: p?.current?.temperature_2m ?? null,
    snowfall: p?.current?.snowfall ?? null,
    t850: p?.hourly?.temperature_850hPa?.[0] ?? null,
    rh850: p?.hourly?.relative_humidity_850hPa?.[0] ?? null,
  }))
}

export interface CheckResult {
  total: number
  passed: number
  valid: Row[]
}

export function validate(rows: Row[]): CheckResult {
  let total = 0
  let passed = 0
  const seen = new Set<string>()
  const valid: Row[] = []
  for (const r of rows) {
    const checks = [
      r.time !== '' && r.t2m !== null && r.t850 !== null && r.rh850 !== null,
      r.t850 !== null && r.t850 > -60 && r.t850 < 45,
      r.rh850 !== null && r.rh850 >= 0 && r.rh850 <= 100,
      !seen.has(`${r.city}|${r.time}`),
    ]
    seen.add(`${r.city}|${r.time}`)
    total += checks.length
    const ok = checks.filter(Boolean).length
    passed += ok
    if (ok === checks.length) valid.push(r)
  }
  return { total, passed, valid }
}

export function transform(rows: Row[]): MartRow[] {
  return rows.map(r => ({
    ...r,
    habit: classify(r.t850 as number, r.rh850 as number),
  }))
}

// Minutes between a JST local timestamp and now.
export function minutesSince(jstLocal: string, now = Date.now()): number {
  const ts = Date.parse(`${jstLocal}:00+09:00`)
  if (Number.isNaN(ts)) return Number.NaN
  return Math.round((now - ts) / 60000)
}
