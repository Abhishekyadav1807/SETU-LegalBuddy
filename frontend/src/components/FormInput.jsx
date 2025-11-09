import React from 'react'
import { useTranslation } from '../hooks/useTranslation'
import ErrorMessage from './ErrorMessage'

const FormInput = ({
  label,
  name,
  type = 'text',
  value,
  onChange,
  error,
  placeholder,
  required = false,
  options = null, // For select dropdown
  className = '',
  ...props
}) => {
  const { t } = useTranslation()
  const inputId = `input-${name}`

  return (
    <div className={`mb-4 ${className}`}>
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium text-gray-700 mb-1">
          {t(label)} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      
      {type === 'textarea' ? (
        <textarea
          id={inputId}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder ? t(placeholder) : ''}
          className={`input-field ${error ? 'border-red-500' : ''}`}
          rows={props.rows || 4}
          {...props}
        />
      ) : type === 'select' ? (
        <select
          id={inputId}
          name={name}
          value={value}
          onChange={onChange}
          className={`input-field ${error ? 'border-red-500' : ''}`}
          {...props}
        >
          <option value="">{placeholder ? t(placeholder) : 'Select...'}</option>
          {options?.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          id={inputId}
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder ? t(placeholder) : ''}
          className={`input-field ${error ? 'border-red-500' : ''}`}
          {...props}
        />
      )}
      
      <ErrorMessage message={error} />
    </div>
  )
}

export default FormInput

