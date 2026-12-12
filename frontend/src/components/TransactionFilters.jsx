const inputClass =
    'w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none'

export default function TransactionFilters({ filters, categories, onChange, onClear }) {
    const handleChange = (e) => {
        onChange({ ...filters, [e.target.name]: e.target.value })
    }

    return (
        <div className="grid gap-3 rounded-xl bg-white p-4 shadow sm:grid-cols-2 lg:grid-cols-5">
            <div>
                <label className="mb-1 block text-xs font-medium text-slate-500">From</label>
                <input type="date" name="from" value={filters.from} onChange={handleChange} className={inputClass} />
            </div>
            <div>
                <label className="mb-1 block text-xs font-medium text-slate-500">To</label>
                <input type="date" name="to" value={filters.to} onChange={handleChange} className={inputClass} />
            </div>
            <div>
                <label className="mb-1 block text-xs font-medium text-slate-500">Category</label>
                <select name="categoryId" value={filters.categoryId} onChange={handleChange} className={inputClass}>
                    <option value="">All categories</option>
                    {categories.map((category) => (
                        <option key={category.id} value={category.id}>
                            {category.name}
                        </option>
                    ))}
                </select>
            </div>
            <div>
                <label className="mb-1 block text-xs font-medium text-slate-500">Type</label>
                <select name="type" value={filters.type} onChange={handleChange} className={inputClass}>
                    <option value="">All types</option>
                    <option value="INCOME">Income</option>
                    <option value="EXPENSE">Expense</option>
                </select>
            </div>
            <div className="flex items-end">
                <button
                    onClick={onClear}
                    className="w-full rounded border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                    Clear filters
                </button>
            </div>
        </div>
    )
}