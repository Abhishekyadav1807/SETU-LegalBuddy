import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { documentAPI } from '../services/api'
import { useTranslation } from '../hooks/useTranslation'
import FormInput from '../components/FormInput'
import LoadingSpinner from '../components/LoadingSpinner'
import toast from 'react-hot-toast'
import { validateEmail, validatePhone, validateText } from '../utils/validation'

const RTIForm = () => {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const [formData, setFormData] = useState({
    applicantName: '',
    address: '',
    email: '',
    phoneNumber: '',
    departmentName: '',
    informationRequired: '',
    periodOfInformation: '',
    modeOfReply: 'Post',
    feePaymentDetails: '₹10 enclosed',
  })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }))
    }
  }

  const validate = () => {
    const newErrors = {}
    
    if (!formData.applicantName || formData.applicantName.trim().length < 3) {
      newErrors.applicantName = 'form.required'
    }
    
    if (!formData.address || !validateText(formData.address, 10, 500)) {
      newErrors.address = 'form.required'
    }
    
    if (!formData.email || !validateEmail(formData.email)) {
      newErrors.email = 'form.invalidEmail'
    }
    
    if (!formData.phoneNumber || !validatePhone(formData.phoneNumber)) {
      newErrors.phoneNumber = 'form.invalidPhone'
    }
    
    if (!formData.departmentName || formData.departmentName.trim().length < 2) {
      newErrors.departmentName = 'form.required'
    }
    
    if (!formData.informationRequired || !validateText(formData.informationRequired, 30, 2000)) {
      newErrors.informationRequired = 'Minimum 30 characters required'
    }
    
    if (!formData.modeOfReply) {
      newErrors.modeOfReply = 'form.required'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validate()) {
      toast.error('Please fill all required fields correctly')
      return
    }

    setLoading(true)
    try {
      const response = await documentAPI.generateRTI(formData)
      toast.success(t('success.documentGenerated'))
      navigate('/dashboard')
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to generate document')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="card">
          <h1 className="text-3xl font-bold mb-6">RTI - Right to Information Application</h1>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <FormInput
              label="Applicant Name"
              name="applicantName"
              value={formData.applicantName}
              onChange={handleChange}
              error={errors.applicantName}
              required
            />
            
            <FormInput
              label="Address"
              name="address"
              type="textarea"
              rows={3}
              value={formData.address}
              onChange={handleChange}
              error={errors.address}
              required
            />
            
            <FormInput
              label="Email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              error={errors.email}
              required
            />
            
            <FormInput
              label="Phone Number"
              name="phoneNumber"
              type="tel"
              value={formData.phoneNumber}
              onChange={handleChange}
              error={errors.phoneNumber}
              required
            />
            
            <FormInput
              label="Department Name"
              name="departmentName"
              value={formData.departmentName}
              onChange={handleChange}
              error={errors.departmentName}
              required
            />
            
            <FormInput
              label="Information Required"
              name="informationRequired"
              type="textarea"
              rows={6}
              value={formData.informationRequired}
              onChange={handleChange}
              error={errors.informationRequired}
              placeholder="Describe the information you need (minimum 30 characters)"
              required
            />
            
            <FormInput
              label="Period of Information (Optional)"
              name="periodOfInformation"
              value={formData.periodOfInformation}
              onChange={handleChange}
              error={errors.periodOfInformation}
              placeholder="e.g., January 2020 to December 2023"
            />
            
            <FormInput
              label="Mode of Reply"
              name="modeOfReply"
              type="select"
              value={formData.modeOfReply}
              onChange={handleChange}
              error={errors.modeOfReply}
              options={[
                { value: 'Post', label: 'Post' },
                { value: 'Email', label: 'Email' },
                { value: 'In-person', label: 'In-person' },
              ]}
              required
            />
            
            <FormInput
              label="Fee Payment Details"
              name="feePaymentDetails"
              value={formData.feePaymentDetails}
              onChange={handleChange}
              error={errors.feePaymentDetails}
            />
            
            <div className="flex gap-4 pt-4">
              <button
                type="submit"
                className="btn-primary flex-1"
                disabled={loading}
              >
                {loading ? <LoadingSpinner size="sm" /> : t('form.generate')}
              </button>
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="btn-secondary"
              >
                {t('form.cancel')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default RTIForm

