import { Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { formatCurrency } from '../utils/format'

const COLORS = [
    '#6366f1', '#f59e0b', '#10b981', '#ef4444', '#3b82f6',
    '#ec4899', '#14b8a6', '#8b5cf6', '#f97316', '#64748b',
]

export default function ExpensePieChart({ data }) {
    if (data.length === 0) {
        return <p className="py-16 text-center text-slate-500">No expenses this month</p>
    }

    const chartData = data.map((item, index) => ({
        ...item,
        fill: COLORS[index % COLORS.length],
    }))

    return (
        <ResponsiveContainer width="100%" height={300}>
            <PieChart>
                <Pie data={chartData} dataKey="total" nameKey="categoryName" outerRadius={100} />
                <Tooltip formatter={(value) => formatCurrency(value)} />
                <Legend />
            </PieChart>
        </ResponsiveContainer>
    )
}