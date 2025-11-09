const axios = require('axios')
const Query = require('../models/Query')

// Intent detection keywords
const intentKeywords = {
  FIR: ['fir', 'first information report', 'police complaint', 'file complaint', 'report crime'],
  RTI: ['rti', 'right to information', 'information request', 'government information'],
  RENT: ['rent', 'rental', 'lease', 'tenancy', 'rent agreement'],
  VERIFICATION: ['verification', 'police verification', 'character certificate', 'background check'],
  KYC: ['kyc', 'know your customer', 'bank update', 'account update', 'banking document'],
}

const detectIntent = (query) => {
  const queryLower = query.toLowerCase()
  
  for (const [intent, keywords] of Object.entries(intentKeywords)) {
    if (keywords.some((keyword) => queryLower.includes(keyword))) {
      return intent
    }
  }
  
  return 'GENERAL'
}

const getSuggestedForm = (intent) => {
  const formMap = {
    FIR: 'FIR',
    RTI: 'RTI',
    RENT: 'RENT',
    VERIFICATION: 'VERIFICATION',
    KYC: 'KYC',
  }
  return formMap[intent] || null
}

const queryChat = async (req, res) => {
  try {
    const { query, language = 'en', userId } = req.body

    if (!query || query.trim().length === 0) {
      return res.status(400).json({ message: 'Query is required' })
    }

    // Detect intent
    const detectedIntent = detectIntent(query)
    const suggestedForm = getSuggestedForm(detectedIntent)

    // System prompt for AI
    const systemPrompt = `You are a helpful legal assistant for Indian citizens. You help them understand how to file legal documents like FIR, RTI, Rent Agreements, Police Verification, and KYC updates. Provide clear, concise, and helpful guidance in ${language === 'hi' ? 'Hindi' : 'English'}. If the user is asking about a specific document type, provide step-by-step guidance.`

    let aiResponse = ''

    // Try Claude API first, fallback to OpenAI or simple response
    if (process.env.CLAUDE_API_KEY && process.env.CLAUDE_API_KEY !== 'your_claude_api_key') {
      try {
        const claudeResponse = await axios.post(
          'https://api.anthropic.com/v1/messages',
          {
            model: 'claude-3-sonnet-20240229',
            max_tokens: 1024,
            messages: [
              { role: 'user', content: query },
            ],
            system: systemPrompt,
          },
          {
            headers: {
              'x-api-key': process.env.CLAUDE_API_KEY,
              'anthropic-version': '2023-06-01',
              'Content-Type': 'application/json',
            },
          }
        )
        aiResponse = claudeResponse.data.content[0].text
      } catch (claudeError) {
        console.error('Claude API error:', claudeError.message)
        // Fallback response
        aiResponse = generateFallbackResponse(query, detectedIntent, language)
      }
    } else {
      // Fallback response when API key not configured
      aiResponse = generateFallbackResponse(query, detectedIntent, language)
    }

    // Save query to database
    const savedQuery = await Query.create({
      userId: userId || null,
      queryText: query,
      detectedIntent,
      response: aiResponse,
      language,
      extractedEntities: {},
    })

    res.json({
      message: 'Query processed successfully',
      response: aiResponse,
      detectedIntent,
      suggestedForm,
      queryId: savedQuery._id,
    })
  } catch (error) {
    console.error('Chat query error:', error)
    res.status(500).json({ message: 'Failed to process query' })
  }
}

const generateFallbackResponse = (query, intent, language) => {
  const responses = {
    en: {
      FIR: 'To file an FIR, you need to visit your local police station with details of the incident including date, time, location, and a description of what happened. You can use our FIR form to generate a professional document.',
      RTI: 'To file an RTI application, you need to identify the Public Information Officer of the department you want information from. You can use our RTI form to generate a proper application.',
      RENT: 'A rent agreement is a legal document between landlord and tenant. It should include property details, rent amount, security deposit, lease duration, and terms. Use our Rent Agreement form to generate one.',
      VERIFICATION: 'Police verification is required for various purposes like passport, job, visa, etc. You need to provide personal details, address, and ID proof. Use our Police Verification form.',
      KYC: 'KYC update is required when you need to update your banking information like address, contact details, or documents. Use our KYC Update form to generate a request letter.',
      GENERAL: 'I can help you with legal documents like FIR, RTI, Rent Agreements, Police Verification, and KYC updates. What would you like to know?',
    },
    hi: {
      FIR: 'एफआईआर दाखिल करने के लिए, आपको अपने स्थानीय पुलिस स्टेशन पर घटना की जानकारी के साथ जाना होगा। हमारे एफआईआर फॉर्म का उपयोग करें।',
      RTI: 'आरटीआई आवेदन दाखिल करने के लिए, आपको संबंधित विभाग के सूचना अधिकारी की पहचान करनी होगी। हमारे आरटीआई फॉर्म का उपयोग करें।',
      RENT: 'किराया समझौता मकान मालिक और किरायेदार के बीच एक कानूनी दस्तावेज है। हमारे किराया समझौता फॉर्म का उपयोग करें।',
      VERIFICATION: 'पुलिस सत्यापन पासपोर्ट, नौकरी, वीजा आदि के लिए आवश्यक है। हमारे पुलिस सत्यापन फॉर्म का उपयोग करें।',
      KYC: 'केवाईसी अपडेट बैंकिंग जानकारी अपडेट करने के लिए आवश्यक है। हमारे केवाईसी अपडेट फॉर्म का उपयोग करें।',
      GENERAL: 'मैं आपकी एफआईआर, आरटीआई, किराया समझौता, पुलिस सत्यापन और केवाईसी अपडेट जैसे कानूनी दस्तावेजों में मदद कर सकता हूं।',
    },
  }

  return responses[language]?.[intent] || responses[language]?.GENERAL || responses.en.GENERAL
}

module.exports = {
  queryChat,
}

