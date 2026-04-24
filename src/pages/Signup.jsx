import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Signup() {
  const { signup } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [error, setError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.name || !form.email || !form.password) { setError('All fields required'); return }
    if (form.password !== form.confirm) { setError('Passwords do not match'); return }
    if (form.password.length < 6) { setError('Password must be at least 6 characters'); return }
    const res = signup(form.name, form.email, form.password)
    if (res.success) navigate('/')
    else setError(res.message)
  }

  return (
    <div style={{ minHeight: '88vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
      <div className="glass-card fade-up" style={{ width: '100%', maxWidth: 420, padding: '2.5rem' }}>
        <div style={{ marginBottom: '2rem' }}>
          <div style={{ fontFamily: "'Space Mono', monospace", fontSize: '0.75rem', color: 'var(--accent)', letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 8 }}>Get started free</div>
          <h1 style={{ fontFamily: "'Space Mono', monospace", fontSize: '2rem', fontWeight: 700, lineHeight: 1.1 }}>Create your<br /><span style={{ color: 'var(--accent2)' }}>account</span></h1>
        </div>

        {error && <div style={{ background: '#2a0a0f', border: '1px solid var(--danger)', borderRadius: 8, padding: '0.65rem 1rem', color: 'var(--danger)', fontSize: '0.82rem', marginBottom: '1.25rem' }}>{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {[
            { key: 'name', label: 'Full Name', type: 'text', placeholder: 'Rahul Sharma' },
            { key: 'email', label: 'Email', type: 'email', placeholder: 'you@example.com' },
            { key: 'password', label: 'Password', type: 'password', placeholder: 'Min. 6 characters' },
            { key: 'confirm', label: 'Confirm Password', type: 'password', placeholder: 'Repeat password' },
          ].map(f => (
            <div key={f.key}>
              <label className="label">{f.label}</label>
              <input className="input" type={f.type} placeholder={f.placeholder} value={form[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} />
            </div>
          ))}
          <button type="submit" className="btn btn-accent" style={{ width: '100%', padding: '0.75rem', marginTop: 4 }}>Create Account →</button>
        </form>

        <p style={{ textAlign: 'center', color: 'var(--muted)', fontSize: '0.82rem', marginTop: '1.5rem' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--accent2)', textDecoration: 'none', fontWeight: 700 }}>Sign in</Link>
        </p>
      </div>
    </div>
  )
}
