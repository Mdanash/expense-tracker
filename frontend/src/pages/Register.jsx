import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import FormField from '../components/FormField'
import { useAuth } from '../context/AuthContext'
import { parseError } from '../utils/errors'

export default function Register() {
    const { register } = useAuth()
    const navigate = useNavigate()
    const [form, setForm] = useState({ name: '', email: '', password: '' })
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
            await register(form.name, form.email, form.password)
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
                <h1 className="text-2xl font-bold text-slate-800">Create account</h1>

                {error.message && !hasFieldErrors && (
                    <p className="rounded bg-red-50 p-3 text-sm text-red-600">{error.message}</p>
                )}

                <FormField
                    label="Name"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    error={error.fields.name}
                />
                <FormField
                    label="Email"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    error={error.fields.email}
                />
                <FormField
                    label="Password (8 to 64 characters)"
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
                    {loading ? 'Creating account...' : 'Register'}
                </button>

                <p className="text-center text-sm text-slate-600">
                    Already have an account?{' '}
                    <Link to="/login" className="text-indigo-600 hover:underline">
                        Login
                    </Link>
                </p>
            </form>
        </div>
    )
}