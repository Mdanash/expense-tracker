import { useState } from 'react'
import api from '../api/axios'
import { parseError } from '../utils/errors'
import FormField from './FormField'

const selectClass =
    'w-full rounded border border-slate-300 bg-white px-3 py-2 focus:border-indigo-500 focus:outline-none'

function initialState(transaction, categories) {
    if (transaction) {
        return {
            type: transaction.type,
            amount: transaction.amount,
            categoryId: transaction.categoryId,
            transactionDate: transaction.transactionDate,
            description: transaction.description ?? '',
        }
    }
    return {
        type: 'EXPENSE',
        amount: '',
        categoryId: categories[0]?.id ?? '',
        transactionDate: new Date().toLocaleDateString('en-CA'),
        description: '',
    }
}

export default function TransactionForm({ categories, transaction, onSaved, onCancel }) {
    const [form, setForm] = useState(() => initialState(transaction, categories))
    const [error, setError] = useState({ message: '', fields: {} })
    const [saving, setSaving] = useState(false)

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError({ message: '', fields: {} })
        setSaving(true)

        const payload = {
            type: form.type,
            amount: form.amount === '' ? null : Number(form.amount),
            categoryId: form.categoryId === '' ? null : Number(form.categoryId),
            transactionDate: form.transactionDate || null,
            description: form.description,
        }

        try {
            if (transaction) {
                await api.put(`/transactions/${transaction.id}`, payload)
            } else {
                await api.post('/transactions', payload)
            }
            onSaved()
        } catch (err) {
            setError(parseError(err))
        } finally {
            setSaving(false)
        }
    }

    const hasFieldErrors = Object.keys(error.fields).length > 0

    return (
        <form onSubmit={handleSubmit} noValidate className="space-y-4 rounded-xl bg-white p-5 shadow">
            <h2 className="text-lg font-semibold text-slate-800">
                {transaction ? 'Edit transaction' : 'Add transaction'}
            </h2>

            {error.message && !hasFieldErrors && (
                <p className="rounded bg-red-50 p-3 text-sm text-red-600">{error.message}</p>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
                <div>
                    <label htmlFor="type" className="mb-1 block text-sm font-medium text-slate-700">
                        Type
                    </label>
                    <select id="type" name="type" value={form.type} onChange={handleChange} className={selectClass}>
                        <option value="EXPENSE">Expense</option>
                        <option value="INCOME">Income</option>
                    </select>
                    {error.fields.type && <p className="mt-1 text-sm text-red-600">{error.fields.type}</p>}
                </div>

                <FormField
                    label="Amount"
                    name="amount"
                    type="number"
                    step="0.01"
                    min="0"
                    value={form.amount}
                    onChange={handleChange}
                    error={error.fields.amount}
                />

                <div>
                    <label htmlFor="categoryId" className="mb-1 block text-sm font-medium text-slate-700">
                        Category
                    </label>
                    <select
                        id="categoryId"
                        name="categoryId"
                        value={form.categoryId}
                        onChange={handleChange}
                        className={selectClass}
                    >
                        <option value="">Select a category</option>
                        {categories.map((category) => (
                            <option key={category.id} value={category.id}>
                                {category.name}
                            </option>
                        ))}
                    </select>
                    {error.fields.categoryId && (
                        <p className="mt-1 text-sm text-red-600">{error.fields.categoryId}</p>
                    )}
                </div>

                <FormField
                    label="Date"
                    name="transactionDate"
                    type="date"
                    value={form.transactionDate}
                    onChange={handleChange}
                    error={error.fields.transactionDate}
                />
            </div>

            <FormField
                label="Description (optional)"
                name="description"
                value={form.description}
                onChange={handleChange}
                error={error.fields.description}
            />

            <div className="flex gap-3">
                <button
                    type="submit"
                    disabled={saving}
                    className="rounded bg-indigo-600 px-5 py-2 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                    {saving ? 'Saving...' : 'Save'}
                </button>
                <button
                    type="button"
                    onClick={onCancel}
                    className="rounded border border-slate-300 px-5 py-2 font-medium text-slate-700 hover:bg-slate-100"
                >
                    Cancel
                </button>
            </div>
        </form>
    )
}