import React from 'react'
import { t } from '../i18n/i18n'

const ErrorMessage = ({ message, className = '' }) => {
  if (!message) return null

  return (
    <div className={`text-red-600 text-sm mt-1 ${className}`}>
      {typeof message === 'string' && message.startsWith('form.') ? t(message) : message}
    </div>
  )
}

export default ErrorMessage

