import { formatCurrency } from '../utils/format'

export default function SummaryCards({ summary }) {
    const cards = [
        { label: 'Income', value: summary.totalIncome, color: 'text-green-600' },
        { label: 'Expense', value: summary.totalExpense, color: 'text-red-600' },
        {
            label: 'Balance',
            value: summary.balance,
            color: summary.balance >= 0 ? 'text-slate-800' : 'text-red-600',
        },
    ]

    return (
        <div className="grid gap-4 sm:grid-cols-3">
            {cards.map((card) => (
                <div key={card.label} className="rounded-xl bg-white p-5 shadow">
                    <p className="text-sm text-slate-500">{card.label}</p>
                    <p className={`mt-1 text-2xl font-bold ${card.color}`}>
                        {formatCurrency(card.value)}
                    </p>
                </div>
            ))}
        </div>
    )
}