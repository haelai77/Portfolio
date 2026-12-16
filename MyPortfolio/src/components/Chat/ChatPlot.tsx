import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { ChatChart } from '@utils/chat'

const COLOR = '#8b7cff' // validated on the dark card with the forecast's colours
const number = (v: number) => v.toLocaleString('en-GB', { maximumFractionDigits: 2 })
const compact = (v: number) => v.toLocaleString('en-GB', { notation: 'compact' })

/** A small bar or line chart of one series, drawn inside a chat answer. */
const ChatPlot = ({ kind, title, points }: ChatChart) => {
  const Chart = kind === 'bar' ? BarChart : LineChart
  return (
    <figure className="chat-plot">
      <figcaption>{title}</figcaption>
      <ResponsiveContainer width="100%" height={200}>
        <Chart data={points} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis dataKey="x" stroke="var(--text-faint)" axisLine={false} tickLine={false} fontSize={11} minTickGap={12} />
          <YAxis stroke="var(--text-faint)" axisLine={false} tickLine={false} fontSize={11} width={44} tickFormatter={compact} />
          <Tooltip
            formatter={(v) => [number(Number(v)), null]}
            separator=""
            cursor={kind === 'bar' ? { fill: 'var(--surface-2)' } : { stroke: 'var(--border-strong)' }}
            contentStyle={{ background: 'var(--bg)', border: '1px solid var(--border-strong)', borderRadius: 8, fontSize: 12 }}
            itemStyle={{ color: 'var(--text)' }}
            isAnimationActive={false}
          />
          {kind === 'bar' ? (
            <Bar dataKey="y" fill={COLOR} radius={[4, 4, 0, 0]} maxBarSize={36} isAnimationActive={false} />
          ) : (
            <Line dataKey="y" stroke={COLOR} strokeWidth={2} dot={false} isAnimationActive={false} />
          )}
        </Chart>
      </ResponsiveContainer>
    </figure>
  )
}

export default ChatPlot
