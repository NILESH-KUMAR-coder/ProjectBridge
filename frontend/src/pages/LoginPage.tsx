import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { Layers, LogIn, Sparkles } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { ApiError } from '../lib/api'

interface LoginFormValues {
  email: string
  password: string
}

const DEMO_ACCOUNTS = [
  { name: 'Alex Chen (Demo)', role: 'CS Student · Java & React', email: 'alex.chen@demo.projectbridge.dev' },
  { name: 'Maya Patel (Demo)', role: 'UI/UX Designer · Figma', email: 'maya.patel@demo.projectbridge.dev' },
  { name: 'Liam Okafor (Demo)', role: 'ML Researcher · Python & ML', email: 'liam.okafor@demo.projectbridge.dev' },
  { name: 'Priya Sharma (Demo)', role: 'Backend Architect · Spring Boot', email: 'priya.sharma@demo.projectbridge.dev' },
]

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [serverError, setServerError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>()

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null)
    try {
      await login(values.email, values.password)
      navigate('/dashboard')
    } catch (err) {
      setServerError(err instanceof ApiError ? err.message : 'Unable to sign in')
    }
  }

  const handleDemoLogin = async (email: string) => {
    setValue('email', email)
    setValue('password', 'DemoPass123!')
    setServerError(null)
    try {
      await login(email, 'DemoPass123!')
      navigate('/dashboard')
    } catch (err) {
      setServerError(err instanceof ApiError ? err.message : 'Unable to sign in with demo account')
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-2">
        <Link to="/" className="inline-flex items-center gap-2 font-bold text-xl text-navy-950">
          <div className="h-9 w-9 rounded-lg bg-navy-900 text-white flex items-center justify-center">
            <Layers className="h-5 w-5" />
          </div>
          ProjectBridge
        </Link>
        <h1 className="text-2xl font-bold text-navy-950">Welcome back</h1>
        <p className="text-sm text-slate-600">Sign in to discover matches and collaborate with your teams.</p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md space-y-6">
        <div className="pb-card p-6 sm:p-8">
          {serverError && (
            <div className="mb-4 rounded-lg bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-sm text-rose-700">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-sm font-medium text-navy-900 mb-1">Email address</label>
              <input
                id="login-email"
                type="email"
                className="pb-input"
                placeholder="you@university.edu"
                {...register('email', { required: 'Email is required' })}
              />
              {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>}
            </div>

            <div>
              <label htmlFor="login-password" className="block text-sm font-medium text-navy-900 mb-1">Password</label>
              <input
                id="login-password"
                type="password"
                className="pb-input"
                placeholder="••••••••"
                {...register('password', { required: 'Password is required' })}
              />
              {errors.password && <p className="mt-1 text-xs text-rose-600">{errors.password.message}</p>}
            </div>

            <button type="submit" disabled={isSubmitting} className="pb-btn-primary w-full">
              <LogIn className="h-4 w-4" />
              {isSubmitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-600">
            New to ProjectBridge?{' '}
            <Link to="/register" className="font-semibold text-brand-600 hover:text-brand-700">
              Create an account
            </Link>
          </p>
        </div>

        {/* Clearly Labelled Demonstration Accounts */}
        <div className="pb-card p-5 border-brand-200/70 bg-brand-50/40 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-700">
            <Sparkles className="h-3.5 w-3.5" />
            Demonstration Accounts (Sample Data)
          </div>
          <p className="text-xs text-slate-600">
            Click any demo persona below to sign in immediately (Password: <code className="bg-white px-1.5 py-0.5 rounded border border-slate-200">DemoPass123!</code>).
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {DEMO_ACCOUNTS.map((acct) => (
              <button
                key={acct.email}
                type="button"
                onClick={() => handleDemoLogin(acct.email)}
                className="text-left rounded-lg border border-slate-200 bg-white hover:border-brand-400 hover:bg-brand-50/40 p-2.5 transition"
              >
                <p className="text-xs font-semibold text-navy-900">{acct.name}</p>
                <p className="text-[11px] text-slate-500">{acct.role}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
