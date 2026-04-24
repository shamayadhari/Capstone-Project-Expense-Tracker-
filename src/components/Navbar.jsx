import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'

const NAV = [
  { to: '/', label: 'Dashboard', icon: '▦' },
  { to: '/expenses', label: 'Expenses', icon: '₹' },
  { to: '/budgets', label: 'Budgets', icon: '◎' },
  { to: '/insights', label: 'Insights', icon: '✦' },
]

export default function Navbar() {
  const { user, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const { pathname } = useLocation()
  const navigate = useNavigate()

  return (
    <nav style={{
      background: 'var(--bg2)',
      borderBottom: '1px solid var(--border)',
      position: 'sticky', top: 0, zIndex: 100,
    }}>
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 1.5rem', display: 'flex', alignItems: 'center', height: 60, gap: '2rem' }}>
        {/* Logo */}
        <Link to="/" style={{ textDecoration: 'none', flexShrink: 0 }}>
          <span style={{ fontFamily: "'Space Mono', monospace", fontSize: '1.1rem', fontWeight: 700, color: 'var(--accent)', letterSpacing: '-0.02em' }}>
            spend<span style={{ color: 'var(--accent2)' }}>wise</span>
            <span style={{ color: 'var(--muted)', fontSize: '0.65rem', marginLeft: 4 }}>AI</span>
          </span>
        </Link>

        {/* Nav links */}
        {user && (
          <div style={{ display: 'flex', gap: '0.25rem', flex: 1 }}>
            {NAV.map(({ to, label, icon }) => {
              const active = pathname === to
              return (
                <Link key={to} to={to} style={{ textDecoration: 'none' }}>
                  <div style={{
                    padding: '6px 14px', borderRadius: 8,
                    display: 'flex', alignItems: 'center', gap: 6,
                    background: active ? 'var(--bg3)' : 'transparent',
                    border: `1px solid ${active ? 'var(--accent2)' : 'transparent'}`,
                    color: active ? 'var(--text)' : 'var(--muted)',
                    fontSize: '0.82rem', fontWeight: active ? 700 : 500,
                    transition: 'all 0.15s ease', cursor: 'pointer',
                  }}>
                    <span style={{ fontSize: '0.7rem', color: active ? 'var(--accent2)' : 'inherit' }}>{icon}</span>
                    {label}
                  </div>
                </Link>
              )
            })}
          </div>
        )}

        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button onClick={toggleTheme} style={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 8, padding: '6px 10px', cursor: 'pointer', fontSize: '0.9rem' }}>
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>

          {user ? (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent2), var(--accent))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', fontWeight: 700, color: '#0a0a0f' }}>
                  {user.avatar}
                </div>
                <span style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>{user.name}</span>
              </div>
              <button className="btn btn-ghost" onClick={() => { logout(); navigate('/login') }} style={{ fontSize: '0.78rem', padding: '5px 12px' }}>
                Logout
              </button>
            </>
          ) : (
            <div style={{ display: 'flex', gap: 8 }}>
              <Link to="/login"><button className="btn btn-ghost" style={{ fontSize: '0.82rem', padding: '5px 14px' }}>Login</button></Link>
              <Link to="/signup"><button className="btn btn-accent" style={{ fontSize: '0.82rem', padding: '5px 14px' }}>Sign Up</button></Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}
