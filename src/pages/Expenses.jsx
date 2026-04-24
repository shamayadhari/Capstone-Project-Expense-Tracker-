import { useState, useMemo } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { addExpense, deleteExpense, setFilterMonth, setFilterCategory, setSortBy } from '../store/expensesSlice'
import { CATEGORIES, getCategoryById, autoSuggestCategory } from '../utils/categories'

export default function Expenses() {
  const dispatch = useDispatch()
  const { items, filterMonth, filterCategory, sortBy } = useSelector(s => s.expenses)

  const [form, setForm] = useState({ description: '', amount: '', category: '', date: new Date().toISOString().split('T')[0] })
  const [suggestedCat, setSuggestedCat] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [error, setError] = useState('')

  const handleDescChange = (e) => {
    const val = e.target.value
    setForm(f => ({ ...f, description: val }))
    if (val.length > 2) setSuggestedCat(autoSuggestCategory(val))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.description || !form.amount || !form.date) { setError('Please fill all fields'); return }
    if (isNaN(form.amount) || +form.amount <= 0) { setError('Enter a valid amount'); return }
    dispatch(addExpense({ ...form, amount: +form.amount, category: form.category || suggestedCat || 'other' }))
    setForm({ description: '', amount: '', category: '', date: new Date().toISOString().split('T')[0] })
    setSuggestedCat('')
    setError('')
    setShowForm(false)
  }

  const months = useMemo(() => {
    const set = new Set(items.map(e => e.date.slice(0, 7)))
    return [...set].sort().reverse()
  }, [items])

  const filtered = useMemo(() => {
    let list = [...items]
    if (filterMonth) list = list.filter(e => e.date.startsWith(filterMonth))
    if (filterCategory) list = list.filter(e => e.category === filterCategory)
    if (sortBy === 'date-desc') list.sort((a, b) => b.date.localeCompare(a.date))
    else if (sortBy === 'date-asc') list.sort((a, b) => a.date.localeCompare(b.date))
    else if (sortBy === 'amount-desc') list.sort((a, b) => b.amount - a.amount)
    else if (sortBy === 'amount-asc') list.sort((a, b) => a.amount - b.amount)
    return list
  }, [items, filterMonth, filterCategory, sortBy])

  const total = filtered.reduce((s, e) => s + e.amount, 0)

  const sel = { background: 'var(--bg2)', border: '1px solid var(--border)', color: 'var(--text)', borderRadius: 8, padding: '6px 10px', fontSize: '0.82rem', cursor: 'pointer', outline: 'none' }

  return (
    <div style={{ maxWidth: 1280, margin: '0 auto', padding: '2rem 1.5rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontFamily: "'Space Mono', monospace", fontSize: '2rem', fontWeight: 700 }}>Expenses</h1>
          <p style={{ color: 'var(--muted)', fontSize: '0.85rem', marginTop: 4 }}>{filtered.length} transactions · Total: <span className="mono" style={{ color: 'var(--accent)' }}>₹{total.toLocaleString('en-IN')}</span></p>
        </div>
        <button className="btn btn-accent" onClick={() => setShowForm(v => !v)}>
          {showForm ? '✕ Cancel' : '+ Add Expense'}
        </button>
      </div>

      {/* Add Form */}
      {showForm && (
        <div className="glass-card fade-up" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
          <h3 style={{ fontWeight: 700, marginBottom: '1.25rem', fontSize: '0.95rem' }}>New Expense</h3>
          {error && <div style={{ background: '#2a0a0f', border: '1px solid var(--danger)', borderRadius: 8, padding: '0.6rem 1rem', color: 'var(--danger)', fontSize: '0.82rem', marginBottom: '1rem' }}>{error}</div>}
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
              <div>
                <label className="label">Description</label>
                <input className="input" placeholder="e.g. Zomato order" value={form.description} onChange={handleDescChange} />
                {suggestedCat && !form.category && (
                  <div style={{ marginTop: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontSize: '0.7rem', color: 'var(--muted)' }}>🧠 Suggested:</span>
                    <button type="button" onClick={() => setForm(f => ({ ...f, category: suggestedCat }))}
                      style={{ background: 'var(--accent2)22', border: '1px solid var(--accent2)', borderRadius: 6, padding: '2px 10px', color: 'var(--accent2)', fontSize: '0.72rem', cursor: 'pointer', fontWeight: 600 }}>
                      {getCategoryById(suggestedCat).emoji} {getCategoryById(suggestedCat).label}
                    </button>
                  </div>
                )}
              </div>
              <div>
                <label className="label">Amount (₹)</label>
                <input className="input mono" type="number" placeholder="0.00" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} />
              </div>
              <div>
                <label className="label">Category</label>
                <select className="input" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                  <option value="">Auto-detect</option>
                  {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.emoji} {c.label}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Date</label>
                <input className="input" type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
              </div>
            </div>
            <button type="submit" className="btn btn-accent">Add Expense</button>
          </form>
        </div>
      )}

      {/* Filters */}
      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.25rem', alignItems: 'center' }}>
        <select style={sel} value={filterMonth} onChange={e => dispatch(setFilterMonth(e.target.value))}>
          <option value="">All Months</option>
          {months.map(m => <option key={m} value={m}>{new Date(m + '-01').toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</option>)}
        </select>
        <select style={sel} value={filterCategory} onChange={e => dispatch(setFilterCategory(e.target.value))}>
          <option value="">All Categories</option>
          {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.emoji} {c.label}</option>)}
        </select>
        <select style={sel} value={sortBy} onChange={e => dispatch(setSortBy(e.target.value))}>
          <option value="date-desc">Newest First</option>
          <option value="date-asc">Oldest First</option>
          <option value="amount-desc">Highest Amount</option>
          <option value="amount-asc">Lowest Amount</option>
        </select>
      </div>

      {/* Expense List */}
      <div className="glass-card" style={{ overflow: 'hidden' }}>
        {filtered.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--muted)' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>📭</div>
            <p>No expenses found. Add your first one!</p>
          </div>
        ) : (
          filtered.map((e, i) => {
            const cat = getCategoryById(e.category)
            return (
              <div key={e.id} style={{
                display: 'flex', alignItems: 'center', gap: '1rem',
                padding: '0.9rem 1.25rem',
                borderBottom: i < filtered.length - 1 ? '1px solid var(--border)' : 'none',
                transition: 'background 0.15s',
              }}
                onMouseEnter={el => el.currentTarget.style.background = 'var(--bg2)'}
                onMouseLeave={el => el.currentTarget.style.background = 'transparent'}
              >
                <div style={{ width: 40, height: 40, borderRadius: 10, background: `${cat.color}22`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', flexShrink: 0 }}>
                  {cat.emoji}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>{e.description}</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--muted)', marginTop: 2 }}>
                    <span style={{ background: `${cat.color}22`, color: cat.color, padding: '1px 8px', borderRadius: 999, fontSize: '0.65rem', fontWeight: 700 }}>{cat.label}</span>
                    <span style={{ marginLeft: 8 }}>{new Date(e.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                  </div>
                </div>
                <div className="mono" style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--danger)', marginRight: 12 }}>
                  -₹{e.amount.toLocaleString('en-IN')}
                </div>
                <button onClick={() => dispatch(deleteExpense(e.id))}
                  style={{ background: 'transparent', border: 'none', color: 'var(--muted)', cursor: 'pointer', fontSize: '1rem', padding: '4px', borderRadius: 6, transition: 'color 0.15s' }}
                  onMouseEnter={el => el.currentTarget.style.color = 'var(--danger)'}
                  onMouseLeave={el => el.currentTarget.style.color = 'var(--muted)'}
                >
                  ✕
                </button>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
