import { NavLink, useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext'

const linkClass = ({ isActive }) =>
    `rounded px-3 py-2 text-sm font-medium ${
        isActive ? 'bg-indigo-600 text-white' : 'text-slate-700 hover:bg-slate-200'
    }`

export default function Navbar() {
    const { user, logout } = useAuth()
    const navigate = useNavigate()

    const handleLogout = () => {
        logout()
        navigate('/login')
    }

    return (
        <nav className="bg-white shadow">
            <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
                <div className="flex items-center gap-2">
                    <span className="mr-4 text-lg font-bold text-indigo-600">Expense Tracker</span>
                    <NavLink to="/" end className={linkClass}>
                        Dashboard
                    </NavLink>
                    <NavLink to="/transactions" className={linkClass}>
                        Transactions
                    </NavLink>
                </div>
                <div className="flex items-center gap-3">
                    <span className="hidden text-sm text-slate-600 sm:block">{user.name}</span>
                    <button
                        onClick={handleLogout}
                        className="rounded bg-slate-800 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"
                    >
                        Logout
                    </button>
                </div>
            </div>
        </nav>
    )
}