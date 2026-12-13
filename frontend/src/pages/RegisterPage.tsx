import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { Layers, UserPlus } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { ApiError } from '../lib/api'
import { BACKGROUND_TYPES } from '../lib/formatters'
import type { BackgroundType } from '../types/api'

interface RegisterFormValues {
  fullName: string
  email: string
  password: string
  backgroundType: BackgroundType
  educationOrBackground: string
  preferredCollaborationRole: string
}

export function RegisterPage() {
  const { register: registerUser } = useAuth()
  const navigate = useNavigate()
  const [serverError, setServerError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    defaultValues: {
      backgroundType: 'STUDENT',
    },
  })

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null)
    try {
      await registerUser(values)
      navigate('/profile')
    } catch (err) {
      setServerError(err instanceof ApiError ? err.message : 'Registration failed')
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-lg text-center space-y-2">
        <Link to="/" className="inline-flex items-center gap-2 font-bold text-xl text-navy-950">
          <div className="h-9 w-9 rounded-lg bg-navy-900 text-white flex items-center justify-center">
            <Layers className="h-5 w-5" />
          </div>
          ProjectBridge
        </Link>
        <h1 className="text-2xl font-bold text-navy-950">Create your builder account</h1>
        <p className="text-sm text-slate-600">Set up your profile, add your skills, and start finding collaborators.</p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-lg">
        <div className="pb-card p-6 sm:p-8">
          {serverError && (
            <div className="mb-4 rounded-lg bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-sm text-rose-700">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label htmlFor="reg-name" className="block text-sm font-medium text-navy-900 mb-1">Full Name</label>
              <input
                id="reg-name"
                type="text"
                className="pb-input"
                placeholder="e.g. Jordan Rivera"
                {...register('fullName', { required: 'Full name is required', minLength: { value: 2, message: 'At least 2 characters' } })}
              />
              {errors.fullName && <p className="mt-1 text-xs text-rose-600">{errors.fullName.message}</p>}
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-sm font-medium text-navy-900 mb-1">Email Address</label>
              <input
                id="reg-email"
                type="email"
                className="pb-input"
                placeholder="jordan@university.edu"
                {...register('email', { required: 'Email is required' })}
              />
              {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>}
            </div>

            <div>
              <label htmlFor="reg-password" className="block text-sm font-medium text-navy-900 mb-1">Password</label>
              <input
                id="reg-password"
                type="password"
                className="pb-input"
                placeholder="Minimum 8 characters"
                {...register('password', { required: 'Password is required', minLength: { value: 8, message: 'Minimum 8 characters' } })}
              />
              {errors.password && <p className="mt-1 text-xs text-rose-600">{errors.password.message}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="reg-bg" className="block text-sm font-medium text-navy-900 mb-1">Background</label>
                <select id="reg-bg" className="pb-input" {...register('backgroundType')}>
                  {BACKGROUND_TYPES.map((bt) => (
                    <option key={bt.value} value={bt.value}>{bt.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="reg-role" className="block text-sm font-medium text-navy-900 mb-1">Preferred Role</label>
                <input
                  id="reg-role"
                  type="text"
                  className="pb-input"
                  placeholder="e.g. Full-Stack Developer"
                  {...register('preferredCollaborationRole')}
                />
              </div>
            </div>

            <div>
              <label htmlFor="reg-edu" className="block text-sm font-medium text-navy-900 mb-1">Education or Professional Background</label>
              <input
                id="reg-edu"
                type="text"
                className="pb-input"
                placeholder="e.g. B.S. Computer Science / Software Engineer"
                {...register('educationOrBackground')}
              />
            </div>

            <button type="submit" disabled={isSubmitting} className="pb-btn-primary w-full">
              <UserPlus className="h-4 w-4" />
              {isSubmitting ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-600">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
