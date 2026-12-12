import { formatCurrency } from '../utils/format'

export default function TransactionTable({ transactions, onEdit, onDelete }) {
    if (transactions.length === 0) {
        return <p className="rounded-xl bg-white p-8 text-center text-slate-500 shadow">No transactions found</p>
    }

    return (
        <div className="overflow-x-auto rounded-xl bg-white shadow">
            <table className="w-full text-left text-sm">
                <thead className="border-b bg-slate-50 text-slate-500">
                <tr>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Description</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3 text-right">Amount</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                </tr>
                </thead>
                <tbody>
                {transactions.map((t) => {
                    const isIncome = t.type === 'INCOME'
                    return (
                        <tr key={t.id} className="border-b last:border-0">
                            <td className="whitespace-nowrap px-4 py-3">{t.transactionDate}</td>
                            <td className="px-4 py-3">{t.description || '-'}</td>
                            <td className="px-4 py-3">{t.categoryName}</td>
                            <td className="px-4 py-3">
                  <span
                      className={`rounded-full px-2 py-1 text-xs font-semibold ${
                          isIncome ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      }`}
                  >
                    {t.type}
                  </span>
                            </td>
                            <td
                                className={`whitespace-nowrap px-4 py-3 text-right font-semibold ${
                                    isIncome ? 'text-green-600' : 'text-red-600'
                                }`}
                            >
                                {isIncome ? '+' : '-'} {formatCurrency(t.amount)}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3 text-right">
                                <button onClick={() => onEdit(t)} className="mr-3 text-indigo-600 hover:underline">
                                    Edit
                                </button>
                                <button onClick={() => onDelete(t)} className="text-red-600 hover:underline">
                                    Delete
                                </button>
                            </td>
                        </tr>
                    )
                })}
                </tbody>
            </table>
        </div>
    )
}