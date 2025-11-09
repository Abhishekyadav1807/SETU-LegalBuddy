import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { documentAPI } from '../services/api'
import { useTranslation } from '../hooks/useTranslation'
import FormInput from '../components/FormInput'
import LoadingSpinner from '../components/LoadingSpinner'
import toast from 'react-hot-toast'
import { validatePhone, validateText } from '../utils/validation'

const FIRForm = () => {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const [formData, setFormData] = useState({
    complainantName: '',
    address: '',
    phoneNumber: '',
    policeStation: '',
    dateOfIncident: '',
    timeOfIncident: '',
    locationOfIncident: '',
    incidentDetails: '',
    witnesses: '',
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
    
    if (!formData.complainantName || formData.complainantName.trim().length < 3) {
      newErrors.complainantName = 'form.required'
    }
    
    if (!formData.address || !validateText(formData.address, 10, 500)) {
      newErrors.address = 'form.required'
    }
    
    if (!formData.phoneNumber || !validatePhone(formData.phoneNumber)) {
      newErrors.phoneNumber = 'form.invalidPhone'
    }
    
    if (!formData.policeStation || formData.policeStation.trim().length < 2) {
      newErrors.policeStation = 'form.required'
    }
    
    if (!formData.dateOfIncident) {
      newErrors.dateOfIncident = 'form.required'
    }
    
    if (!formData.timeOfIncident) {
      newErrors.timeOfIncident = 'form.required'
    }
    
    if (!formData.locationOfIncident || formData.locationOfIncident.trim().length < 5) {
      newErrors.locationOfIncident = 'form.required'
    }
    
    if (!formData.incidentDetails || !validateText(formData.incidentDetails, 50, 2000)) {
      newErrors.incidentDetails = 'Minimum 50 characters required'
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
      const response = await documentAPI.generateFIR(formData)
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
          <h1 className="text-3xl font-bold mb-6">FIR - First Information Report</h1>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <FormInput
              label="Complainant Name"
              name="complainantName"
              value={formData.complainantName}
              onChange={handleChange}
              error={errors.complainantName}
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
              label="Phone Number"
              name="phoneNumber"
              type="tel"
              value={formData.phoneNumber}
              onChange={handleChange}
              error={errors.phoneNumber}
              required
            />
            
            <FormInput
              label="Police Station"
              name="policeStation"
              value={formData.policeStation}
              onChange={handleChange}
              error={errors.policeStation}
              required
            />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormInput
                label="Date of Incident"
                name="dateOfIncident"
                type="date"
                value={formData.dateOfIncident}
                onChange={handleChange}
                error={errors.dateOfIncident}
                required
              />
              
              <FormInput
                label="Time of Incident"
                name="timeOfIncident"
                type="time"
                value={formData.timeOfIncident}
                onChange={handleChange}
                error={errors.timeOfIncident}
                required
              />
            </div>
            
            <FormInput
              label="Location of Incident"
              name="locationOfIncident"
              value={formData.locationOfIncident}
              onChange={handleChange}
              error={errors.locationOfIncident}
              required
            />
            
            <FormInput
              label="Incident Details"
              name="incidentDetails"
              type="textarea"
              rows={6}
              value={formData.incidentDetails}
              onChange={handleChange}
              error={errors.incidentDetails}
              placeholder="Describe the incident in detail (minimum 50 characters)"
              required
            />
            
            <FormInput
              label="Witnesses (Optional)"
              name="witnesses"
              type="textarea"
              rows={3}
              value={formData.witnesses}
              onChange={handleChange}
              error={errors.witnesses}
              placeholder="Names and contact details of witnesses, if any"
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

export default FIRForm

