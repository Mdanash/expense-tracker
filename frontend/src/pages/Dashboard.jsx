import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import api from '../api/axios'
import BudgetCard from '../components/BudgetCard'
import ExpensePieChart from '../components/ExpensePieChart'
import MonthPicker from '../components/MonthPicker'
import SummaryCards from '../components/SummaryCards'
import { useAuth } from '../context/AuthContext'
import { parseError } from '../utils/errors'

export default function Dashboard() {
    const { user, logout } = useAuth()
    const navigate = useNavigate()

    const today = new Date()
    const [month, setMonth] = useState(today.getMonth() + 1)
    const [year, setYear] = useState(today.getFullYear())
    const [summary, setSummary] = useState(null)
    const [budget, setBudget] = useState(null)
    const [error, setError] = useState('')
    const [reloadKey, setReloadKey] = useState(0)

    useEffect(() => {
        let cancelled = false

        Promise.all([
            api.get('/summary', { params: { month, year } }),
            api.get('/budgets/status', { params: { month, year } }),
        ])
            .then(([summaryRes, budgetRes]) => {
                if (cancelled) return
                setSummary(summaryRes.data)
                setBudget(budgetRes.data)
                setError('')
            })
            .catch((err) => {
                if (!cancelled) setError(parseError(err).message)
            })

        return () => {
            cancelled = true
        }
    }, [month, year, reloadKey])

    const handleMonthChange = (newMonth, newYear) => {
        setMonth(newMonth)
        setYear(newYear)
    }

    const handleLogout = () => {
        logout()
        navigate('/login')
    }

    const showAlert = budget && budget.alertLevel !== 'NONE'
    const alertStyle =
        budget?.alertLevel === 'EXCEEDED'
            ? 'border-red-300 bg-red-50 text-red-700'
            : 'border-amber-300 bg-amber-50 text-amber-800'

    return (
        <div className="min-h-screen bg-slate-100 p-4 sm:p-8">
            <div className="mx-auto max-w-5xl space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h1 className="text-2xl font-bold text-slate-800">Welcome, {user.name}</h1>
                    <div className="flex items-center gap-3">
                        <MonthPicker month={month} year={year} onChange={handleMonthChange} />
                        <button
                            onClick={handleLogout}
                            className="rounded bg-slate-800 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"
                        >
                            Logout
                        </button>
                    </div>
                </div>

                {error && <p className="rounded bg-red-50 p-3 text-sm text-red-600">{error}</p>}

                {showAlert && (
                    <div className={`rounded-lg border p-4 font-medium ${alertStyle}`}>
                        {budget.alertLevel === 'EXCEEDED' ? 'Budget exceeded: ' : 'Budget warning: '}
                        {budget.message}
                    </div>
                )}

                {!summary || !budget ? (
                    <p className="text-slate-500">Loading...</p>
                ) : (
                    <>
                        <SummaryCards summary={summary} />

                        <div className="grid gap-6 lg:grid-cols-2">
                            <div className="rounded-xl bg-white p-5 shadow">
                                <h2 className="mb-4 text-lg font-semibold text-slate-800">
                                    Expenses by category
                                </h2>
                                <ExpensePieChart data={summary.expenseByCategory} />
                            </div>

                            <div className="rounded-xl bg-white p-5 shadow">
                                <h2 className="mb-4 text-lg font-semibold text-slate-800">Monthly budget</h2>
                                <BudgetCard
                                    budget={budget}
                                    month={month}
                                    year={year}
                                    onSaved={() => setReloadKey((key) => key + 1)}
                                />
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    )
}