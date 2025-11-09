const express = require('express')
const router = express.Router()
const { queryChat } = require('../controllers/chatController')

// @route   POST /api/chat/query
// @desc    Process chat query
// @access  Public (can be made private with auth middleware)
router.post('/query', queryChat)

module.exports = router


