import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { documentAPI } from '../services/api'
import { useTranslation } from '../hooks/useTranslation'
import DocumentCard from '../components/DocumentCard'
import LoadingSpinner from '../components/LoadingSpinner'
import toast from 'react-hot-toast'

const Dashboard = () => {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const [documents, setDocuments] = useState([])
  const [filteredDocuments, setFilteredDocuments] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [selectedDocument, setSelectedDocument] = useState(null)
  const [showModal, setShowModal] = useState(false)

  useEffect(() => {
    fetchDocuments()
  }, [])

  useEffect(() => {
    let filtered = documents

    if (filter !== 'all') {
      filtered = filtered.filter((doc) => doc.documentType.toLowerCase() === filter.toLowerCase())
    }

    if (search) {
      const searchLower = search.toLowerCase()
      filtered = filtered.filter((doc) => {
        return (
          doc.documentType.toLowerCase().includes(searchLower) ||
          JSON.stringify(doc.formData).toLowerCase().includes(searchLower)
        )
      })
    }

    // Sort by date (newest first)
    filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

    setFilteredDocuments(filtered)
  }, [documents, filter, search])

  const fetchDocuments = async () => {
    setLoading(true)
    try {
      const response = await documentAPI.getHistory()
      setDocuments(response.data.documents || [])
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to fetch documents')
    } finally {
      setLoading(false)
    }
  }

  const handleDownload = async (documentId) => {
    try {
      const response = await documentAPI.downloadDocument(documentId)
      const blob = new Blob([response.data], { type: 'application/pdf' })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `document-${documentId}.pdf`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
      toast.success(t('success.documentDownloaded'))
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to download document')
    }
  }

  const handleDelete = async (documentId) => {
    if (!window.confirm(t('dashboard.deleteConfirm'))) {
      return
    }

    try {
      await documentAPI.deleteDocument(documentId)
      setDocuments(documents.filter((doc) => doc._id !== documentId))
      toast.success(t('dashboard.deleted'))
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete document')
    }
  }

  const handleView = (document) => {
    setSelectedDocument(document)
    setShowModal(true)
  }

  const documentTypes = ['all', 'fir', 'rti', 'rent', 'verification', 'kyc']

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-4">{t('dashboard.title')}</h1>
          
          {/* Filters and Search */}
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1">
              <input
                type="text"
                placeholder={t('dashboard.search')}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input-field"
              />
            </div>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="input-field md:w-48"
            >
              {documentTypes.map((type) => (
                <option key={type} value={type}>
                  {t(`dashboard.${type === 'all' ? 'all' : type}`) || type.toUpperCase()}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        ) : filteredDocuments.length === 0 ? (
          <div className="card text-center py-12">
            <p className="text-gray-500 text-lg mb-4">{t('dashboard.noDocuments')}</p>
            <button
              onClick={() => navigate('/')}
              className="btn-primary"
            >
              {t('dashboard.createFirst')}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDocuments.map((document) => (
              <DocumentCard
                key={document._id}
                document={document}
                onView={handleView}
                onDownload={handleDownload}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}

        {/* Document Details Modal */}
        {showModal && selectedDocument && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-2xl font-bold capitalize">{selectedDocument.documentType}</h2>
                  <button
                    onClick={() => setShowModal(false)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                
                <div className="space-y-2 mb-6">
                  <p className="text-sm text-gray-500">
                    Created: {new Date(selectedDocument.createdAt).toLocaleString()}
                  </p>
                  <p className="text-sm text-gray-500">
                    Status: {selectedDocument.status || 'Generated'}
                  </p>
                </div>
                
                <div className="border-t pt-4">
                  <h3 className="font-semibold mb-2">Form Data:</h3>
                  <pre className="bg-gray-50 p-4 rounded text-sm overflow-x-auto">
                    {JSON.stringify(selectedDocument.formData, null, 2)}
                  </pre>
                </div>
                
                <div className="flex gap-4 mt-6">
                  <button
                    onClick={() => handleDownload(selectedDocument._id)}
                    className="btn-primary flex-1"
                  >
                    {t('form.download')}
                  </button>
                  <button
                    onClick={() => {
                      setShowModal(false)
                      handleDelete(selectedDocument._id)
                    }}
                    className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
                  >
                    {t('dashboard.delete')}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Dashboard

