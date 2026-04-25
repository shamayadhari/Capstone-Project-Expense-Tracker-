import { useSelector } from 'react-redux'
import { useAuth } from '../context/AuthContext'
import { getMonthlyTotals, groupByCategory, predictNextMonth } from '../utils/insights'
import { getCategoryById, CATEGORIES } from '../utils/categories'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, CartesianGrid, Legend,
} from 'recharts'

const C = ['#7c5cff','#00e5a0','#ff5c7c','#ffb800','#00b4d8','#ff8c42','#5e60ce','#48cae4','#e76f51','#adb5bd']

const tt = {
  contentStyle: { background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 10, fontFamily: 'Syne', fontSize: 12 },
  labelStyle: { color: 'var(--muted)' },
}

export default function Dashboard() {
  const { user } = useAuth()
  const { items: expenses, budgets } = useSelector(s => s.expenses)

  const thisMonth = new Date().toISOString().slice(0, 7)
  const thisMonthExp = expenses.filter(e => e.date.startsWith(thisMonth))
  const totalThisMonth = thisMonthExp.reduce((s, e) => s + e.amount, 0)

  const lastMonth = new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().slice(0, 7)
  const lastMonthExp = expenses.filter(e => e.date.startsWith(lastMonth))
  const totalLastMonth = lastMonthExp.reduce((s, e) => s + e.amount, 0)

  const monthlyTotals = getMonthlyTotals(expenses)
  const catData = Object.entries(groupByCategory(thisMonthExp)).map(([cat, amt]) => ({
    name: getCategoryById(cat).label,
    value: amt,
    emoji: getCategoryById(cat).emoji,
    color: getCategoryById(cat).color,
  }))

  const prediction = predictNextMonth(expenses)
  const changeVsLast = totalLastMonth ? (((totalThisMonth - totalLastMonth) / totalLastMonth) * 100).toFixed(1) : 0

  const statCard = (label, value, sub, color = 'var(--accent)') => (
    <div className="glass-card" style={{ padding: '1.25rem 1.5rem', flex: 1, minWidth: 160 }}>
      <div style={{ fontSize: '0.7rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8, fontWeight: 600 }}>{label}</div>
      <div className="mono" style={{ fontSize: '1.8rem', fontWeight: 700, color, lineHeight: 1 }}>
        {value}
      </div>
      {sub && <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: 6 }}>{sub}</div>}
    </div>
  )

  return (
    <div style={{ maxWidth: 1280, margin: '0 auto', padding: '2rem 1.5rem' }}>
      {/* Header */}
      <div style={{ marginBottom: '2rem' }} className="fade-up">
        <h1 style={{ fontFamily: "'Space Mono', monospace", fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', fontWeight: 700, letterSpacing: '-0.03em' }}>
          Hey, <span style={{ color: 'var(--accent)' }}>{user?.name?.split(' ')[0]}</span> 👋
        </h1>
        <p style={{ color: 'var(--muted)', marginTop: 4, fontSize: '0.9rem' }}>Here's your financial snapshot for {new Date().toLocaleString('en-IN', { month: 'long', year: 'numeric' })}</p>
      </div>

      {/* Stat Cards */}
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '2rem' }} className="fade-up">
        {statCard('This Month', `₹${totalThisMonth.toLocaleString('en-IN')}`, `${changeVsLast > 0 ? '▲' : '▼'} ${Math.abs(changeVsLast)}% vs last month`, changeVsLast > 5 ? 'var(--danger)' : 'var(--accent)')}
        {statCard('Transactions', thisMonthExp.length, `${expenses.length} total all time`)}
        {statCard('Daily Avg', `₹${Math.round(totalThisMonth / new Date().getDate()).toLocaleString('en-IN')}`, 'Based on current month')}
        {prediction && statCard('Next Month Est.', `₹${prediction.predicted.toLocaleString('en-IN')}`, `Trend: ${prediction.trend === 'up' ? '▲' : '▼'} ${Math.abs(prediction.change)}%`, prediction.trend === 'up' ? 'var(--warning)' : 'var(--success)')}
      </div>

      {/* Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.25rem', marginBottom: '1.25rem' }}>

        {/* Monthly Trend */}
        <div className="glass-card" style={{ padding: '1.5rem', gridColumn: 'span 2' }}>
          <div style={{ marginBottom: '1rem' }}>
            <h3 style={{ fontWeight: 700, fontSize: '0.95rem' }}>Monthly Spending Trend</h3>
            <p style={{ color: 'var(--muted)', fontSize: '0.78rem', marginTop: 2 }}>Your expense history over time</p>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={monthlyTotals}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="month" tick={{ fill: 'var(--muted)', fontSize: 11 }} />
              <YAxis tick={{ fill: 'var(--muted)', fontSize: 11 }} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
              <Tooltip {...tt} formatter={v => [`₹${v.toLocaleString('en-IN')}`, 'Spent']} />
              <Line type="monotone" dataKey="total" stroke="var(--accent2)" strokeWidth={2.5} dot={{ fill: 'var(--accent2)', r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Category Pie */}
        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <div style={{ marginBottom: '1rem' }}>
            <h3 style={{ fontWeight: 700, fontSize: '0.95rem' }}>Spending by Category</h3>
            <p style={{ color: 'var(--muted)', fontSize: '0.78rem', marginTop: 2 }}>This month's breakdown</p>
          </div>
          {catData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={catData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} paddingAngle={3}>
                  {catData.map((entry, i) => <Cell key={i} fill={entry.color || C[i % C.length]} />)}
                </Pie>
                <Tooltip {...tt} formatter={v => [`₹${v.toLocaleString('en-IN')}`]} />
                <Legend wrapperStyle={{ fontSize: 11, color: 'var(--muted)' }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--muted)', fontSize: '0.85rem' }}>
              No expenses this month yet
            </div>
          )}
        </div>

        {/* Budget vs Actual */}
        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <div style={{ marginBottom: '1rem' }}>
            <h3 style={{ fontWeight: 700, fontSize: '0.95rem' }}>Budget vs Actual</h3>
            <p style={{ color: 'var(--muted)', fontSize: '0.78rem', marginTop: 2 }}>This month's spending vs your limits</p>
          </div>
          {(() => {
            const catSpend = groupByCategory(thisMonthExp)
            const budgetVsActual = CATEGORIES.filter(c => catSpend[c.id] || budgets[c.id]).map(c => ({
              name: c.emoji + ' ' + c.label.split(' ')[0],
              Budget: budgets[c.id] || 2000,
              Actual: catSpend[c.id] || 0,
            }))
            return budgetVsActual.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={budgetVsActual} barGap={3}>
                  <XAxis dataKey="name" tick={{ fill: 'var(--muted)', fontSize: 9 }} />
                  <YAxis tick={{ fill: 'var(--muted)', fontSize: 9 }} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
                  <Tooltip {...tt} formatter={v => `₹${v.toLocaleString('en-IN')}`} />
                  <Legend wrapperStyle={{ fontSize: 10, color: 'var(--muted)' }} />
                  <Bar dataKey="Budget" fill="#7c5cff44" stroke="#7c5cff" strokeWidth={1} radius={[4,4,0,0]} />
                  <Bar dataKey="Actual" radius={[4,4,0,0]}>
                    {budgetVsActual.map((entry, i) => (
                      <Cell key={i} fill={entry.Actual > entry.Budget ? 'var(--danger)' : 'var(--accent)'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--muted)', fontSize: '0.85rem' }}>
                No expenses this month yet
              </div>
            )
          })()}
        </div>
      </div>

      {/* Recent Expenses */}
      <div className="glass-card" style={{ padding: '1.5rem' }}>
        <h3 style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '1rem' }}>Recent Transactions</h3>
        {expenses.slice(0, 6).map(e => {
          const cat = getCategoryById(e.category)
          return (
            <div key={e.id} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.75rem 0', borderBottom: '1px solid var(--border)' }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: `${cat.color}22`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', flexShrink: 0 }}>
                {cat.emoji}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>{e.description}</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--muted)', marginTop: 2 }}>{cat.label} · {new Date(e.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</div>
              </div>
              <div className="mono" style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--danger)' }}>
                -₹{e.amount.toLocaleString('en-IN')}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}