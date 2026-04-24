import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.email || !form.password) { setError('All fields required'); return }
    const res = login(form.email, form.password)
    if (res.success) navigate('/')
    else setError(res.message)
  }

  return (
    <div style={{ minHeight: '88vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
      <div className="glass-card fade-up" style={{ width: '100%', maxWidth: 420, padding: '2.5rem' }}>
        <div style={{ marginBottom: '2rem' }}>
          <div style={{ fontFamily: "'Space Mono', monospace", fontSize: '0.75rem', color: 'var(--accent)', letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 8 }}>Welcome back</div>
          <h1 style={{ fontFamily: "'Space Mono', monospace", fontSize: '2rem', fontWeight: 700, lineHeight: 1.1 }}>Sign in to<br /><span style={{ color: 'var(--accent2)' }}>SpendWise</span></h1>
        </div>

        {error && <div style={{ background: '#2a0a0f', border: '1px solid var(--danger)', borderRadius: 8, padding: '0.65rem 1rem', color: 'var(--danger)', fontSize: '0.82rem', marginBottom: '1.25rem' }}>{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label className="label">Email</label>
            <input className="input" type="email" placeholder="you@example.com" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
          </div>
          <div>
            <label className="label">Password</label>
            <input className="input" type="password" placeholder="••••••••" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} />
          </div>
          <button type="submit" className="btn btn-accent" style={{ width: '100%', padding: '0.75rem', marginTop: 4 }}>Sign In →</button>
        </form>

        <p style={{ textAlign: 'center', color: 'var(--muted)', fontSize: '0.82rem', marginTop: '1.5rem' }}>
          No account?{' '}
          <Link to="/signup" style={{ color: 'var(--accent2)', textDecoration: 'none', fontWeight: 700 }}>Create one free</Link>
        </p>

        <div style={{ marginTop: '1.5rem', padding: '0.75rem 1rem', background: 'var(--bg2)', borderRadius: 10, fontSize: '0.72rem', color: 'var(--muted)' }}>
          💡 <strong style={{ color: 'var(--text)' }}>Demo:</strong> Sign up with any email to get started with sample data already loaded.
        </div>
      </div>
    </div>
  )
}
