import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { documentAPI } from '../services/api'
import { useTranslation } from '../hooks/useTranslation'
import FormInput from '../components/FormInput'
import LoadingSpinner from '../components/LoadingSpinner'
import toast from 'react-hot-toast'
import { validateEmail, validateText } from '../utils/validation'

const KYCForm = () => {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const [formData, setFormData] = useState({
    accountHolderName: '',
    accountNumber: '',
    bankName: '',
    branchName: '',
    documentType: '',
    documentNumber: '',
    updatedAddress: '',
    contactNumber: '',
    email: '',
    updateReason: '',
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
    
    if (!formData.accountHolderName || formData.accountHolderName.trim().length < 3) {
      newErrors.accountHolderName = 'form.required'
    }
    
    if (!formData.accountNumber || formData.accountNumber.trim().length < 5) {
      newErrors.accountNumber = 'form.required'
    }
    
    if (!formData.bankName || formData.bankName.trim().length < 2) {
      newErrors.bankName = 'form.required'
    }
    
    if (!formData.branchName || formData.branchName.trim().length < 2) {
      newErrors.branchName = 'form.required'
    }
    
    if (!formData.documentType) {
      newErrors.documentType = 'form.required'
    }
    
    if (!formData.documentNumber || formData.documentNumber.trim().length < 5) {
      newErrors.documentNumber = 'form.required'
    }
    
    if (!formData.updatedAddress || !validateText(formData.updatedAddress, 10, 500)) {
      newErrors.updatedAddress = 'form.required'
    }
    
    if (!formData.contactNumber || formData.contactNumber.trim().length < 10) {
      newErrors.contactNumber = 'form.required'
    }
    
    if (!formData.email || !validateEmail(formData.email)) {
      newErrors.email = 'form.invalidEmail'
    }
    
    if (!formData.updateReason || !validateText(formData.updateReason, 10, 500)) {
      newErrors.updateReason = 'form.required'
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
      const response = await documentAPI.generateKYC(formData)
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
          <h1 className="text-3xl font-bold mb-6">KYC Update Request</h1>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="border-b pb-4">
              <h2 className="text-xl font-semibold mb-4">Bank Details</h2>
              <FormInput
                label="Account Holder Name"
                name="accountHolderName"
                value={formData.accountHolderName}
                onChange={handleChange}
                error={errors.accountHolderName}
                required
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormInput
                  label="Account Number"
                  name="accountNumber"
                  value={formData.accountNumber}
                  onChange={handleChange}
                  error={errors.accountNumber}
                  required
                />
                <FormInput
                  label="Bank Name"
                  name="bankName"
                  value={formData.bankName}
                  onChange={handleChange}
                  error={errors.bankName}
                  required
                />
              </div>
              <FormInput
                label="Branch Name"
                name="branchName"
                value={formData.branchName}
                onChange={handleChange}
                error={errors.branchName}
                required
              />
            </div>
            
            <div className="border-b pb-4">
              <h2 className="text-xl font-semibold mb-4">Document Details</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormInput
                  label="Document Type"
                  name="documentType"
                  type="select"
                  value={formData.documentType}
                  onChange={handleChange}
                  error={errors.documentType}
                  options={[
                    { value: 'Aadhaar', label: 'Aadhaar' },
                    { value: 'PAN', label: 'PAN' },
                    { value: 'Voter ID', label: 'Voter ID' },
                    { value: 'Passport', label: 'Passport' },
                  ]}
                  required
                />
                <FormInput
                  label="Document Number"
                  name="documentNumber"
                  value={formData.documentNumber}
                  onChange={handleChange}
                  error={errors.documentNumber}
                  required
                />
              </div>
            </div>
            
            <div className="border-b pb-4">
              <h2 className="text-xl font-semibold mb-4">Updated Information</h2>
              <FormInput
                label="Updated Address"
                name="updatedAddress"
                type="textarea"
                rows={3}
                value={formData.updatedAddress}
                onChange={handleChange}
                error={errors.updatedAddress}
                required
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormInput
                  label="Contact Number"
                  name="contactNumber"
                  type="tel"
                  value={formData.contactNumber}
                  onChange={handleChange}
                  error={errors.contactNumber}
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
              </div>
            </div>
            
            <FormInput
              label="Reason for Update"
              name="updateReason"
              type="textarea"
              rows={4}
              value={formData.updateReason}
              onChange={handleChange}
              error={errors.updateReason}
              placeholder="Explain why you need to update your KYC information"
              required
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

export default KYCForm

