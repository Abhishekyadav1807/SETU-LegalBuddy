const mongoose = require('mongoose')

const documentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    documentType: {
      type: String,
      required: true,
      enum: ['FIR', 'RTI', 'RENT', 'VERIFICATION', 'KYC'],
      index: true,
    },
    formData: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    pdfPath: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['Generated', 'Downloaded'],
      default: 'Generated',
    },
  },
  {
    timestamps: true,
  }
)

// Index for efficient queries
documentSchema.index({ userId: 1, createdAt: -1 })

module.exports = mongoose.model('Document', documentSchema)


