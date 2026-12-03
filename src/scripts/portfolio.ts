import {
  CITIES,
  HABIT_LABEL,
  type MartRow,
  OPEN_METEO_URL,
  minutesSince,
  toRows,
  transform,
  validate,
} from '../data/crystal'
import { runs } from '../data/portfolio'

const $ = <T extends Element = HTMLElement>(
  sel: string,
  root: ParentNode = document,
) => root.querySelector(sel) as T | null
const $$ = <T extends Element = HTMLElement>(
  sel: string,
  root: ParentNode = document,
) => Array.from(root.querySelectorAll(sel)) as T[]

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const sleep = (ms: number) => new Promise(r => setTimeout(r, reduced ? 0 : ms))
const num = (v: number | null, digits = 1) =>
  v === null ? '—' : v.toFixed(digits).replace('-', '−')

function storage(key: string, update?: (v: number) => number): number {
  try {
    const cur = Number(localStorage.getItem(key) ?? '0') || 0
    if (!update) return cur
    const next = update(cur)
    localStorage.setItem(key, String(next))
    return next
  } catch {
    return 0
  }
}

/* Entrances: each section's parts rise in order as it enters. */
function initRise() {
  const items = $$('[data-rise]')
  const groups = new Map<Element, HTMLElement[]>()
  for (const el of items) {
    const g = el.closest('section, header, footer') ?? document.body
    const list = groups.get(g) ?? []
    list.push(el)
    groups.set(g, list)
  }
  for (const list of groups.values()) {
    list.forEach((el, i) =>
      el.style.setProperty('--d', `${Math.min(i, 8) * 80}ms`),
    )
  }
  if (!('IntersectionObserver' in window)) {
    for (const el of items) el.classList.add('in')
    return
  }
  const io = new IntersectionObserver(
    entries => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add('in')
          io.unobserve(e.target)
        }
      }
    },
    { rootMargin: '0px 0px -8% 0px' },
  )
  for (const el of items) io.observe(el)
}

/* Hero sheet: frames fall in, hovering shows the habit's conditions. */
function initSheet() {
  const sheet = $('#sheet')
  if (!sheet) return
  const frames = $$('.frame', sheet)
  frames.forEach((f, i) => {
    const jitter = (i * 37) % 90
    f.style.setProperty('--fd', `${i * 16 + jitter}ms`)
  })
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      sheet.classList.add('fell')
      setTimeout(
        () => sheet.classList.add('settled'),
        frames.length * 16 + 1200,
      )
    }),
  )

  const title = $('#inspect-title')
  const text = $('#inspect-text')
  if (!title || !text) return
  const defTitle = title.textContent ?? ''
  const defText = text.textContent ?? ''

  const show = (frame: HTMLElement) => {
    const run = frame.closest<HTMLElement>('.run')
    if (!run) return
    sheet.classList.add('dim')
    for (const r of $$('.run', sheet)) r.classList.toggle('active', r === run)
    for (const f of frames) f.classList.toggle('cur', f === frame)
    title.textContent = `${run.dataset.label} · ${run.dataset.count}枚 · ${frame.dataset.id}`
    text.textContent = `${run.dataset.range}。Wilson A. Bentley 撮影、1890年代、メトロポリタン美術館所蔵。`
  }
  const reset = () => {
    sheet.classList.remove('dim')
    for (const f of frames) f.classList.remove('cur')
    title.textContent = defTitle
    text.textContent = defText
  }
  for (const f of frames) {
    f.addEventListener('pointerenter', () => show(f))
    f.addEventListener('focus', () => show(f))
    f.addEventListener('click', () => show(f))
  }
  sheet.addEventListener('pointerleave', reset)
  sheet.addEventListener('focusout', e => {
    if (!sheet.contains(e.relatedTarget as Node)) reset()
  })
}

/* The live pipeline. */
function initPipeline() {
  const section = $('#pipeline')
  if (!section) return
  const status = $('#pipe-status')
  const runBtn = $<HTMLButtonElement>('#run-btn')
  const body = $('#mart-body')
  const stages = $$('.stage', section)
  const out = (id: string) => $(`[data-out="${id}"]`, section)
  const stage = (id: string) => $(`[data-stage="${id}"]`, section)
  const servePhoto = $<HTMLImageElement>('[data-serve-photo]', section)
  let city =
    $<HTMLElement>('.city[aria-checked="true"]', section)?.dataset.city ??
    'sapporo'
  let mart: MartRow[] = []
  let running = false

  const bar = $('#progress')
  const setState = (id: string, s: 'wait' | 'run' | 'done' | 'fail') => {
    const el = stage(id)
    if (el) el.dataset.state = s
    const finished = stages.filter(
      x => x.dataset.state === 'done' || x.dataset.state === 'fail',
    ).length
    bar?.style.setProperty('--p', String(finished / stages.length))
    bar?.setAttribute('aria-valuenow', String(finished))
  }
  const write = (id: string, s: string) => {
    const el = out(id)
    if (el) el.textContent = s
  }

  const renderSelection = () => {
    const row = mart.find(r => r.city === city) ?? mart[0]
    if (!row) return
    write(
      'transform',
      `${row.name} ${num(row.t850)}°C / ${row.rh850}% → ${HABIT_LABEL[row.habit]}`,
    )
    write(
      'serve',
      `mart.crystal_now に ${mart.length} 行 · ${row.name}は${HABIT_LABEL[row.habit]}`,
    )
    for (const tr of $$('tr', body ?? undefined))
      tr.classList.toggle('on', tr.dataset.city === row.city)
    for (const m of $$('[data-mark]')) {
      const on = m.dataset.mark === row.habit
      m.hidden = !on
      if (on) m.textContent = `いま${row.name}の上空`
    }
    const ids = runs.find(r => r.habit === row.habit)?.ids
    if (servePhoto && ids?.length) {
      const pick = ids[storage('pf-runs') % ids.length]
      servePhoto.src = `/portfolio/flakes/print-s/${pick}.webp`
    }
  }

  const renderTable = () => {
    if (!body) return
    body.replaceChildren(
      ...mart.map(r => {
        const tr = document.createElement('tr')
        tr.dataset.city = r.city
        const th = document.createElement('th')
        th.scope = 'row'
        th.textContent = r.name
        tr.append(th)
        for (const v of [
          `${num(r.t2m)}°C`,
          r.snowfall === null ? '—' : r.snowfall.toFixed(2),
          `${num(r.t850)}°C`,
          `${r.rh850 ?? '—'}%`,
          HABIT_LABEL[r.habit],
        ]) {
          const td = document.createElement('td')
          td.textContent = v
          tr.append(td)
        }
        return tr
      }),
    )
  }

  const run = async () => {
    if (running) return
    running = true
    if (runBtn) runBtn.disabled = true
    if (status) status.textContent = '実行しています…'
    for (const s of stages) s.dataset.state = 'wait'
    bar?.style.setProperty('--p', '0')
    const t0 = performance.now()
    try {
      setState('extract', 'run')
      const res = await fetch(OPEN_METEO_URL)
      if (!res.ok) throw new Error(String(res.status))
      const text = await res.text()
      const ms = Math.round(performance.now() - t0)
      const rows = toRows(JSON.parse(text))
      write(
        'extract',
        `GET 1回 · ${rows.length}地点 · ${ms} ms · ${(text.length / 1024).toFixed(1)} KB`,
      )
      setState('extract', 'done')
      await sleep(240)

      setState('validate', 'run')
      const checked = validate(rows)
      const dropped = rows.length - checked.valid.length
      write(
        'validate',
        `${checked.total}件のチェック · ${checked.passed}件合格${dropped ? ` · ${dropped}行を除外` : ''}`,
      )
      setState('validate', 'done')
      await sleep(240)

      setState('transform', 'run')
      mart = transform(checked.valid)
      renderSelection()
      setState('transform', 'done')
      await sleep(240)

      setState('load', 'run')
      const n = storage('pf-runs', v => v + 1)
      write(
        'load',
        `raw ${rows.length} · staging ${checked.valid.length} · mart ${mart.length} 行${n ? ` · この端末で${n}回目` : ''}`,
      )
      setState('load', 'done')
      await sleep(240)

      setState('fresh', 'run')
      const age = minutesSince(mart[0]?.time ?? '')
      const stale = !Number.isFinite(age) || age > 120
      write(
        'fresh',
        `データの時刻 ${(mart[0]?.time ?? '').slice(11)} JST · ${Number.isFinite(age) ? `${Math.max(age, 0)}分前` : '不明'} · ${stale ? '古いので止めました' : '新しい'}`,
      )
      setState('fresh', stale ? 'fail' : 'done')
      await sleep(240)

      if (stale) {
        write('serve', '鮮度の確認で止まったため、表は更新していません')
        setState('serve', 'fail')
      } else {
        setState('serve', 'run')
        renderTable()
        renderSelection()
        setState('serve', 'done')
      }
      const at = new Intl.DateTimeFormat('ja-JP', {
        timeZone: 'Asia/Tokyo',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date())
      if (status)
        status.textContent = `${at} JST に実行しました。取得から表示まで ${Math.round(performance.now() - t0)} ms。`
    } catch {
      for (const s of stages)
        if (s.dataset.state !== 'done') s.dataset.state = 'fail'
      write('extract', '取得できませんでした')
      if (status)
        status.textContent =
          'Open-Meteo に接続できなかったため、ビルド時の結果を表示しています。'
    } finally {
      running = false
      if (runBtn) runBtn.disabled = false
    }
  }

  for (const b of $$<HTMLButtonElement>('.city', section)) {
    b.addEventListener('click', () => {
      city = b.dataset.city ?? city
      for (const o of $$('.city', section))
        o.setAttribute('aria-checked', String(o === b))
      if (mart.length) renderSelection()
      else {
        // Before the first live run: switch using the build-time table.
        const tr = $(`tr[data-city="${city}"]`, body ?? undefined)
        for (const r of $$('tr', body ?? undefined))
          r.classList.toggle('on', r === tr)
        const name = CITIES.find(c => c.id === city)?.name ?? ''
        const habitText = tr?.lastElementChild?.textContent ?? ''
        write('transform', `${name} → ${habitText}`)
      }
    })
  }
  runBtn?.addEventListener('click', run)

  // Run once per visit, shortly after load.
  const start = () => run()
  if ('requestIdleCallback' in window)
    requestIdleCallback(start, { timeout: 1500 })
  else setTimeout(start, 600)
}

/* Ledger: pointing at a row shows its picture beside the column. */
function initLedger() {
  const list = $('#ledger')
  const preview = $('#preview')
  const img = $<HTMLImageElement>('#preview-img')
  if (!list || !preview || !img) return
  const rows = $$<HTMLElement>('.lrow', list)
  for (const r of rows) {
    const src = r.dataset.img
    if (src) {
      const pre = new Image()
      pre.src = src
    }
  }
  const show = (r: HTMLElement) => {
    list.classList.add('dim')
    for (const o of rows) o.classList.toggle('cur', o === r)
    if (r.dataset.img && img.getAttribute('src') !== r.dataset.img)
      img.src = r.dataset.img
    place(r)
  }
  const hide = () => {
    list.classList.remove('dim')
    for (const o of rows) o.classList.remove('cur')
  }
  const place = (r: HTMLElement) => {
    const parent = preview.offsetParent as HTMLElement | null
    if (parent)
      preview.style.top = `${r.getBoundingClientRect().top - parent.getBoundingClientRect().top}px`
  }
  if (rows[0]) place(rows[0])
  window.addEventListener(
    'resize',
    () => rows[0] && !list.classList.contains('dim') && place(rows[0]),
  )
  for (const r of rows) {
    r.addEventListener('pointerenter', () => show(r))
    r.addEventListener('focus', () => show(r))
  }
  list.addEventListener('pointerleave', hide)
  list.addEventListener('focusout', e => {
    if (!list.contains(e.relatedTarget as Node)) hide()
  })
}

/* Video plays only on screen, never with reduced motion. */
function initVideo() {
  const videos = $$<HTMLVideoElement>('video.loop')
  for (const v of videos) {
    if (reduced) {
      v.removeAttribute('autoplay')
      v.pause()
      continue
    }
    if (!('IntersectionObserver' in window)) continue
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => {})
      else v.pause()
    }).observe(v)
  }
}

function initClock() {
  const el = $('#clock')
  if (!el) return
  const f = new Intl.DateTimeFormat('ja-JP', {
    timeZone: 'Asia/Tokyo',
    hour: '2-digit',
    minute: '2-digit',
  })
  const tick = () => {
    el.textContent = f.format(new Date())
  }
  tick()
  setInterval(tick, 15000)
}

/* Stack: pointing at a tool shows its crystal large beside the list. */
function initSpecimen() {
  const col = $('.stack-col')
  const img = $<HTMLImageElement>('#specimen-img')
  if (!col || !img) return
  const rows = $$('.srow', col)
  const show = (r: HTMLElement) => {
    col.classList.add('dim')
    for (const o of rows) o.classList.toggle('cur', o === r)
    const src = `/portfolio/flakes/print/${r.dataset.flake}.webp`
    if (img.getAttribute('src') !== src) img.src = src
  }
  for (const r of rows) {
    r.addEventListener('pointerenter', () => show(r))
    r.addEventListener('focus', () => show(r))
  }
  col.addEventListener('pointerleave', () => {
    col.classList.remove('dim')
    for (const o of rows) o.classList.remove('cur')
  })
}

/* Source strip: slides sideways as the page scrolls past it. */
function initStrip() {
  const strip = $('#strip')
  const track = $('#strip-track')
  if (!strip || !track || reduced) return
  let ticking = false
  const update = () => {
    ticking = false
    const r = strip.getBoundingClientRect()
    const vh = window.innerHeight
    const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)))
    const max = Math.max(0, track.scrollWidth - strip.clientWidth + 40)
    track.style.setProperty('--sx', `${(-p * max).toFixed(1)}px`)
  }
  const onScroll = () => {
    if (!ticking) {
      ticking = true
      requestAnimationFrame(update)
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll)
  update()
}

/* Phone: the fixed contact link steps aside once the contact section is on screen. */
function initFloatingAct() {
  const act = $('.band-act')
  const targets = [$('#contact'), $('.foot')].filter(Boolean) as HTMLElement[]
  if (!act || !targets.length || !('IntersectionObserver' in window)) return
  const visible = new Set<Element>()
  const io = new IntersectionObserver(entries => {
    for (const e of entries)
      e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)
    act.classList.toggle('away', visible.size > 0)
  })
  for (const t of targets) io.observe(t)
}

export function initPortfolio() {
  initRise()
  initSheet()
  initPipeline()
  initLedger()
  initVideo()
  initClock()
  initSpecimen()
  initStrip()
  initFloatingAct()
}
