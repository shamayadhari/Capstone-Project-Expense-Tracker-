import { useSelector } from 'react-redux'
import { generateInsights, predictNextMonth, getMonthlyTotals, groupByCategory } from '../utils/insights'
import { CATEGORIES, getCategoryById } from '../utils/categories'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, Legend,
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
} from 'recharts'

const tt = {
  contentStyle: { background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 10, fontFamily: 'Syne', fontSize: 12 },
}

const INSIGHT_COLORS = {
  danger:  { bg: '#ff3b5c18', border: '#ff3b5c44', icon: '#ff3b5c' },
  warning: { bg: '#ffb80018', border: '#ffb80044', icon: '#ffb800' },
  success: { bg: '#00e5a018', border: '#00e5a044', icon: '#00e5a0' },
  info:    { bg: '#7c5cff18', border: '#7c5cff44', icon: '#7c5cff' },
  tip:     { bg: '#00b4d818', border: '#00b4d844', icon: '#00b4d8' },
}

export default function Insights() {
  const { items: expenses, budgets } = useSelector(s => s.expenses)

  const insights = generateInsights(expenses, budgets)
  const prediction = predictNextMonth(expenses)
  const monthlyTotals = getMonthlyTotals(expenses)

  const thisMonth = new Date().toISOString().slice(0, 7)
  const thisMonthExp = expenses.filter(e => e.date.startsWith(thisMonth))
  const catSpend = groupByCategory(thisMonthExp)

  // Budget vs Actual data
  const budgetVsActual = CATEGORIES.filter(c => catSpend[c.id] || budgets[c.id]).map(c => ({
    name: c.emoji + ' ' + c.label.split(' ')[0],
    Budget: budgets[c.id] || 2000,
    Actual: catSpend[c.id] || 0,
  }))

  // Radar data: % of budget used per category
  const radarData = CATEGORIES.map(c => ({
    category: c.emoji + ' ' + c.label.split(' ')[0],
    pct: Math.min(150, budgets[c.id] ? Math.round((catSpend[c.id] || 0) / budgets[c.id] * 100) : 0),
  })).filter(d => d.pct > 0)

  // Month-over-month diff
  const momData = monthlyTotals.slice(-3).map((m, i, arr) => ({
    month: m.month,
    total: m.total,
    change: i > 0 ? m.total - arr[i - 1].total : 0,
  }))

  return (
    <div style={{ maxWidth: 1280, margin: '0 auto', padding: '2rem 1.5rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontFamily: "'Space Mono', monospace", fontSize: '2rem', fontWeight: 700 }}>
          Smart Insights <span style={{ color: 'var(--accent2)', fontSize: '0.7rem', fontFamily: 'Syne', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', border: '1px solid var(--accent2)', borderRadius: 6, padding: '2px 8px', marginLeft: 8 }}>AI</span>
        </h1>
        <p style={{ color: 'var(--muted)', fontSize: '0.85rem', marginTop: 4 }}>Rule-based analysis of your spending patterns</p>
      </div>

      {/* Insight Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '2rem' }}>
        {insights.map((ins, i) => {
          const colors = INSIGHT_COLORS[ins.type] || INSIGHT_COLORS.info
          return (
            <div key={i} className="insight-card fade-up" style={{ background: colors.bg, borderColor: colors.border, animationDelay: `${i * 0.06}s` }}>
              <div style={{ fontSize: '1.4rem', flexShrink: 0 }}>{ins.icon}</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.9rem', color: colors.icon, marginBottom: 3 }}>{ins.title}</div>
                <div style={{ color: 'var(--muted)', fontSize: '0.82rem', lineHeight: 1.6 }}>{ins.message}</div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Prediction Card */}
      {prediction && (
        <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '2rem', flexWrap: 'wrap' }}>
          <div style={{ fontSize: '2.5rem' }}>🔮</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '0.72rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 600 }}>Next Month Prediction</div>
            <div style={{ marginTop: 4 }}>
              <span className="mono" style={{ fontSize: '2rem', fontWeight: 700, color: prediction.trend === 'up' ? 'var(--warning)' : 'var(--success)' }}>
                ₹{prediction.predicted.toLocaleString('en-IN')}
              </span>
            </div>
            <p style={{ color: 'var(--muted)', fontSize: '0.8rem', marginTop: 4 }}>
              Based on your last {monthlyTotals.length} months of data using linear regression.{' '}
              Your spending is trending <strong style={{ color: prediction.trend === 'up' ? 'var(--warning)' : 'var(--success)' }}>
                {prediction.trend === 'up' ? `▲ ${prediction.change}% higher` : `▼ ${Math.abs(prediction.change)}% lower`}
              </strong> than last month.
            </p>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '2.5rem', fontWeight: 800, fontFamily: 'Space Mono', color: prediction.trend === 'up' ? 'var(--warning)' : 'var(--success)' }}>
              {prediction.trend === 'up' ? '▲' : '▼'}{Math.abs(prediction.change)}%
            </div>
            <div style={{ color: 'var(--muted)', fontSize: '0.72rem' }}>vs last month</div>
          </div>
        </div>
      )}

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.25rem' }}>

        {/* Budget vs Actual */}
        <div className="glass-card" style={{ padding: '1.5rem', gridColumn: 'span 2' }}>
          <h3 style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: 4 }}>Budget vs Actual — This Month</h3>
          <p style={{ color: 'var(--muted)', fontSize: '0.78rem', marginBottom: '1.25rem' }}>How your actual spending compares to your set budgets</p>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={budgetVsActual} barGap={4}>
              <XAxis dataKey="name" tick={{ fill: 'var(--muted)', fontSize: 10 }} />
              <YAxis tick={{ fill: 'var(--muted)', fontSize: 10 }} tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} />
              <Tooltip {...tt} formatter={v => `₹${v.toLocaleString('en-IN')}`} />
              <Legend wrapperStyle={{ fontSize: 11, color: 'var(--muted)' }} />
              <Bar dataKey="Budget" fill="#7c5cff44" stroke="#7c5cff" strokeWidth={1} radius={[4, 4, 0, 0]} />
              <Bar dataKey="Actual" radius={[4, 4, 0, 0]}>
                {budgetVsActual.map((entry, i) => (
                  <Cell key={i} fill={entry.Actual > entry.Budget ? 'var(--danger)' : 'var(--accent)'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Radar chart */}
        {radarData.length >= 3 && (
          <div className="glass-card" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: 4 }}>Budget Usage Radar</h3>
            <p style={{ color: 'var(--muted)', fontSize: '0.78rem', marginBottom: '1rem' }}>% of budget used per category</p>
            <ResponsiveContainer width="100%" height={240}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="var(--border)" />
                <PolarAngleAxis dataKey="category" tick={{ fill: 'var(--muted)', fontSize: 10 }} />
                <Radar name="% Used" dataKey="pct" stroke="var(--accent2)" fill="var(--accent2)" fillOpacity={0.25} />
                <Tooltip {...tt} formatter={v => [`${v}%`, 'Budget Used']} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Month-over-month change */}
        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '1rem' }}>Month-over-Month Change</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {momData.map((m, i) => (
              <div key={m.month} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 1rem', background: 'var(--bg2)', borderRadius: 10 }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{m.month}</span>
                <span className="mono" style={{ fontSize: '0.9rem', color: 'var(--text)' }}>₹{m.total.toLocaleString('en-IN')}</span>
                {i > 0 && (
                  <span style={{ fontSize: '0.78rem', fontWeight: 700, color: m.change > 0 ? 'var(--danger)' : 'var(--success)' }}>
                    {m.change > 0 ? '▲' : '▼'} ₹{Math.abs(m.change).toLocaleString('en-IN')}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  )
}
