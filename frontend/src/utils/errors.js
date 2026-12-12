export function parseError(err) {
    const data = err.response?.data

    if (data?.errors) {
        return { message: data.message, fields: data.errors }
    }
    return {
        message: data?.message || 'Something went wrong. Please try again.',
        fields: {},
    }
}