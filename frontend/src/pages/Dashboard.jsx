import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'

export default function Dashboard() {
    const { user, logout } = useAuth()
    const navigate = useNavigate()
    const [categories, setCategories] = useState([])

    useEffect(() => {
        api
            .get('/categories')
            .then((res) => setCategories(res.data))
            .catch(() => setCategories([]))
    }, [])

    const handleLogout = () => {
        logout()
        navigate('/login')
    }

    return (
        <div className="min-h-screen bg-slate-100 p-8">
            <div className="mx-auto max-w-3xl rounded-xl bg-white p-6 shadow">
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-bold text-slate-800">Welcome, {user.name}</h1>
                    <button
                        onClick={handleLogout}
                        className="rounded bg-slate-800 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"
                    >
                        Logout
                    </button>
                </div>
                <p className="mt-4 text-slate-600">
                    Token check: loaded {categories.length} categories from the backend.
                </p>
            </div>
        </div>
    )
}