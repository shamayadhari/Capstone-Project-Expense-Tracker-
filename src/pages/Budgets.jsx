import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { setBudget } from '../store/expensesSlice'
import { CATEGORIES, DEFAULT_BUDGETS } from '../utils/categories'
import { groupByCategory } from '../utils/insights'

export default function Budgets() {
  const dispatch = useDispatch()
  const { items: expenses, budgets } = useSelector(s => s.expenses)
  const [editing, setEditing] = useState(null)
  const [editVal, setEditVal] = useState('')

  const thisMonth = new Date().toISOString().slice(0, 7)
  const thisMonthExp = expenses.filter(e => e.date.startsWith(thisMonth))
  const catSpend = groupByCategory(thisMonthExp)

  const totalBudget = Object.values(budgets).reduce((a, b) => a + b, 0)
  const totalSpent = Object.values(catSpend).reduce((a, b) => a + b, 0)
  const overallPct = totalBudget ? Math.min(100, (totalSpent / totalBudget) * 100) : 0

  const handleSave = (catId) => {
    const val = parseFloat(editVal)
    if (!isNaN(val) && val > 0) dispatch(setBudget({ category: catId, amount: val }))
    setEditing(null)
  }

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '2rem 1.5rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontFamily: "'Space Mono', monospace", fontSize: '2rem', fontWeight: 700 }}>Budgets</h1>
        <p style={{ color: 'var(--muted)', fontSize: '0.85rem', marginTop: 4 }}>Set monthly limits and track your spending</p>
      </div>

      {/* Overall Progress */}
      <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem', alignItems: 'flex-end' }}>
          <div>
            <div style={{ fontSize: '0.72rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 600 }}>Overall Budget</div>
            <div style={{ marginTop: 4 }}>
              <span className="mono" style={{ fontSize: '1.6rem', fontWeight: 700, color: overallPct > 90 ? 'var(--danger)' : overallPct > 70 ? 'var(--warning)' : 'var(--accent)' }}>
                ₹{totalSpent.toLocaleString('en-IN')}
              </span>
              <span style={{ color: 'var(--muted)', fontSize: '0.85rem' }}> / ₹{totalBudget.toLocaleString('en-IN')}</span>
            </div>
          </div>
          <div className="mono" style={{ fontSize: '2rem', fontWeight: 700, color: overallPct > 90 ? 'var(--danger)' : 'var(--muted)' }}>
            {overallPct.toFixed(0)}%
          </div>
        </div>
        <div style={{ height: 10, background: 'var(--bg2)', borderRadius: 999, overflow: 'hidden' }}>
          <div style={{
            height: '100%', borderRadius: 999,
            width: `${overallPct}%`,
            background: overallPct > 90 ? 'var(--danger)' : overallPct > 70 ? 'var(--warning)' : 'var(--accent)',
            transition: 'width 0.5s ease',
          }} />
        </div>
        <div style={{ marginTop: 8, fontSize: '0.75rem', color: 'var(--muted)' }}>
          ₹{Math.max(0, totalBudget - totalSpent).toLocaleString('en-IN')} remaining this month
        </div>
      </div>

      {/* Per Category */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
        {CATEGORIES.map(cat => {
          const budget = budgets[cat.id] || DEFAULT_BUDGETS[cat.id] || 2000
          const spent = catSpend[cat.id] || 0
          const pct = Math.min(100, (spent / budget) * 100)
          const remaining = Math.max(0, budget - spent)
          const isOver = spent > budget
          const isEdit = editing === cat.id

          const barColor = isOver ? 'var(--danger)' : pct > 80 ? 'var(--warning)' : cat.color

          return (
            <div key={cat.id} className="glass-card" style={{ padding: '1.25rem 1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem', marginBottom: '0.75rem' }}>
                <div style={{ width: 38, height: 38, borderRadius: 10, background: `${cat.color}22`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', flexShrink: 0 }}>
                  {cat.emoji}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{cat.label}</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--muted)', marginTop: 2 }}>
                    <span className="mono" style={{ color: isOver ? 'var(--danger)' : 'var(--text)' }}>₹{spent.toLocaleString('en-IN')}</span>
                    <span> / </span>
                    {isEdit ? (
                      <input
                        className="mono"
                        type="number"
                        value={editVal}
                        onChange={e => setEditVal(e.target.value)}
                        onBlur={() => handleSave(cat.id)}
                        onKeyDown={e => e.key === 'Enter' && handleSave(cat.id)}
                        autoFocus
                        style={{ background: 'var(--bg2)', border: '1px solid var(--accent2)', borderRadius: 6, padding: '1px 8px', color: 'var(--text)', width: 90, fontSize: '0.72rem' }}
                      />
                    ) : (
                      <span className="mono">₹{budget.toLocaleString('en-IN')}</span>
                    )}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {isOver && <span style={{ background: 'var(--danger)22', color: 'var(--danger)', padding: '2px 8px', borderRadius: 999, fontSize: '0.65rem', fontWeight: 700 }}>OVER</span>}
                  <button
                    onClick={() => { setEditing(cat.id); setEditVal(budget) }}
                    style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 7, padding: '4px 10px', color: 'var(--muted)', cursor: 'pointer', fontSize: '0.72rem', fontWeight: 600 }}
                  >
                    Edit
                  </button>
                </div>
              </div>

              {/* Progress Bar */}
              <div style={{ height: 7, background: 'var(--bg2)', borderRadius: 999, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${pct}%`, background: barColor, borderRadius: 999, transition: 'width 0.4s ease' }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 5, fontSize: '0.7rem', color: 'var(--muted)' }}>
                <span style={{ color: barColor }}>{pct.toFixed(0)}% used</span>
                <span>{isOver ? `₹${(spent - budget).toLocaleString('en-IN')} over` : `₹${remaining.toLocaleString('en-IN')} left`}</span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
