const Document = require('../models/Document')
const {
  generateFIR,
  generateRTI,
  generateRent,
  generateVerification,
  generateKYC,
} = require('../utils/pdfGenerator')
const { sanitizeObject } = require('../utils/validators')
const path = require('path')
const fs = require('fs')

// Generate FIR document
const generateFIRDocument = async (req, res) => {
  try {
    const formData = sanitizeObject(req.body)

    // Generate PDF
    const { filepath, filename } = await generateFIR(formData)

    // Save to database
    const document = await Document.create({
      userId: req.user._id,
      documentType: 'FIR',
      formData,
      pdfPath: filepath,
      status: 'Generated',
    })

    res.status(201).json({
      message: 'FIR document generated successfully',
      documentId: document._id,
      downloadUrl: `/api/documents/${document._id}/download`,
    })
  } catch (error) {
    console.error('Generate FIR error:', error)
    res.status(500).json({ message: 'Failed to generate FIR document' })
  }
}

// Generate RTI document
const generateRTIDocument = async (req, res) => {
  try {
    const formData = sanitizeObject(req.body)

    const { filepath, filename } = await generateRTI(formData)

    const document = await Document.create({
      userId: req.user._id,
      documentType: 'RTI',
      formData,
      pdfPath: filepath,
      status: 'Generated',
    })

    res.status(201).json({
      message: 'RTI document generated successfully',
      documentId: document._id,
      downloadUrl: `/api/documents/${document._id}/download`,
    })
  } catch (error) {
    console.error('Generate RTI error:', error)
    res.status(500).json({ message: 'Failed to generate RTI document' })
  }
}

// Generate Rent Agreement
const generateRentDocument = async (req, res) => {
  try {
    const formData = sanitizeObject(req.body)

    const { filepath, filename } = await generateRent(formData)

    const document = await Document.create({
      userId: req.user._id,
      documentType: 'RENT',
      formData,
      pdfPath: filepath,
      status: 'Generated',
    })

    res.status(201).json({
      message: 'Rent agreement generated successfully',
      documentId: document._id,
      downloadUrl: `/api/documents/${document._id}/download`,
    })
  } catch (error) {
    console.error('Generate Rent error:', error)
    res.status(500).json({ message: 'Failed to generate rent agreement' })
  }
}

// Generate Police Verification
const generateVerificationDocument = async (req, res) => {
  try {
    const formData = sanitizeObject(req.body)

    const { filepath, filename } = await generateVerification(formData)

    const document = await Document.create({
      userId: req.user._id,
      documentType: 'VERIFICATION',
      formData,
      pdfPath: filepath,
      status: 'Generated',
    })

    res.status(201).json({
      message: 'Verification document generated successfully',
      documentId: document._id,
      downloadUrl: `/api/documents/${document._id}/download`,
    })
  } catch (error) {
    console.error('Generate Verification error:', error)
    res.status(500).json({ message: 'Failed to generate verification document' })
  }
}

// Generate KYC Update
const generateKYCDocument = async (req, res) => {
  try {
    const formData = sanitizeObject(req.body)

    const { filepath, filename } = await generateKYC(formData)

    const document = await Document.create({
      userId: req.user._id,
      documentType: 'KYC',
      formData,
      pdfPath: filepath,
      status: 'Generated',
    })

    res.status(201).json({
      message: 'KYC update document generated successfully',
      documentId: document._id,
      downloadUrl: `/api/documents/${document._id}/download`,
    })
  } catch (error) {
    console.error('Generate KYC error:', error)
    res.status(500).json({ message: 'Failed to generate KYC document' })
  }
}

// Get document history
const getDocumentHistory = async (req, res) => {
  try {
    const documents = await Document.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .select('-pdfPath')

    res.json({
      message: 'Documents retrieved successfully',
      documents,
    })
  } catch (error) {
    console.error('Get history error:', error)
    res.status(500).json({ message: 'Failed to retrieve documents' })
  }
}

// Get single document
const getDocument = async (req, res) => {
  try {
    const document = await Document.findOne({
      _id: req.params.id,
      userId: req.user._id,
    }).select('-pdfPath')

    if (!document) {
      return res.status(404).json({ message: 'Document not found' })
    }

    res.json({ document })
  } catch (error) {
    console.error('Get document error:', error)
    res.status(500).json({ message: 'Failed to retrieve document' })
  }
}

// Download document
const downloadDocument = async (req, res) => {
  try {
    const document = await Document.findOne({
      _id: req.params.id,
      userId: req.user._id,
    })

    if (!document) {
      return res.status(404).json({ message: 'Document not found' })
    }

    if (!fs.existsSync(document.pdfPath)) {
      return res.status(404).json({ message: 'PDF file not found' })
    }

    // Update status to Downloaded
    document.status = 'Downloaded'
    await document.save()

    res.download(document.pdfPath, (err) => {
      if (err) {
        console.error('Download error:', err)
        res.status(500).json({ message: 'Failed to download document' })
      }
    })
  } catch (error) {
    console.error('Download error:', error)
    res.status(500).json({ message: 'Failed to download document' })
  }
}

// Delete document
const deleteDocument = async (req, res) => {
  try {
    const document = await Document.findOne({
      _id: req.params.id,
      userId: req.user._id,
    })

    if (!document) {
      return res.status(404).json({ message: 'Document not found' })
    }

    // Delete PDF file
    if (fs.existsSync(document.pdfPath)) {
      fs.unlinkSync(document.pdfPath)
    }

    // Delete from database
    await Document.deleteOne({ _id: document._id })

    res.json({ message: 'Document deleted successfully' })
  } catch (error) {
    console.error('Delete error:', error)
    res.status(500).json({ message: 'Failed to delete document' })
  }
}

module.exports = {
  generateFIRDocument,
  generateRTIDocument,
  generateRentDocument,
  generateVerificationDocument,
  generateKYCDocument,
  getDocumentHistory,
  getDocument,
  downloadDocument,
  deleteDocument,
}


