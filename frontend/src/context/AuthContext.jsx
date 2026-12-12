import { createContext, useContext, useState } from 'react'
import api from '../api/axios'

const AuthContext = createContext(null)

function readStoredUser() {
    try {
        const raw = localStorage.getItem('user')
        return raw ? JSON.parse(raw) : null
    } catch {
        return null
    }
}

export function AuthProvider({ children }) {
    const [user, setUser] = useState(readStoredUser)

    const saveSession = (data) => {
        const profile = { name: data.name, email: data.email }
        localStorage.setItem('token', data.token)
        localStorage.setItem('user', JSON.stringify(profile))
        setUser(profile)
    }

    const login = async (email, password) => {
        const { data } = await api.post('/auth/login', { email, password })
        saveSession(data)
    }

    const register = async (name, email, password) => {
        const { data } = await api.post('/auth/register', { name, email, password })
        saveSession(data)
    }

    const logout = () => {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        setUser(null)
    }

    return (
        <AuthContext.Provider value={{ user, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
    return useContext(AuthContext)
}