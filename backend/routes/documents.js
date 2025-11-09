const express = require('express')
const router = express.Router()
const auth = require('../middleware/auth')
const {
  generateFIRDocument,
  generateRTIDocument,
  generateRentDocument,
  generateVerificationDocument,
  generateKYCDocument,
  getDocumentHistory,
  getDocument,
  downloadDocument,
  deleteDocument,
} = require('../controllers/documentController')

// All document routes require authentication
router.use(auth)

// Generate documents
router.post('/generate/fir', generateFIRDocument)
router.post('/generate/rti', generateRTIDocument)
router.post('/generate/rent', generateRentDocument)
router.post('/generate/verification', generateVerificationDocument)
router.post('/generate/kyc', generateKYCDocument)

// Document management
router.get('/history', getDocumentHistory)
router.get('/:id', getDocument)
router.get('/:id/download', downloadDocument)
router.delete('/:id', deleteDocument)

module.exports = router


