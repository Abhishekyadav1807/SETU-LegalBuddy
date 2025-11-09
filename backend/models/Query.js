const mongoose = require('mongoose')

const querySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
    queryText: {
      type: String,
      required: true,
    },
    detectedIntent: {
      type: String,
      enum: ['FIR', 'RTI', 'RENT', 'VERIFICATION', 'KYC', 'GENERAL'],
      default: 'GENERAL',
    },
    response: {
      type: String,
      required: true,
    },
    language: {
      type: String,
      enum: ['en', 'hi', 'mr', 'bh', 'ta'],
      default: 'en',
    },
    extractedEntities: {
      type: mongoose.Schema.Types.Mixed,
    },
  },
  {
    timestamps: true,
  }
)

// Index for efficient queries
querySchema.index({ userId: 1, timestamp: -1 })

module.exports = mongoose.model('Query', querySchema)


