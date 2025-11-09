import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useTranslation } from '../hooks/useTranslation'
import FormInput from '../components/FormInput'
import LoadingSpinner from '../components/LoadingSpinner'
import toast from 'react-hot-toast'
import { validateEmail, validatePhone, validatePassword } from '../utils/validation'

const Register = () => {
  const { register, isAuthenticated, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  const { t } = useTranslation()
  
  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      navigate('/dashboard')
    }
  }, [isAuthenticated, authLoading, navigate])
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    language: 'en',
  })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }))
    }
  }

  const validate = () => {
    const newErrors = {}
    
    if (!formData.name || formData.name.trim().length < 3) {
      newErrors.name = 'form.required'
    }
    
    if (!formData.email) {
      newErrors.email = 'form.required'
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'form.invalidEmail'
    }
    
    if (!formData.phone) {
      newErrors.phone = 'form.required'
    } else if (!validatePhone(formData.phone)) {
      newErrors.phone = 'form.invalidPhone'
    }
    
    if (!formData.password) {
      newErrors.password = 'form.required'
    } else if (!validatePassword(formData.password)) {
      newErrors.password = 'form.passwordStrength'
    }
    
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'form.required'
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'form.passwordMismatch'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validate()) {
      return
    }

    setLoading(true)
    const { confirmPassword, ...registerData } = formData
    const result = await register(registerData)
    setLoading(false)

    if (result.success) {
      toast.success(t('auth.registerSuccess'))
      navigate('/dashboard')
    } else {
      toast.error(result.error || 'Registration failed')
    }
  }

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            {t('auth.register')}
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            {t('auth.alreadyHaveAccount')}{' '}
            <Link to="/login" className="font-medium text-primary-600 hover:text-primary-500">
              {t('auth.login')}
            </Link>
          </p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="rounded-md shadow-sm space-y-4">
            <FormInput
              label="form.name"
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              error={errors.name}
              placeholder="form.name"
              required
            />
            <FormInput
              label="form.email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              error={errors.email}
              placeholder="form.email"
              required
            />
            <FormInput
              label="form.phone"
              name="phone"
              type="tel"
              value={formData.phone}
              onChange={handleChange}
              error={errors.phone}
              placeholder="form.phone"
              required
            />
            <FormInput
              label="form.password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              error={errors.password}
              placeholder="form.password"
              required
            />
            <FormInput
              label="form.confirmPassword"
              name="confirmPassword"
              type="password"
              value={formData.confirmPassword}
              onChange={handleChange}
              error={errors.confirmPassword}
              placeholder="form.confirmPassword"
              required
            />
            <FormInput
              label="form.language"
              name="language"
              type="select"
              value={formData.language}
              onChange={handleChange}
              options={[
                { value: 'en', label: 'English' },
                { value: 'hi', label: 'हिंदी (Hindi)' },
                { value: 'mr', label: 'मराठी (Marathi)' },
                { value: 'bh', label: 'भोजपुरी (Bhojpuri)' },
                { value: 'ta', label: 'தமிழ் (Tamil)' },
              ]}
            />
          </div>

          <div>
            <button
              type="submit"
              className="btn-primary w-full"
              disabled={loading}
            >
              {loading ? <LoadingSpinner size="sm" /> : t('auth.register')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default Register

