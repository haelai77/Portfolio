import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Area,
  CartesianGrid,
  ComposedChart,
  LabelList,
  Line,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipContentProps,
  type TooltipValueType,
} from 'recharts'
import type { Forecast, ForecastDay } from '@utils/pennypinch/api'
import { money } from '@utils/pennypinch/money'
import { paymentMarkers, signedMoney, type PaymentMarker } from './payments'
import ChartTable from './ChartTable'
import './ForecastChart.css'

// Validated (dataviz validate_palette.js, dark, on --bg): lightness, chroma, CVD, contrast.
const COLORS = { rules: 'var(--chart-rules)', chronos: 'var(--chart-chronos)', actual: 'var(--chart-actual)' }
const HISTORY_SHOWN = 30 // days of actual balance in view at first; drag or zoom for more
const MIN_SPAN = 10 // days: the closest zoom
const ZOOM_SPEED = 0.0015 // zoom per pixel of scroll: a mouse notch (~100px) is about 16%
const Y_AXIS_WIDTH = 56
const MARGIN = { top: 44, right: 64, bottom: 0, left: 0 }
const NARROW_RIGHT = 12
const NARROW = 560 // px: under this the end values go in the legend, and the plot takes their space
const HEIGHT = 340
const DAY_MS = 86_400_000

/** One point on the x axis: days from the last sync (negative is the past). */
export type Row = {
  x: number
  actual?: number
  rules?: number
  rulesBand?: [number, number]
  chronos?: number
  chronosBand?: [number, number]
}

/** Whole days from `from` to `day`, both ISO dates. */
const daysBetween = (from: string, day: string) =>
  Math.round((Date.parse(day) - Date.parse(from)) / DAY_MS)

/** A band [low, high] when both ends are known. */
const band = (low: number | null, high: number | null): [number, number] | undefined =>
  low === null || high === null ? undefined : [low, high]

/** Chart rows, x in days from as_of. */
function fullRows(f: Forecast): Row[] {
  const start = Number(f.starting_balance)
  const num = (v: string | null) => (v === null ? null : Number(v))
  const future = (d: ForecastDay) => ({
    x: daysBetween(f.as_of, d.day),
    value: Number(d.balance),
    band: band(num(d.low), num(d.high)),
  })
  const rows = new Map<number, Row>()
  const row = (x: number) => rows.get(x) ?? rows.set(x, { x }).get(x)!
  for (const h of f.history) row(daysBetween(f.as_of, h.day)).actual = Number(h.balance)
  Object.assign(row(0), { actual: start, rules: start, rulesBand: [start, start] })
  if (f.chronos) Object.assign(row(0), { chronos: start, chronosBand: [start, start] })
  for (const d of f.days.map(future)) Object.assign(row(d.x), { rules: d.value, rulesBand: d.band })
  for (const d of (f.chronos ?? []).map(future))
    Object.assign(row(d.x), { chronos: d.value, chronosBand: d.band })
  return [...rows.values()].sort((a, b) => a.x - b.x)
}

/** Whole days from today (local time) to `as_of + x`. */
function daysFromToday(asOf: string, x: number): number {
  const now = new Date()
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
  return Math.round((Date.parse(asOf) + x * DAY_MS - today) / DAY_MS)
}

/** "today", "in 11 days", "6 days ago". */
function relativeDay(days: number): string {
  if (days === 0) return 'today'
  if (days === 1) return 'tomorrow'
  if (days === -1) return 'yesterday'
  return days > 0 ? `in ${days} days` : `${-days} days ago`
}

/** The x ticks: the last sync plus the 1st of each month not too close to it; zoomed in to under
 *  two months, every Monday instead. */
function dateTicks(asOf: string, first: number, last: number): number[] {
  const weekly = last - first < 60
  const ticks = first <= 0 && last >= 0 ? [0] : []
  for (let x = first; x <= last; x++) {
    const date = new Date(Date.parse(asOf) + x * DAY_MS)
    const marks = weekly ? date.getUTCDay() === 1 : date.getUTCDate() === 1
    if (marks && Math.abs(x) > (weekly ? 2 : 4)) ticks.push(x)
  }
  return ticks.sort((a, b) => a - b)
}

/** A view of [from, to] days kept inside [first, last] and no narrower than MIN_SPAN. */
function clampView([from, to]: [number, number], first: number, last: number): [number, number] {
  const span = Math.min(Math.max(to - from, MIN_SPAN), last - first)
  const start = Math.min(Math.max(from, first), last - span)
  return [start, start + span]
}

const ANNOTATION_ROOM = 9 // days: a label closer than this to the previous one takes the second row

/** Which label row (0 or 1) each big payment's annotation goes in: the first row with room,
 *  else the row whose last label is furthest away. */
function annotationRows(big: PaymentMarker[]): { marker: PaymentMarker; row: 0 | 1 }[] {
  const lastX = [-Infinity, -Infinity]
  return big.map((marker) => {
    const free = lastX.findIndex((x) => marker.x - x >= ANNOTATION_ROOM)
    const row = (free === -1 ? (lastX[0] <= lastX[1] ? 0 : 1) : free) as 0 | 1
    lastX[row] = marker.x
    return { marker, row }
  })
}

/** A payment's name and amount above the plot, centred on its guide line. */
function Annotation({ viewBox, marker, row }: { viewBox?: unknown; marker: PaymentMarker; row: 0 | 1 }) {
  const { x, y } = viewBox as { x: number; y: number }
  const top = y - 26 + row * 16
  return (
    <text className="private" x={x} y={top} textAnchor="middle" fontSize={12} fill="var(--text-muted)">
      {marker.shortName} <tspan fontWeight={600}>{signedMoney(marker.amount)}</tspan>
    </text>
  )
}

/** About four y ticks on round values (£1k, £2k, £2.5k, £5k… apart) that cover `values`. */
function niceTicks(values: number[]): number[] {
  const min = Math.min(...values)
  const max = Math.max(...values)
  const rough = (max - min) / 4 || 1
  const power = 10 ** Math.floor(Math.log10(rough))
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= rough)!
  const ticks = []
  for (let t = Math.floor(min / step) * step; t < max + step; t += step) ticks.push(t)
  return ticks
}

type Formats = { money: (v: number) => string; compact: (v: number) => string; date: (x: number) => string }

/** Number and date formats for the signed-in view. */
function dayFormats(currency: string, asOf: string): Formats {
  return {
    money: (v) => money(v, currency),
    compact: (v) => money(v, currency, { notation: 'compact', minimumFractionDigits: 0, maximumFractionDigits: 1 }),
    date: (x) =>
      new Date(Date.parse(asOf) + x * DAY_MS).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }),
  }
}

/** Hover card: where the day is, each forecast with its ±80% range, then that
 *  day's recurring payments. Past days show only the actual balance. */
function makeDayCard(rowsByX: Map<number, Row>, markers: PaymentMarker[], asOf: string, fmt: Formats) {
  return function DayCard({ active, label }: TooltipContentProps<TooltipValueType, string | number>) {
    const x = Number(label)
    const row = rowsByX.get(x)
    if (!active || label === undefined || !row) return null
    const due = x > 0 ? markers.filter((m) => m.x === x) : []
    const spread = (b?: [number, number]) => (b && b[1] > b[0] ? `±${fmt.compact((b[1] - b[0]) / 2)}` : '')
    const lines =
      x <= 0
        ? [{ key: 'actual' as const, name: 'Actual', value: row.actual, spread: '' }]
        : [
            { key: 'rules' as const, name: 'Rules', value: row.rules, spread: spread(row.rulesBand) },
            { key: 'chronos' as const, name: 'Chronos-2', value: row.chronos, spread: spread(row.chronosBand) },
          ]
    return (
      <div className="day-card">
        <div className="day-card__day">
          {fmt.date(x)} · {relativeDay(daysFromToday(asOf, x))}
        </div>
        {lines
          .filter((l) => l.value !== undefined)
          .map((l) => (
            <div key={l.key} className="day-card__line">
              <i className="forecast-key" style={{ background: COLORS[l.key] }} />
              <span className="day-card__name">{l.name}</span>
              <strong className="day-card__value private">{fmt.money(l.value!)}</strong>
              <span className="day-card__spread private">{l.spread}</span>
            </div>
          ))}
        {due.length ? (
          <div className="day-card__due">
            {due.map((m, i) => (
              <div key={i} className="day-card__payment">
                <span className="private">{m.payee}</span>
                <span className="day-card__value private">{signedMoney(m.amount)}</span>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    )
  }
}

/** The value at the right end of a forecast line. `nudge` moves it up or down a little when the
 *  two lines end close together. */
function endLabel(color: string, lastIndex: number, text: (v: number) => string, nudge: number) {
  return function EndLabel(props: { x?: unknown; y?: unknown; index?: number; value?: unknown }) {
    if (props.index !== lastIndex || typeof props.value !== 'number') return null
    const x = Number(props.x) + 8
    const y = Number(props.y) + nudge
    return (
      <g>
        <line x1={x} x2={x + 10} y1={y} y2={y} stroke={color} strokeWidth={2} />
        <text className="private" x={x + 14} y={y + 4} fontSize={12} fontWeight={600} fill="var(--text)">
          {text(props.value)}
        </text>
      </g>
    )
  }
}

type Dates = { from: string; to: string }
type Props = { forecast: Forecast; focus: Dates | null }

/** The balance chart: the actual balance (up to a year back), then the rules and Chronos-2
 *  forecasts with their 80% ranges. Signed in, the big payments and the lowest point are named on
 *  the chart. It opens on the last 30 days and the forecast. As in most charting tools, scrolling
 *  or pinching over the plot zooms around the pointer, dragging or swiping sideways pans, and
 *  double-click or the Reset button goes back to the opening view. `focus` moves it to given dates. */
const ForecastChart = ({ forecast, focus }: Props) => {
  const allRows = useMemo(() => fullRows(forecast), [forecast])
  const rowsByX = useMemo(() => new Map(allRows.map((r) => [r.x, r])), [allRows])
  const first = allRows[0].x
  const end = allRows[allRows.length - 1].x
  const opening = useMemo(() => clampView([-HISTORY_SHOWN, end], first, end), [first, end])
  const [wanted, setView] = useState<[number, number]>(opening)
  useEffect(() => setView(opening), [opening]) // new data: back to the opening view
  // Clamped here too, so the render before that reset never draws an old view outside new data.
  const view = clampView(wanted, first, end)
  // The view can start and end part-way through a day: draw from the day before to the day after,
  // so the lines run right to the plot's edges.
  const rows = allRows.filter((r) => r.x >= Math.floor(view[0]) - 1 && r.x <= Math.ceil(view[1]) + 1)
  const inView = rows.filter((r) => r.x >= Math.floor(view[0]) && r.x <= Math.ceil(view[1]))
  const last = inView[inView.length - 1]
  const atEnd = view[1] >= end - 0.01
  const moved = Math.abs(view[0] - opening[0]) > 0.01 || Math.abs(view[1] - opening[1]) > 0.01
  const hasChronos = allRows[allRows.length - 1].chronos !== undefined

  // Panning and zooming. The view is [from, to] in days (fractions allowed, so movement is smooth);
  // a pixel is (to - from) over the plot's width (the chart less the y axis and right margin).
  // Updates are batched to one per animation frame.
  const plot = useRef<HTMLDivElement>(null)
  const viewRef = useRef(view) // the latest view, including a move not yet drawn
  const frame = useRef(0) // the pending animation frame, 0 if none
  if (!frame.current) viewRef.current = view
  const drag = useRef<{ px: number; from: [number, number] } | null>(null)
  const [narrow, setNarrow] = useState(false)
  const margin = narrow ? { ...MARGIN, right: NARROW_RIGHT } : MARGIN
  const plotWidth = () => {
    const width = plot.current?.clientWidth ?? 1
    return width - Y_AXIS_WIDTH - (width < NARROW ? NARROW_RIGHT : MARGIN.right)
  }

  useEffect(() => {
    const watch = new ResizeObserver(([entry]) => setNarrow(entry.contentRect.width < NARROW))
    watch.observe(plot.current!)
    return () => watch.disconnect()
  }, [])

  /** Move to a new view on the next animation frame. False if it's already there (say, fully
   *  zoomed out), so a wheel event can be left to scroll the page instead. */
  const moveTo = (next: [number, number]) => {
    const clamped = clampView(next, first, end)
    const [from, to] = viewRef.current
    if (Math.abs(clamped[0] - from) < 1e-6 && Math.abs(clamped[1] - to) < 1e-6) return false
    viewRef.current = clamped
    cancelAnimationFrame(frame.current)
    frame.current = requestAnimationFrame(() => {
      frame.current = 0
      setView(viewRef.current)
    })
    return true
  }
  useEffect(() => () => cancelAnimationFrame(frame.current), []) // unmounted: drop a pending move

  useEffect(() => {
    if (focus) moveTo([daysBetween(forecast.as_of, focus.from), daysBetween(forecast.as_of, focus.to)])
    // Only a new request moves the chart, not every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focus])

  useEffect(() => {
    const el = plot.current
    if (!el) return
    /** Scroll or pinch zooms around the pointer; a sideways swipe pans. When that changes
     *  nothing (zoomed fully out, or panned to an end), the page scrolls as usual. */
    const onWheel = (e: WheelEvent) => {
      const move = (next: [number, number]) => moveTo(next) && e.preventDefault()
      const [from, to] = viewRef.current
      const span = to - from
      const px = e.deltaMode === 1 ? 16 : 1 // some mice scroll in lines
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        const shift = ((e.deltaX * px) / plotWidth()) * span
        return move([from + shift, to + shift])
      }
      const at = from + ((e.clientX - el.getBoundingClientRect().left - Y_AXIS_WIDTH) / plotWidth()) * span
      const scale = Math.exp(e.deltaY * px * ZOOM_SPEED * (e.ctrlKey ? 4 : 1)) // pinches arrive as small ctrl+scrolls
      move([at - (at - from) * scale, at + (to - at) * scale])
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
    // moveTo and plotWidth read refs, so only the data's range matters here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [first, end])

  /** Start a drag: remember where it began. */
  const dragStart = (e: React.PointerEvent) => {
    if (e.button !== 0) return
    drag.current = { px: e.clientX, from: viewRef.current }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  /** Drag: the chart follows the pointer. */
  const dragMove = (e: React.PointerEvent) => {
    if (!drag.current) return
    const [from, to] = drag.current.from
    const shift = ((drag.current.px - e.clientX) / plotWidth()) * (to - from)
    moveTo([from + shift, to + shift])
  }
  const dragEnd = () => (drag.current = null)
  const markers = useMemo(() => paymentMarkers(forecast), [forecast])

  const fmt = dayFormats(forecast.currency, forecast.as_of)
  const tickDate = (x: number) =>
    new Date(Date.parse(forecast.as_of) + x * DAY_MS).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      timeZone: 'UTC',
    })
  const stale = daysFromToday(forecast.as_of, 0) < -1
  const xTicks = dateTicks(forecast.as_of, Math.ceil(view[0]), Math.floor(view[1]))
  const xTick = (x: number) => (x === 0 && stale ? '' : tickDate(x))

  // End labels: if the two lines finish within ~16px of each other, push them apart.
  const values = inView.flatMap((r) => [r.actual, r.rules, r.chronos, ...(r.rulesBand ?? []), ...(r.chronosBand ?? [])])
  const known = values.filter((v): v is number => v !== undefined)
  const pxPerUnit = (HEIGHT - 40) / (Math.max(...known) - Math.min(...known) || 1)
  const gapPx = hasChronos && last ? ((last.rules ?? 0) - (last.chronos ?? 0)) * pxPerUnit : 99
  const push = Math.abs(gapPx) < 16 ? (16 - Math.abs(gapPx)) / 2 : 0

  const lowest = { x: daysBetween(forecast.as_of, forecast.lowest.day), value: Number(forecast.lowest.balance) }
  const annotations = annotationRows(markers.filter((m) => m.big))
  const yTicks = niceTicks(forecast.goes_below_zero ? [...known, 0] : known)
  // One stable hover card per data load, so Recharts doesn't swap its content on every render.
  const card = useMemo(
    () => makeDayCard(rowsByX, markers, forecast.as_of, dayFormats(forecast.currency, forecast.as_of)),
    [forecast, rowsByX, markers],
  )

  /** A forecast's value on its last day, for the legend on a narrow screen. */
  const endValue = (line: 'rules' | 'chronos') => {
    const value = allRows[allRows.length - 1][line]
    return narrow && value !== undefined ? <strong className="private">{fmt.compact(value)}</strong> : null
  }

  return (
    <figure className="forecast">
      <figcaption className="forecast-legend">
        <span><i className="forecast-key" style={{ background: COLORS.actual }} />Actual</span>
        <span><i className="forecast-key" style={{ background: COLORS.rules }} />Rules{endValue('rules')}</span>
        {hasChronos ? <span><i className="forecast-key" style={{ background: COLORS.chronos }} />Chronos-2{endValue('chronos')}</span> : null}
        <span className="forecast-legend__note">Shaded: 80% range</span>
        {moved ? (
          <button type="button" className="forecast-reset" onClick={() => moveTo(opening)}>
            Reset view
          </button>
        ) : null}
      </figcaption>

      <ChartTable
        rows={allRows}
        asOf={forecast.as_of}
        currency={forecast.currency}
        from={Math.round(view[0])}
        to={Math.round(view[1])}
      />

      <div
        ref={plot}
        className="forecast-plot"
        onPointerDown={dragStart}
        onPointerMove={dragMove}
        onPointerUp={dragEnd}
        onPointerCancel={dragEnd}
        onDoubleClick={() => moveTo(opening)}
      >
        <ResponsiveContainer width="100%" height={HEIGHT}>
          <ComposedChart data={rows} margin={margin}>
            <defs>
              {/* Blur for hidden labels. CSS blur on SVG text is cut off at a tight box around the
                  text; this filter gets a wide region so the blur fades out softly. */}
              <filter id="private-blur" x="-30%" y="-150%" width="160%" height="400%">
                <feGaussianBlur stdDeviation="3.5" />
              </filter>
              <linearGradient id="actual-fade" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={COLORS.actual} stopOpacity={0.22} />
                <stop offset="100%" stopColor={COLORS.actual} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="var(--border)" strokeOpacity={0.6} />
            <XAxis
              dataKey="x"
              type="number"
              domain={view}
              allowDataOverflow
              ticks={xTicks}
              tickFormatter={xTick}
              stroke="var(--text-faint)"
              axisLine={false}
              tickLine={false}
              tickMargin={10}
              fontSize={12}
            />
            {/* Fit the data, not zero: a balance chart from £0 flattens every change. */}
            <YAxis
              domain={[yTicks[0], yTicks[yTicks.length - 1]]}
              ticks={yTicks}
              tick={{ className: 'private' }}
              tickFormatter={fmt.compact}
              stroke="var(--text-faint)"
              axisLine={false}
              tickLine={false}
              fontSize={12}
              width={Y_AXIS_WIDTH}
            />
            <Tooltip
              content={card}
              cursor={{ stroke: 'var(--border-strong)' }}
              position={{ y: 48 }}
              offset={16}
              isAnimationActive={false}
            />
            <ReferenceLine
              x={0}
              stroke="var(--border-strong)"
              strokeDasharray="4 4"
              label={{
                value: stale ? `Last sync · ${tickDate(0)}` : 'Today',
                position: 'insideBottomLeft',
                fill: 'var(--text-faint)',
                fontSize: 11,
              }}
            />
            {forecast.goes_below_zero ? (
              <ReferenceLine y={0} stroke="var(--text-muted)" label={{ value: '£0', position: 'insideTopLeft', fill: 'var(--text-muted)', fontSize: 11 }} />
            ) : null}
            {/* A list row being hovered marks its day here too. */}
            <Area dataKey="actual" stroke="none" fill="url(#actual-fade)" activeDot={false} baseValue="dataMin" isAnimationActive={false} />
            <Area dataKey="rulesBand" activeDot={false} stroke={COLORS.rules} strokeOpacity={0.3} strokeWidth={1} fill={COLORS.rules} fillOpacity={0.06} isAnimationActive={false} />
            {hasChronos ? (
              <Area dataKey="chronosBand" activeDot={false} stroke={COLORS.chronos} strokeOpacity={0.3} strokeWidth={1} fill={COLORS.chronos} fillOpacity={0.06} isAnimationActive={false} />
            ) : null}
            <Line
              dataKey="actual"
              stroke={COLORS.actual}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, stroke: 'var(--bg)', strokeWidth: 2 }}
              isAnimationActive={false}
            />
            <Line
              dataKey="rules"
              stroke={COLORS.rules}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, stroke: 'var(--bg)', strokeWidth: 2 }}
              isAnimationActive={false}
            >
              {atEnd && !narrow ? <LabelList content={endLabel(COLORS.rules, rows.length - 1, fmt.compact, gapPx >= 0 ? -push : push)} /> : null}
            </Line>
            {hasChronos ? (
              <Line
                dataKey="chronos"
                stroke={COLORS.chronos}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, stroke: 'var(--bg)', strokeWidth: 2 }}
                isAnimationActive={false}
              >
                {atEnd && !narrow ? <LabelList content={endLabel(COLORS.chronos, rows.length - 1, fmt.compact, gapPx >= 0 ? push : -push)} /> : null}
              </Line>
            ) : null}
            {/* The big payments, named in a strip above the plot (two rows when close together)
                with a faint guide down to their day. */}
            {annotations.map(({ marker: m, row }, i) => (
              <ReferenceLine
                key={i}
                x={m.x}
                stroke="var(--border-strong)"
                label={({ viewBox }) => <Annotation viewBox={viewBox} marker={m} row={row} />}
              />
            ))}
            <ReferenceDot
              x={lowest.x}
              y={lowest.value}
              r={4}
              fill={COLORS.rules}
              stroke="var(--bg)"
              strokeWidth={2}
              label={({ viewBox }) => {
                const { x, y } = viewBox as { x: number; y: number }
                return (
                  <text className="private" x={x - 6} y={y + 18} textAnchor="end" fontSize={12} fill="var(--text-muted)">
                    Low {fmt.compact(lowest.value)}
                  </text>
                )
              }}
              />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

    </figure>
  )
}

export default ForecastChart
