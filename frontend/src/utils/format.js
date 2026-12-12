const formatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
})

export function formatCurrency(value) {
    return formatter.format(Number(value ?? 0))
}