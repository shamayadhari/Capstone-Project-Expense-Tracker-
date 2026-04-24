import { createContext, useContext, useState } from 'react'

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const s = localStorage.getItem('sw-user')
    return s ? JSON.parse(s) : null
  })
  const [users, setUsers] = useState(() => {
    const s = localStorage.getItem('sw-users')
    return s ? JSON.parse(s) : []
  })

  const signup = (name, email, password) => {
    if (users.find(u => u.email === email)) return { success: false, message: 'Email already exists!' }
    const u = { id: Date.now(), name, email, password, avatar: name[0].toUpperCase() }
    const updated = [...users, u]
    setUsers(updated)
    localStorage.setItem('sw-users', JSON.stringify(updated))
    const { password: _, ...safe } = u
    setUser(safe)
    localStorage.setItem('sw-user', JSON.stringify(safe))
    return { success: true }
  }

  const login = (email, password) => {
    const found = users.find(u => u.email === email && u.password === password)
    if (!found) return { success: false, message: 'Invalid credentials!' }
    const { password: _, ...safe } = found
    setUser(safe)
    localStorage.setItem('sw-user', JSON.stringify(safe))
    return { success: true }
  }

  const logout = () => { setUser(null); localStorage.removeItem('sw-user') }

  return <AuthContext.Provider value={{ user, login, signup, logout }}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
