import { useEffect, useState } from 'react'
import api from '../api/axios.js'
import TransactionFilters from '../components/TransactionFilters.jsx'
import TransactionForm from '../components/TransactionForm.jsx'
import TransactionTable from '../components/TransactionTable.jsx'
import { formatCurrency } from '../utils/format.js'
import { parseError } from '../utils/errors.js'

const EMPTY_FILTERS = { from: '', to: '', categoryId: '', type: '' }

export default function Transactions() {
    const [transactions, setTransactions] = useState([])
    const [categories, setCategories] = useState([])
    const [filters, setFilters] = useState(EMPTY_FILTERS)
    const [editing, setEditing] = useState(null)
    const [showForm, setShowForm] = useState(false)
    const [error, setError] = useState('')
    const [reloadKey, setReloadKey] = useState(0)

    useEffect(() => {
        api
            .get('/categories')
            .then((res) => setCategories(res.data))
            .catch((err) => setError(parseError(err).message))
    }, [])

    useEffect(() => {
        let cancelled = false
        const params = Object.fromEntries(
            Object.entries(filters).filter(([, value]) => value !== ''),
        )

        api
            .get('/transactions', { params })
            .then((res) => {
                if (!cancelled) {
                    setTransactions(res.data)
                    setError('')
                }
            })
            .catch((err) => {
                if (!cancelled) setError(parseError(err).message)
            })

        return () => {
            cancelled = true
        }
    }, [filters, reloadKey])

    const reload = () => setReloadKey((key) => key + 1)

    const handleAdd = () => {
        setEditing(null)
        setShowForm(true)
    }

    const handleEdit = (transaction) => {
        setEditing(transaction)
        setShowForm(true)
    }

    const handleCancel = () => {
        setEditing(null)
        setShowForm(false)
    }

    const handleSaved = () => {
        handleCancel()
        reload()
    }

    const handleDelete = async (transaction) => {
        const label = transaction.description || transaction.categoryName
        if (!window.confirm(`Delete "${label}" (${formatCurrency(transaction.amount)})?`)) {
            return
        }
        try {
            await api.delete(`/transactions/${transaction.id}`)
            reload()
        } catch (err) {
            setError(parseError(err).message)
        }
    }

    return (
        <div className="mx-auto max-w-5xl space-y-6 p-4 sm:p-8">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-slate-800">Transactions</h1>
                {!showForm && (
                    <button
                        onClick={handleAdd}
                        className="rounded bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                    >
                        + Add transaction
                    </button>
                )}
            </div>

            {error && <p className="rounded bg-red-50 p-3 text-sm text-red-600">{error}</p>}

            {showForm && (
                <TransactionForm
                    key={editing ? editing.id : 'new'}
                    categories={categories}
                    transaction={editing}
                    onSaved={handleSaved}
                    onCancel={handleCancel}
                />
            )}

            <TransactionFilters
                filters={filters}
                categories={categories}
                onChange={setFilters}
                onClear={() => setFilters(EMPTY_FILTERS)}
            />

            <TransactionTable
                transactions={transactions}
                onEdit={handleEdit}
                onDelete={handleDelete}
            />
        </div>
    )
}