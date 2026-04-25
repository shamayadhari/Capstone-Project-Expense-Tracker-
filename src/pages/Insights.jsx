import { useState, useMemo } from 'react'
import { useSelector } from 'react-redux'
import { getMonthlyTotals, groupByCategory } from '../utils/insights'
import { CATEGORIES, getCategoryById, DEFAULT_BUDGETS } from '../utils/categories'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, Legend,
} from 'recharts'

const tt = {
  contentStyle: { background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 10, fontFamily: 'Syne', fontSize: 12 },
}

export default function Insights() {
  const { items: expenses, budgets } = useSelector(s => s.expenses)
  const monthlyTotals = getMonthlyTotals(expenses)
  const thisMonth = new Date().toISOString().slice(0, 7)

  const allMonths = useMemo(() => {
    const set = new Set(expenses.map(e => e.date.slice(0, 7)))
    return [...set].sort().reverse()
  }, [expenses])

  const [selectedMonth, setSelectedMonth] = useState(thisMonth)

  const selectedExp = expenses.filter(e => e.date.startsWith(selectedMonth))
  const catSpend = groupByCategory(selectedExp)
  const formatMonth = (m) => new Date(m + '-01').toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })

  const budgetVsActual = CATEGORIES.filter(c => catSpend[c.id] || budgets[c.id]).map(c => ({
    name: c.emoji + ' ' + c.label.split(' ')[0],
    Budget: budgets[c.id] || 2000,
    Actual: catSpend[c.id] || 0,
  }))

  const momData = monthlyTotals.slice(-6).map((m, i, arr) => ({
    month: m.month,
    total: m.total,
    change: i > 0 ? m.total - arr[i - 1].total : 0,
  }))

  const totalSelected = selectedExp.reduce((s, e) => s + e.amount, 0)
  const overBudgetCats = budgetVsActual.filter(d => d.Actual > d.Budget).length

  // Build spending alerts
  const alerts = []
  CATEGORIES.forEach(cat => {
    const spent = catSpend[cat.id] || 0
    const budget = budgets[cat.id] || DEFAULT_BUDGETS[cat.id] || 2000
    const pct = Math.round(spent / budget * 100)
    if (spent > budget) {
      alerts.push({ icon: '🚨', title: `Overspent on ${cat.label}`, message: `You spent ₹${spent.toLocaleString('en-IN')} — ${pct}% of your ₹${budget.toLocaleString('en-IN')} budget. You're ₹${(spent - budget).toLocaleString('en-IN')} over.`, bg: '#ff3b5c18', border: '#ff3b5c44', color: '#ff3b5c' })
    } else if (spent > budget * 0.8) {
      alerts.push({ icon: '⚠️', title: `Approaching limit: ${cat.label}`, message: `At ${pct}% of budget — only ₹${(budget - spent).toLocaleString('en-IN')} remaining.`, bg: '#ffb80018', border: '#ffb80044', color: '#ffb800' })
    }
  })
  const smallTxns = selectedExp.filter(e => e.amount < 200)
  if (smallTxns.length >= 5) {
    const smallTotal = smallTxns.reduce((s, e) => s + e.amount, 0)
    alerts.push({ icon: '💡', title: 'Small expenses adding up', message: `${smallTxns.length} transactions under ₹200 totaling ₹${smallTotal.toLocaleString('en-IN')} this month. Micro-spends can sneak up on you!`, bg: '#00b4d818', border: '#00b4d844', color: '#00b4d8' })
  }
  const goodCats = CATEGORIES.filter(cat => {
    const spent = catSpend[cat.id] || 0
    const budget = budgets[cat.id] || DEFAULT_BUDGETS[cat.id] || 2000
    return spent > 0 && spent < budget * 0.5
  })
  if (goodCats.length > 0) {
    alerts.push({ icon: '✅', title: 'Great budgeting!', message: `Well within budget for ${goodCats.map(c => c.label).join(', ')}. Keep it up!`, bg: '#00e5a018', border: '#00e5a044', color: '#00e5a0' })
  }

  return (
    <div style={{ maxWidth: 1280, margin: '0 auto', padding: '2rem 1.5rem' }}>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontFamily: "'Space Mono', monospace", fontSize: '2rem', fontWeight: 700 }}>Insights</h1>
          <p style={{ color: 'var(--muted)', fontSize: '0.85rem', marginTop: 4 }}>Spending analysis and month-over-month breakdown</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Viewing:</span>
          <select value={selectedMonth} onChange={e => setSelectedMonth(e.target.value)}
            style={{ background: 'var(--bg2)', border: '1px solid var(--accent2)', color: 'var(--text)', borderRadius: 10, padding: '8px 14px', fontSize: '0.88rem', fontFamily: 'Syne, sans-serif', fontWeight: 600, cursor: 'pointer', outline: 'none' }}>
            {allMonths.length === 0 && <option value={thisMonth}>{formatMonth(thisMonth)}</option>}
            {allMonths.map(m => <option key={m} value={m}>{formatMonth(m)} {m === thisMonth ? '(Current)' : ''}</option>)}
          </select>
        </div>
      </div>

      {/* Past month notice */}
      {selectedMonth !== thisMonth && (
        <div style={{ background: 'var(--accent2)18', border: '1px solid var(--accent2)44', borderRadius: 10, padding: '0.65rem 1.25rem', marginBottom: '1.25rem', fontSize: '0.82rem', color: 'var(--accent2)', display: 'flex', alignItems: 'center', gap: 8 }}>
          📅 Showing data for <strong>&nbsp;{formatMonth(selectedMonth)}</strong>
        </div>
      )}

      {/* Quick summary pills */}
      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
        {[
          { label: 'Total Spent', value: `₹${totalSelected.toLocaleString('en-IN')}`, color: 'var(--accent)' },
          { label: 'Transactions', value: selectedExp.length, color: 'var(--accent2)' },
          { label: 'Over Budget', value: `${overBudgetCats} categories`, color: overBudgetCats > 0 ? 'var(--danger)' : 'var(--accent)' },
          { label: 'Alerts', value: alerts.length, color: alerts.some(a => a.icon === '🚨') ? 'var(--danger)' : 'var(--warning)' },
        ].map(s => (
          <div key={s.label} className="glass-card" style={{ padding: '0.875rem 1.25rem' }}>
            <div style={{ fontSize: '0.68rem', color: 'var(--muted)', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.08em' }}>{s.label}</div>
            <div className="mono" style={{ fontSize: '1.2rem', fontWeight: 700, color: s.color, marginTop: 2 }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Budget vs Actual */}
      <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '1.25rem' }}>
        <div style={{ marginBottom: '1.25rem' }}>
          <h3 style={{ fontWeight: 700, fontSize: '0.95rem' }}>Budget vs Actual — {formatMonth(selectedMonth)}</h3>
          <p style={{ color: 'var(--muted)', fontSize: '0.78rem', marginTop: 3 }}>How your spending compares to your budgets. <span style={{ color: 'var(--danger)', fontWeight: 600 }}>Red = over budget.</span></p>
        </div>
        {budgetVsActual.length > 0 ? (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={budgetVsActual} barGap={4}>
              <XAxis dataKey="name" tick={{ fill: 'var(--muted)', fontSize: 11 }} />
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
        ) : (
          <div style={{ height: 280, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--muted)', fontSize: '0.85rem' }}>
            No expenses for {formatMonth(selectedMonth)}. Try another month!
          </div>
        )}
      </div>

      {/* Month-over-Month Change */}
      <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '1.25rem' }}>
        <h3 style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '1.25rem' }}>Month-over-Month Change</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {momData.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--muted)', fontSize: '0.85rem' }}>Add expenses across multiple months to see trends!</div>
          ) : momData.map((m, i) => (
            <div key={m.month} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.875rem 1.25rem', background: 'var(--bg2)', borderRadius: 12 }}>
              <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>{m.month}</span>
              <span className="mono" style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text)' }}>₹{m.total.toLocaleString('en-IN')}</span>
              {i > 0 ? (
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: m.change > 0 ? 'var(--danger)' : 'var(--accent)', background: m.change > 0 ? 'var(--danger)15' : 'var(--accent)15', padding: '3px 12px', borderRadius: 999 }}>
                  {m.change > 0 ? '▲' : '▼'} ₹{Math.abs(m.change).toLocaleString('en-IN')}
                </span>
              ) : (
                <span style={{ fontSize: '0.75rem', color: 'var(--muted)', padding: '3px 12px' }}>—</span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Spending Alerts */}
      <div className="glass-card" style={{ padding: '1.5rem' }}>
        <h3 style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
          🔍 Spending Alerts
          {alerts.length > 0 && (
            <span style={{ background: alerts.some(a => a.icon === '🚨') ? 'var(--danger)' : 'var(--warning)', color: 'white', fontSize: '0.65rem', padding: '2px 8px', borderRadius: 999, fontWeight: 700 }}>
              {alerts.length} alert{alerts.length > 1 ? 's' : ''}
            </span>
          )}
        </h3>
        {alerts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--muted)', fontSize: '0.85rem' }}>
            <div style={{ fontSize: '2rem', marginBottom: 8 }}>🎯</div>
            No alerts for {formatMonth(selectedMonth)}. Looking good!
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {alerts.map((a, i) => (
              <div key={i} style={{ background: a.bg, border: `1px solid ${a.border}`, borderRadius: 12, padding: '0.875rem 1.25rem', display: 'flex', gap: '0.875rem', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '1.25rem', flexShrink: 0 }}>{a.icon}</span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.88rem', color: a.color, marginBottom: 3 }}>{a.title}</div>
                  <div style={{ color: 'var(--muted)', fontSize: '0.8rem', lineHeight: 1.6 }}>{a.message}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  )
}