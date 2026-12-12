function MonthPicker({ month, year, onChange }) {
    const value = `${year}-${String(month).padStart(2, '0')}`

    const handleChange = (e) => {
        const [selectedYear, selectedMonth] = e.target.value.split('-')
        if (selectedYear && selectedMonth) {
            onChange(Number(selectedMonth), Number(selectedYear))
        }
    }

    return (
        <input
            type="month"
            value={value}
            onChange={handleChange}
            className="rounded border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        />
    )
}

export default MonthPicker;