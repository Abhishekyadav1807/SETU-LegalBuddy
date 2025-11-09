import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { documentAPI } from '../services/api'
import { useTranslation } from '../hooks/useTranslation'
import FormInput from '../components/FormInput'
import LoadingSpinner from '../components/LoadingSpinner'
import toast from 'react-hot-toast'
import { validateText, validateNumber } from '../utils/validation'

const RentForm = () => {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const [formData, setFormData] = useState({
    landlordName: '',
    landlordAddress: '',
    landlordContact: '',
    tenantName: '',
    tenantAddress: '',
    tenantContact: '',
    propertyAddress: '',
    monthlyRent: '',
    securityDeposit: '',
    leaseStartDate: '',
    leaseDuration: '',
    maintenanceCharges: '',
    paymentDueDate: '1',
    noticePeriod: '1',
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
    
    if (!formData.landlordName || formData.landlordName.trim().length < 3) {
      newErrors.landlordName = 'form.required'
    }
    
    if (!formData.landlordAddress || !validateText(formData.landlordAddress, 10, 500)) {
      newErrors.landlordAddress = 'form.required'
    }
    
    if (!formData.landlordContact || formData.landlordContact.trim().length < 10) {
      newErrors.landlordContact = 'form.required'
    }
    
    if (!formData.tenantName || formData.tenantName.trim().length < 3) {
      newErrors.tenantName = 'form.required'
    }
    
    if (!formData.tenantAddress || !validateText(formData.tenantAddress, 10, 500)) {
      newErrors.tenantAddress = 'form.required'
    }
    
    if (!formData.tenantContact || formData.tenantContact.trim().length < 10) {
      newErrors.tenantContact = 'form.required'
    }
    
    if (!formData.propertyAddress || !validateText(formData.propertyAddress, 10, 500)) {
      newErrors.propertyAddress = 'form.required'
    }
    
    if (!formData.monthlyRent || !validateNumber(formData.monthlyRent, 1)) {
      newErrors.monthlyRent = 'form.required'
    }
    
    if (!formData.securityDeposit || !validateNumber(formData.securityDeposit, 1)) {
      newErrors.securityDeposit = 'form.required'
    }
    
    if (!formData.leaseStartDate) {
      newErrors.leaseStartDate = 'form.required'
    }
    
    if (!formData.leaseDuration || !validateNumber(formData.leaseDuration, 1, 60)) {
      newErrors.leaseDuration = 'form.required'
    }
    
    if (!formData.paymentDueDate || !validateNumber(formData.paymentDueDate, 1, 31)) {
      newErrors.paymentDueDate = 'form.required'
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
      const response = await documentAPI.generateRent(formData)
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
          <h1 className="text-3xl font-bold mb-6">Rent Agreement</h1>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="border-b pb-4">
              <h2 className="text-xl font-semibold mb-4">Landlord Details</h2>
              <FormInput
                label="Landlord Name"
                name="landlordName"
                value={formData.landlordName}
                onChange={handleChange}
                error={errors.landlordName}
                required
              />
              <FormInput
                label="Landlord Address"
                name="landlordAddress"
                type="textarea"
                rows={3}
                value={formData.landlordAddress}
                onChange={handleChange}
                error={errors.landlordAddress}
                required
              />
              <FormInput
                label="Landlord Contact"
                name="landlordContact"
                value={formData.landlordContact}
                onChange={handleChange}
                error={errors.landlordContact}
                required
              />
            </div>
            
            <div className="border-b pb-4">
              <h2 className="text-xl font-semibold mb-4">Tenant Details</h2>
              <FormInput
                label="Tenant Name"
                name="tenantName"
                value={formData.tenantName}
                onChange={handleChange}
                error={errors.tenantName}
                required
              />
              <FormInput
                label="Tenant Address"
                name="tenantAddress"
                type="textarea"
                rows={3}
                value={formData.tenantAddress}
                onChange={handleChange}
                error={errors.tenantAddress}
                required
              />
              <FormInput
                label="Tenant Contact"
                name="tenantContact"
                value={formData.tenantContact}
                onChange={handleChange}
                error={errors.tenantContact}
                required
              />
            </div>
            
            <div className="border-b pb-4">
              <h2 className="text-xl font-semibold mb-4">Property Details</h2>
              <FormInput
                label="Property Address"
                name="propertyAddress"
                type="textarea"
                rows={3}
                value={formData.propertyAddress}
                onChange={handleChange}
                error={errors.propertyAddress}
                required
              />
            </div>
            
            <div className="border-b pb-4">
              <h2 className="text-xl font-semibold mb-4">Financial Terms</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormInput
                  label="Monthly Rent (₹)"
                  name="monthlyRent"
                  type="number"
                  value={formData.monthlyRent}
                  onChange={handleChange}
                  error={errors.monthlyRent}
                  required
                />
                <FormInput
                  label="Security Deposit (₹)"
                  name="securityDeposit"
                  type="number"
                  value={formData.securityDeposit}
                  onChange={handleChange}
                  error={errors.securityDeposit}
                  required
                />
                <FormInput
                  label="Maintenance Charges (₹) - Optional"
                  name="maintenanceCharges"
                  type="number"
                  value={formData.maintenanceCharges}
                  onChange={handleChange}
                  error={errors.maintenanceCharges}
                />
              </div>
            </div>
            
            <div>
              <h2 className="text-xl font-semibold mb-4">Lease Terms</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormInput
                  label="Lease Start Date"
                  name="leaseStartDate"
                  type="date"
                  value={formData.leaseStartDate}
                  onChange={handleChange}
                  error={errors.leaseStartDate}
                  required
                />
                <FormInput
                  label="Lease Duration (months)"
                  name="leaseDuration"
                  type="number"
                  value={formData.leaseDuration}
                  onChange={handleChange}
                  error={errors.leaseDuration}
                  required
                />
                <FormInput
                  label="Payment Due Date (1-31)"
                  name="paymentDueDate"
                  type="number"
                  min="1"
                  max="31"
                  value={formData.paymentDueDate}
                  onChange={handleChange}
                  error={errors.paymentDueDate}
                  required
                />
                <FormInput
                  label="Notice Period (months)"
                  name="noticePeriod"
                  type="number"
                  value={formData.noticePeriod}
                  onChange={handleChange}
                  error={errors.noticePeriod}
                />
              </div>
            </div>
            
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

export default RentForm

