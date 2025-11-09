import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { documentAPI } from '../services/api'
import { useTranslation } from '../hooks/useTranslation'
import FormInput from '../components/FormInput'
import LoadingSpinner from '../components/LoadingSpinner'
import toast from 'react-hot-toast'
import { validateText, validateAge } from '../utils/validation'

const VerificationForm = () => {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const [formData, setFormData] = useState({
    applicantName: '',
    fatherName: '',
    dateOfBirth: '',
    currentAddress: '',
    permanentAddress: '',
    purpose: '',
    idProofType: '',
    idNumber: '',
    contactNumber: '',
    previousAddress: '',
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
    
    if (!formData.fatherName || formData.fatherName.trim().length < 3) {
      newErrors.fatherName = 'form.required'
    }
    
    if (!formData.dateOfBirth) {
      newErrors.dateOfBirth = 'form.required'
    } else if (!validateAge(formData.dateOfBirth)) {
      newErrors.dateOfBirth = 'Must be 18 years or older'
    }
    
    if (!formData.currentAddress || !validateText(formData.currentAddress, 10, 500)) {
      newErrors.currentAddress = 'form.required'
    }
    
    if (!formData.permanentAddress || !validateText(formData.permanentAddress, 10, 500)) {
      newErrors.permanentAddress = 'form.required'
    }
    
    if (!formData.purpose) {
      newErrors.purpose = 'form.required'
    }
    
    if (!formData.idProofType) {
      newErrors.idProofType = 'form.required'
    }
    
    if (!formData.idNumber || formData.idNumber.trim().length < 5) {
      newErrors.idNumber = 'form.required'
    }
    
    if (!formData.contactNumber || formData.contactNumber.trim().length < 10) {
      newErrors.contactNumber = 'form.required'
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
      const response = await documentAPI.generateVerification(formData)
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
          <h1 className="text-3xl font-bold mb-6">Police Verification Request</h1>
          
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
              label="Father's Name"
              name="fatherName"
              value={formData.fatherName}
              onChange={handleChange}
              error={errors.fatherName}
              required
            />
            
            <FormInput
              label="Date of Birth"
              name="dateOfBirth"
              type="date"
              value={formData.dateOfBirth}
              onChange={handleChange}
              error={errors.dateOfBirth}
              required
            />
            
            <FormInput
              label="Current Address"
              name="currentAddress"
              type="textarea"
              rows={3}
              value={formData.currentAddress}
              onChange={handleChange}
              error={errors.currentAddress}
              required
            />
            
            <FormInput
              label="Permanent Address"
              name="permanentAddress"
              type="textarea"
              rows={3}
              value={formData.permanentAddress}
              onChange={handleChange}
              error={errors.permanentAddress}
              required
            />
            
            <FormInput
              label="Previous Address (Optional)"
              name="previousAddress"
              type="textarea"
              rows={3}
              value={formData.previousAddress}
              onChange={handleChange}
              error={errors.previousAddress}
            />
            
            <FormInput
              label="Purpose"
              name="purpose"
              type="select"
              value={formData.purpose}
              onChange={handleChange}
              error={errors.purpose}
              options={[
                { value: 'Passport', label: 'Passport' },
                { value: 'Job', label: 'Job' },
                { value: 'Visa', label: 'Visa' },
                { value: 'Tenant Verification', label: 'Tenant Verification' },
                { value: 'Other', label: 'Other' },
              ]}
              required
            />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormInput
                label="ID Proof Type"
                name="idProofType"
                type="select"
                value={formData.idProofType}
                onChange={handleChange}
                error={errors.idProofType}
                options={[
                  { value: 'Aadhaar', label: 'Aadhaar' },
                  { value: 'PAN', label: 'PAN' },
                  { value: 'Voter ID', label: 'Voter ID' },
                  { value: 'Passport', label: 'Passport' },
                ]}
                required
              />
              
              <FormInput
                label="ID Number"
                name="idNumber"
                value={formData.idNumber}
                onChange={handleChange}
                error={errors.idNumber}
                required
              />
            </div>
            
            <FormInput
              label="Contact Number"
              name="contactNumber"
              type="tel"
              value={formData.contactNumber}
              onChange={handleChange}
              error={errors.contactNumber}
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

export default VerificationForm

