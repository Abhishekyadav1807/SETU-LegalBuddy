import React from 'react'
import { t } from '../i18n/i18n'

const DocumentCard = ({ document, onView, onDownload, onDelete }) => {
  const getDocumentIcon = (type) => {
    const icons = {
      fir: '🚔',
      rti: '📋',
      rent: '🏠',
      verification: '✅',
      kyc: '🏦',
    }
    return icons[type.toLowerCase()] || '📄'
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  return (
    <div className="card hover:shadow-lg transition-shadow duration-200">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <span className="text-3xl">{getDocumentIcon(document.documentType)}</span>
          <div>
            <h3 className="font-semibold text-lg capitalize">{document.documentType}</h3>
            <p className="text-sm text-gray-500">{formatDate(document.createdAt)}</p>
          </div>
        </div>
        <span className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded">
          {document.status || 'Generated'}
        </span>
      </div>
      
      <div className="flex gap-2 mt-4">
        {onView && (
          <button
            onClick={() => onView(document)}
            className="btn-secondary text-sm flex-1"
          >
            {t('dashboard.view')}
          </button>
        )}
        {onDownload && (
          <button
            onClick={() => onDownload(document._id)}
            className="btn-primary text-sm flex-1"
          >
            {t('form.download')}
          </button>
        )}
        {onDelete && (
          <button
            onClick={() => onDelete(document._id)}
            className="px-4 py-2 text-sm bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
          >
            {t('dashboard.delete')}
          </button>
        )}
      </div>
    </div>
  )
}

export default DocumentCard


