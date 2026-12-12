import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import FormField from '../components/FormField'
import { useAuth } from '../context/AuthContext'
import { parseError } from '../utils/errors'

export default function Login() {
    const { login } = useAuth()
    const navigate = useNavigate()
    const [form, setForm] = useState({ email: '', password: '' })
    const [error, setError] = useState({ message: '', fields: {} })
    const [loading, setLoading] = useState(false)

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError({ message: '', fields: {} })
        setLoading(true)
        try {
            await login(form.email, form.password)
            navigate('/')
        } catch (err) {
            setError(parseError(err))
        } finally {
            setLoading(false)
        }
    }

    const hasFieldErrors = Object.keys(error.fields).length > 0

    return (
        <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
            <form
                onSubmit={handleSubmit}
                noValidate
                className="w-full max-w-md space-y-4 rounded-xl bg-white p-8 shadow"
            >
                <h1 className="text-2xl font-bold text-slate-800">Login</h1>

                {error.message && !hasFieldErrors && (
                    <p className="rounded bg-red-50 p-3 text-sm text-red-600">{error.message}</p>
                )}

                <FormField
                    label="Email"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    error={error.fields.email}
                />
                <FormField
                    label="Password"
                    name="password"
                    type="password"
                    value={form.password}
                    onChange={handleChange}
                    error={error.fields.password}
                />

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded bg-indigo-600 py-2 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                    {loading ? 'Logging in...' : 'Login'}
                </button>

                <p className="text-center text-sm text-slate-600">
                    New here?{' '}
                    <Link to="/register" className="text-indigo-600 hover:underline">
                        Create an account
                    </Link>
                </p>
            </form>
        </div>
    )
}