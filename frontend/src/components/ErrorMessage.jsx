import React from 'react'
import { useTranslation } from '../hooks/useTranslation'

const ErrorMessage = ({ message, className = '' }) => {
  const { t } = useTranslation()
  if (!message) return null

  return (
    <div className={`text-red-600 text-sm mt-1 ${className}`}>
      {typeof message === 'string' && message.startsWith('form.') ? t(message) : message}
    </div>
  )
}

export default ErrorMessage

