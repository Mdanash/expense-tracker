import { useState } from 'react'
import api from '../api/axios'
import { formatCurrency } from '../utils/format'
import { parseError } from '../utils/errors'

const STYLES = {
    NONE: { bar: 'bg-green-500', box: 'bg-green-50 text-green-700' },
    WARNING: { bar: 'bg-amber-500', box: 'bg-amber-50 text-amber-800' },
    EXCEEDED: { bar: 'bg-red-500', box: 'bg-red-50 text-red-700' },
}

export default function BudgetCard({ budget, month, year, onSaved }) {
    const [amount, setAmount] = useState('')
    const [error, setError] = useState('')
    const [saving, setSaving] = useState(false)

    const style = STYLES[budget.alertLevel] ?? STYLES.NONE
    const percent = Math.min(Number(budget.percentageUsed ?? 0), 100)

    const handleSave = async (e) => {
        e.preventDefault()
        setError('')
        setSaving(true)
        try {
            await api.put('/budgets', { amount: Number(amount), month, year })
            setAmount('')
            onSaved()
        } catch (err) {
            const parsed = parseError(err)
            setError(parsed.fields.amount || parsed.message)
        } finally {
            setSaving(false)
        }
    }

    return (
        <div className="space-y-4">
            {budget.budgetSet ? (
                <>
                    <div className="flex justify-between text-sm text-slate-600">
                        <span>Spent: {formatCurrency(budget.spent)}</span>
                        <span>Budget: {formatCurrency(budget.budgetAmount)}</span>
                    </div>

                    <div className="h-4 w-full overflow-hidden rounded-full bg-slate-200">
                        <div
                            className={`h-full ${style.bar}`}
                            style={{ width: `${percent}%` }}
                        />
                    </div>

                    <p className={`rounded p-3 text-sm ${style.box}`}>
                        {Number(budget.percentageUsed).toFixed(0)}% used. {budget.message}.
                        Remaining: {formatCurrency(budget.remaining)}
                    </p>
                </>
            ) : (
                <p className="rounded bg-slate-50 p-3 text-sm text-slate-600">
                    No budget set for this month. Set one below.
                </p>
            )}

            <form onSubmit={handleSave} className="flex gap-2">
                <input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="Monthly budget amount"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full rounded border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
                <button
                    type="submit"
                    disabled={saving}
                    className="rounded bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                    {saving ? 'Saving...' : 'Save'}
                </button>
            </form>
            {error && <p className="text-sm text-red-600">{error}</p>}
        </div>
    )
}