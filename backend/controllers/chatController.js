const axios = require('axios')
const Query = require('../models/Query')

// Emergency/Urgent keywords - highest priority (English + Hindi)
const emergencyKeywords = [
  // English
  'kidnap', 'kidnapped', 'kidnapping', 'abduction', 'abducted',
  'murder', 'killing', 'killed', 'homicide', 'death threat',
  'rape', 'sexual assault', 'molestation', 'abuse',
  'suicide', 'suicidal', 'self harm',
  'bomb', 'terrorism', 'terrorist', 'explosive',
  'emergency', 'urgent', 'immediate', 'help now', 'danger',
  // Hindi
  'अपहरण', 'अपहरणकर्ता', 'हत्या', 'मार डाला', 'हत्या कर दी',
  'बलात्कार', 'यौन उत्पीड़न', 'दुर्व्यवहार',
  'आत्महत्या', 'आत्मघाती',
  'बम', 'आतंकवाद', 'आतंकवादी',
  'आपातकाल', 'तत्काल', 'तुरंत', 'अभी मदद', 'खतरा',
  'गायब', 'लापता', 'मिसिंग', 'गुमशुदा'
]

// Intent keywords organized by priority (English + Hindi)
const intentKeywords = {
  FIR: [
    // English
    'fir', 'first information report', 'police complaint', 'file complaint', 
    'report crime', 'stolen', 'lost', 'theft', 'robbery', 'assault', 'accident',
    'incident', 'police report', 'file fir', 'lodge complaint', 'report to police',
    'missing', 'phone lost', 'bike stolen', 'car stolen', 'complaint police',
    'money lost', 'cash lost', 'wallet lost', 'purse lost', 'document lost',
    'fight', 'brawl', 'attack', 'harassment', 'threat', 'fraud', 'cheat',
    'scam', 'violence', 'hit', 'beaten', 'injured',
    'damage', 'vandalism', 'burglary', 'break in', 'snatched', 'pickpocket',
    'missing person', 'disappeared', 'vanished',
    // Hindi
    'एफआईआर', 'प्रथम सूचना रिपोर्ट', 'पुलिस शिकायत', 'शिकायत दर्ज',
    'अपराध रिपोर्ट', 'चोरी', 'खो', 'लुट', 'डकैती', 'हमला', 'दुर्घटना',
    'घटना', 'पुलिस रिपोर्ट', 'शिकायत करें', 'पुलिस में शिकायत',
    'गायब', 'फोन खो', 'बाइक चोरी', 'कार चोरी', 'पुलिस शिकायत',
    'पैसा खो', 'नकद खो', 'बटुआ खो', 'पर्स खो', 'दस्तावेज खो',
    'झगड़ा', 'मारपीट', 'हमला', 'उत्पीड़न', 'धमकी', 'धोखाधड़ी', 'ठगी',
    'हिंसा', 'मारा', 'पीटा', 'घायल',
    'नुकसान', 'तोड़फोड़', 'सेंधमारी', 'छीन', 'जेबकतरा',
    'गुमशुदा व्यक्ति', 'गायब हो गया', 'लापता'
  ],
  RTI: [
    // English
    'rti', 'right to information', 'information request', 'government information',
    'public information', 'government data', 'file rti', 'rti application',
    'government records', 'public records', 'transparency', 'information act',
    // Hindi
    'आरटीआई', 'सूचना का अधिकार', 'सूचना अनुरोध', 'सरकारी जानकारी',
    'सार्वजनिक जानकारी', 'सरकारी डेटा', 'आरटीआई दाखिल', 'आरटीआई आवेदन',
    'सरकारी रिकॉर्ड', 'सार्वजनिक रिकॉर्ड', 'पारदर्शिता', 'सूचना अधिकार अधिनियम'
  ],
  RENT: [
    // English
    'rent', 'rental', 'lease', 'tenancy', 'rent agreement', 'rental agreement',
    'lease agreement', 'tenant', 'landlord', 'renting', 'rental contract',
    'house rent', 'apartment rent', 'property rent', 'room rent',
    // Hindi
    'किराया', 'किरायेदारी', 'पट्टा', 'किराया समझौता', 'किराया अनुबंध',
    'किरायेदार', 'मकान मालिक', 'किराए पर', 'घर का किराया', 'कमरे का किराया'
  ],
  VERIFICATION: [
    // English
    'verification', 'police verification', 'character certificate', 'background check',
    'police clearance', 'character verification', 'verification certificate',
    'passport verification', 'job verification', 'tenant verification',
    // Hindi
    'सत्यापन', 'पुलिस सत्यापन', 'चरित्र प्रमाणपत्र', 'पृष्ठभूमि जांच',
    'पुलिस क्लीयरेंस', 'चरित्र सत्यापन', 'सत्यापन प्रमाणपत्र',
    'पासपोर्ट सत्यापन', 'नौकरी सत्यापन', 'किरायेदार सत्यापन'
  ],
  KYC: [
    // English
    'kyc', 'know your customer', 'bank update', 'account update', 'banking document',
    'update bank', 'change address bank', 'update kyc', 'bank kyc',
    'bank account update', 'change bank details',
    // Hindi
    'केवाईसी', 'अपने ग्राहक को जानें', 'बैंक अपडेट', 'खाता अपडेट', 'बैंकिंग दस्तावेज',
    'बैंक अपडेट करें', 'पता बदलें', 'केवाईसी अपडेट', 'बैंक केवाईसी',
    'बैंक खाता अपडेट', 'बैंक विवरण बदलें'
  ],
}

// Context patterns for better understanding (English + Hindi)
const contextPatterns = {
  moneyRelated: [
    // English
    'rs', 'rupees', 'rupee', 'money', 'cash', 'amount', '₹', 'thousand', 'lakh', 'crore',
    // Hindi
    'रुपये', 'रुपया', 'पैसा', 'नकद', 'राशि', 'हज़ार', 'लाख', 'करोड़', '₹'
  ],
  incidentRelated: [
    // English
    'happened', 'occurred', 'took place', 'went', 'got', 'faced', 'experienced',
    // Hindi
    'हुआ', 'हुई', 'हुआ था', 'गया', 'गई', 'का सामना', 'अनुभव'
  ],
  timeRelated: [
    // English
    'yesterday', 'today', 'recently', 'ago', 'back', 'when', 'time',
    // Hindi
    'कल', 'आज', 'हाल ही में', 'पहले', 'समय', 'कब', 'तारीख'
  ],
  locationRelated: [
    // English
    'at', 'in', 'near', 'place', 'location', 'where', 'area',
    // Hindi
    'पर', 'में', 'के पास', 'जगह', 'स्थान', 'कहाँ', 'क्षेत्र'
  ],
}

// Check for emergency situations
const isEmergency = (query) => {
  const queryLower = query.toLowerCase()
  return emergencyKeywords.some(keyword => queryLower.includes(keyword))
}

// Detect intent with priority: Emergency > Specific Intent > Context > General
const detectIntent = (query) => {
  const queryLower = query.toLowerCase()
  const queryWords = queryLower.split(/\s+/)
  
  // Priority 1: Check for emergencies (always return FIR with emergency flag)
  if (isEmergency(query)) {
    return { intent: 'FIR', isEmergency: true }
  }
  
  // Priority 2: Check for specific keywords
  for (const [intent, keywords] of Object.entries(intentKeywords)) {
    if (keywords.some((keyword) => queryLower.includes(keyword))) {
      return { intent, isEmergency: false }
    }
  }
  
  // Priority 3: Context-based detection for FIR (English + Hindi)
  const hasMoney = contextPatterns.moneyRelated.some(word => queryLower.includes(word))
  const hasIncident = contextPatterns.incidentRelated.some(word => queryLower.includes(word))
  const hasLost = queryLower.includes('lost') || queryLower.includes('lose') || 
                  queryLower.includes('खो') || queryLower.includes('गुम') || queryLower.includes('खो गया') ||
                  queryLower.includes('खो दिया') || queryLower.includes('खो गई')
  const hasFight = queryLower.includes('fight') || queryLower.includes('brawl') || queryLower.includes('quarrel') ||
                   queryLower.includes('झगड़ा') || queryLower.includes('मारपीट') || queryLower.includes('हमला')
  const hasProblem = queryLower.includes('problem') || queryLower.includes('issue') || queryLower.includes('trouble') ||
                     queryLower.includes('समस्या') || queryLower.includes('मुसीबत') || queryLower.includes('परेशानी')
  const hasStolen = queryLower.includes('stolen') || queryLower.includes('theft') ||
                    queryLower.includes('चोरी') || queryLower.includes('लुट') || queryLower.includes('डकैती') ||
                    queryLower.includes('चोरी हो') || queryLower.includes('चुरा')
  
  // If user mentions losing money, stolen items, or getting into a fight, it's likely FIR
  if ((hasMoney && hasLost) || hasFight || hasStolen || (hasIncident && hasProblem)) {
    return { intent: 'FIR', isEmergency: false }
  }
  
  return { intent: 'GENERAL', isEmergency: false }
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

// Acknowledgment/Short response patterns (English + Hindi)
const acknowledgmentPatterns = {
  positive: [
    // English
    'ok', 'okay', 'yes', 'yeah', 'yep', 'sure', 'alright', 'fine', 'good', 'great', 'perfect',
    // Hindi
    'हां', 'हाँ', 'ठीक', 'ठीक है', 'अच्छा', 'अच्छा है', 'बढ़िया', 'सही', 'सही है', 'ओके', 'ओके है'
  ],
  thanks: [
    // English
    'thanks', 'thank you', 'thank', 'thx',
    // Hindi
    'धन्यवाद', 'शुक्रिया', 'थैंक्स', 'थैंक यू'
  ],
  negative: [
    // English
    'no', 'nope', 'nah',
    // Hindi
    'नहीं', 'न', 'नही'
  ],
  confirmation: [
    // English
    'got it', 'understood', 'i see', 'clear',
    // Hindi
    'समझ गया', 'समझा', 'ठीक है', 'सही', 'बस', 'यही', 'कुछ नहीं', 'कुछ नही', 'यही है'
  ]
}

// Check if query is a short acknowledgment
const isAcknowledgment = (query) => {
  const queryLower = query.toLowerCase().trim()
  const words = queryLower.split(/\s+/)
  
  // Single word acknowledgments
  if (words.length <= 2) {
    return Object.values(acknowledgmentPatterns).some(patternArray => 
      patternArray.some(pattern => queryLower === pattern || queryLower.includes(pattern))
    )
  }
  
  return false
}

// Get acknowledgment type
const getAcknowledgmentType = (query) => {
  const queryLower = query.toLowerCase().trim()
  
  if (acknowledgmentPatterns.thanks.some(pattern => queryLower.includes(pattern))) {
    return 'thanks'
  }
  if (acknowledgmentPatterns.positive.some(pattern => queryLower.includes(pattern))) {
    return 'positive'
  }
  if (acknowledgmentPatterns.negative.some(pattern => queryLower.includes(pattern))) {
    return 'negative'
  }
  if (acknowledgmentPatterns.confirmation.some(pattern => queryLower.includes(pattern))) {
    return 'confirmation'
  }
  
  return 'positive' // default
}

const queryChat = async (req, res) => {
  try {
    const { query, language = 'en', userId, previousIntent = null, previousQuery = null } = req.body

    if (!query || query.trim().length === 0) {
      return res.status(400).json({ message: 'Query is required' })
    }

    // Check if this is an acknowledgment to previous message
    const isAck = isAcknowledgment(query)
    let detectedIntent, isEmergency, suggestedForm
    
    if (isAck && previousIntent && previousIntent !== 'GENERAL') {
      // Use previous intent for context-aware acknowledgment response
      detectedIntent = previousIntent
      isEmergency = false
      suggestedForm = getSuggestedForm(previousIntent)
    } else {
      // Detect intent normally
      const intentResult = detectIntent(query)
      detectedIntent = intentResult.intent
      isEmergency = intentResult.isEmergency
      suggestedForm = getSuggestedForm(detectedIntent)
    }

    // Generate response based on intent and emergency status
    let aiResponse = ''
    
    // Handle acknowledgments with context
    if (isAck && previousIntent && previousIntent !== 'GENERAL') {
      const ackType = getAcknowledgmentType(query)
      aiResponse = generateAcknowledgmentResponse(previousIntent, ackType, language, previousQuery)
    }
    // Handle emergency situations with priority
    else if (isEmergency) {
      aiResponse = generateEmergencyResponse(query, language)
    } else {
      // Try Claude API first, fallback to rule-based response
      if (process.env.CLAUDE_API_KEY && process.env.CLAUDE_API_KEY !== 'your_claude_api_key') {
        try {
          const systemPrompt = `You are a helpful legal assistant for Indian citizens. You help them understand how to file legal documents like FIR, RTI, Rent Agreements, Police Verification, and KYC updates. Provide clear, concise, and helpful guidance in ${language === 'hi' ? 'Hindi' : 'English'}. If the user is asking about a specific document type, provide step-by-step guidance.`
          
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
          // Fallback to rule-based response
          aiResponse = generateFallbackResponse(query, detectedIntent, language, previousIntent)
        }
      } else {
        // Rule-based response when API key not configured
        aiResponse = generateFallbackResponse(query, detectedIntent, language, previousIntent)
      }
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

// Generate context-aware acknowledgment responses
const generateAcknowledgmentResponse = (previousIntent, ackType, language, previousQuery = null) => {
  const wasEmergency = previousIntent === 'FIR' && previousQuery && isEmergency(previousQuery)
  
  if (language === 'hi') {
    if (ackType === 'thanks') {
      if (previousIntent === 'FIR' || wasEmergency) {
        return 'आपका स्वागत है। यदि आपको एफआईआर प्रक्रिया या किसी अन्य दस्तावेज में मदद चाहिए, तो मैं यहां हूं।'
      }
      if (previousIntent === 'RTI') {
        return 'आपका स्वागत है। यदि आपको आरटीआई आवेदन या किसी अन्य दस्तावेज में मदद चाहिए, तो मैं यहां हूं।'
      }
      return 'आपका स्वागत है। यदि आपको किसी अन्य मदद की आवश्यकता हो, तो बताएं।'
    }
    
    if (ackType === 'positive' || ackType === 'confirmation') {
      if (previousIntent === 'FIR' || wasEmergency) {
        return 'क्या आप मुझे इस मामले के लिए एफआईआर दस्तावेज बनाने में मदद करना चाहेंगे? मैं आपको एक पेशेवर दस्तावेज बनाने में मदद कर सकता हूं।'
      }
      if (previousIntent === 'RTI') {
        return 'क्या आप मुझे आरटीआई आवेदन बनाने में मदद करना चाहेंगे? मैं आपको एक उचित आवेदन बनाने में मदद कर सकता हूं।'
      }
      if (previousIntent === 'RENT') {
        return 'क्या आप मुझे किराया समझौता बनाने में मदद करना चाहेंगे? मैं आपको एक पेशेवर समझौता दस्तावेज बनाने में मदद कर सकता हूं।'
      }
      return 'क्या आप मुझे दस्तावेज बनाने में मदद करना चाहेंगे?'
    }
    
    return 'मैं यहां आपकी मदद के लिए हूं। क्या आप कुछ और जानना चाहेंगे?'
  }
  
  // English responses
  if (ackType === 'thanks') {
    if (previousIntent === 'FIR' || wasEmergency) {
      return 'You\'re welcome. I\'m here if you need help with the FIR process or any other document.'
    }
    if (previousIntent === 'RTI') {
      return 'You\'re welcome. I\'m here if you need help with the RTI application or any other document.'
    }
    if (previousIntent === 'RENT') {
      return 'You\'re welcome. I\'m here if you need help with the rent agreement or any other document.'
    }
    return 'You\'re welcome. If you need any other help, feel free to ask.'
  }
  
  if (ackType === 'positive' || ackType === 'confirmation') {
    if (previousIntent === 'FIR' || wasEmergency) {
      return 'Would you like me to help you generate the FIR document for this case? I can help you create a professional document with all the necessary details.'
    }
    if (previousIntent === 'RTI') {
      return 'Would you like me to help you generate the RTI application? I can help you create a proper application with all required details.'
    }
    if (previousIntent === 'RENT') {
      return 'Would you like me to help you generate the rent agreement? I can help you create a professional rental contract document.'
    }
    if (previousIntent === 'VERIFICATION') {
      return 'Would you like me to help you generate the police verification request? I can help you create the document.'
    }
    if (previousIntent === 'KYC') {
      return 'Would you like me to help you generate the KYC update request? I can help you create the document for your bank.'
    }
    return 'Would you like me to help you generate the document?'
  }
  
  if (ackType === 'negative') {
    return 'No problem. Is there anything else I can help you with?'
  }
  
  return 'Is there anything else I can help you with?'
}

// Emergency response generator
const generateEmergencyResponse = (query, language) => {
  const queryLower = query.toLowerCase()
  
  if (language === 'hi') {
    if (queryLower.includes('kidnap') || queryLower.includes('abduction') || queryLower.includes('अपहरण')) {
      return 'यह एक गंभीर मामला है। कृपया तुरंत पुलिस से संपर्क करें (भारत में 112 डायल करें) और अपहरण या लापता व्यक्ति के लिए एफआईआर दर्ज करें। हमारे एफआईआर फॉर्म का उपयोग करके आप तुरंत एक दस्तावेज बना सकते हैं।'
    }
    if (queryLower.includes('murder') || queryLower.includes('killing') || queryLower.includes('हत्या')) {
      return 'यह एक बहुत गंभीर मामला है। कृपया तुरंत पुलिस से संपर्क करें (112) और हत्या के मामले में एफआईआर दर्ज करें। सभी जानकारी और गवाहों के विवरण शामिल करें।'
    }
    if (queryLower.includes('rape') || queryLower.includes('sexual assault') || queryLower.includes('बलात्कार')) {
      return 'यह एक गंभीर अपराध है। कृपया तुरंत पुलिस से संपर्क करें (112) और महिला हेल्पलाइन 1091 पर भी कॉल करें। एफआईआर दर्ज करना महत्वपूर्ण है।'
    }
    return 'यह एक गंभीर स्थिति लगती है। कृपया तुरंत पुलिस से संपर्क करें (भारत में 112) और आपातकालीन सेवाओं से मदद लें। आप हमारे एफआईआर फॉर्म का उपयोग करके एक दस्तावेज बना सकते हैं।'
  }
  
  // English emergency responses
  if (queryLower.includes('kidnap') || queryLower.includes('abduction')) {
    return 'This is a serious matter. Please contact the police immediately (dial 112 in India) and file an FIR for kidnapping or missing person. You can use our FIR form to generate the document right away.'
  }
  if (queryLower.includes('murder') || queryLower.includes('killing') || queryLower.includes('homicide')) {
    return 'This is a very serious matter. Please contact the police immediately (dial 112) and file an FIR for the murder case. Include all information and witness details. Our FIR form can help you create the document.'
  }
  if (queryLower.includes('rape') || queryLower.includes('sexual assault')) {
    return 'This is a serious crime. Please contact the police immediately (dial 112) and also call the women\'s helpline 1091. Filing an FIR is crucial. Our FIR form can help you document this properly.'
  }
  if (queryLower.includes('suicide') || queryLower.includes('suicidal')) {
    return 'If someone is in immediate danger, please call emergency services (112) or suicide prevention helpline (9152987821). For documentation purposes, you may need to file an FIR. Please prioritize getting help first.'
  }
  return 'This appears to be a serious situation. Please contact the police immediately (dial 112 in India) and seek help from emergency services. You can use our FIR form to generate a document for filing the complaint.'
}

const generateFallbackResponse = (query, intent, language, previousIntent = null) => {
  const queryLower = query.toLowerCase()
  
  // More intelligent response generation based on query content
  const responses = {
    en: {
      FIR: generateFIRResponse(queryLower, language),
      RTI: generateRTIResponse(queryLower, language),
      RENT: generateRentResponse(queryLower, language),
      VERIFICATION: generateVerificationResponse(queryLower, language),
      KYC: generateKYCResponse(queryLower, language),
      GENERAL: generateGeneralResponse(queryLower, language, previousIntent),
    },
    hi: {
      FIR: generateFIRResponse(queryLower, language),
      RTI: generateRTIResponse(queryLower, language),
      RENT: generateRentResponse(queryLower, language),
      VERIFICATION: generateVerificationResponse(queryLower, language),
      KYC: generateKYCResponse(queryLower, language),
      GENERAL: generateGeneralResponse(queryLower, language, previousIntent),
    },
  }

  return responses[language]?.[intent] || responses[language]?.GENERAL || responses.en.GENERAL
}

const generateFIRResponse = (query, language) => {
  const queryLower = query.toLowerCase()
  
  // Detect specific scenarios with better pattern matching (English + Hindi)
  const isMoneyLost = (
    (queryLower.includes('money') || queryLower.includes('cash') || queryLower.includes('rs') || 
     queryLower.includes('rupees') || queryLower.includes('rupee') || 
     queryLower.includes('रुपये') || queryLower.includes('रुपया') || queryLower.includes('पैसा') ||
     queryLower.includes('नकद') || /\d+\s*(rs|rupees?|thousand|lakh|रुपये|हज़ार|लाख)/.test(queryLower)) && 
    (queryLower.includes('lost') || queryLower.includes('stolen') || queryLower.includes('missing') ||
     queryLower.includes('खो') || queryLower.includes('खो गया') || queryLower.includes('खो दिया') ||
     queryLower.includes('चोरी') || queryLower.includes('गुम'))
  )
  const isPhoneStolen = (queryLower.includes('phone') || queryLower.includes('फोन') || queryLower.includes('मोबाइल')) && 
                        (queryLower.includes('stolen') || queryLower.includes('lost') || queryLower.includes('snatched') ||
                         queryLower.includes('चोरी') || queryLower.includes('खो') || queryLower.includes('छीन'))
  const isItemLost = (
    (queryLower.includes('bike') || queryLower.includes('car') || queryLower.includes('vehicle') ||
     queryLower.includes('wallet') || queryLower.includes('purse') || queryLower.includes('document') ||
     queryLower.includes('laptop') || queryLower.includes('bag') ||
     queryLower.includes('बाइक') || queryLower.includes('कार') || queryLower.includes('वाहन') ||
     queryLower.includes('बटुआ') || queryLower.includes('पर्स') || queryLower.includes('दस्तावेज') ||
     queryLower.includes('लैपटॉप') || queryLower.includes('बैग')) &&
    (queryLower.includes('lost') || queryLower.includes('stolen') || queryLower.includes('missing') ||
     queryLower.includes('खो') || queryLower.includes('चोरी') || queryLower.includes('गुम'))
  )
  const isFight = queryLower.includes('fight') || queryLower.includes('brawl') || queryLower.includes('quarrel') || 
                  queryLower.includes('assault') || queryLower.includes('attack') || queryLower.includes('beaten') ||
                  queryLower.includes('झगड़ा') || queryLower.includes('मारपीट') || queryLower.includes('हमला') ||
                  queryLower.includes('पीटा') || queryLower.includes('मारा')
  const isTheft = queryLower.includes('theft') || queryLower.includes('robbery') || queryLower.includes('burglary') ||
                  queryLower.includes('snatched') || queryLower.includes('pickpocket') ||
                  queryLower.includes('चोरी') || queryLower.includes('डकैती') || queryLower.includes('लुट') ||
                  queryLower.includes('छीन') || queryLower.includes('जेबकतरा')
  const isAccident = queryLower.includes('accident') || queryLower.includes('crash') || queryLower.includes('collision') ||
                     queryLower.includes('दुर्घटना') || queryLower.includes('हादसा')
  
  if (language === 'hi') {
    if (isMoneyLost) {
      return 'यदि आपका पैसा खो गया है या चोरी हो गई है, तो आपको तुरंत अपने निकटतम पुलिस स्टेशन में एफआईआर दर्ज करनी चाहिए। एफआईआर में खोई हुई राशि, समय, स्थान और अन्य विवरण शामिल करें। हमारे एफआईआर फॉर्म का उपयोग करके आप एक पेशेवर दस्तावेज बना सकते हैं।'
    }
    if (isItemLost) {
      return 'यदि आपकी कोई वस्तु खो गई है या चोरी हो गई है, तो तुरंत पुलिस में शिकायत दर्ज करें। एफआईआर में वस्तु का विवरण, खोने का समय और स्थान, और अन्य महत्वपूर्ण जानकारी शामिल करें। हमारे एफआईआर फॉर्म से आप एक पेशेवर दस्तावेज बना सकते हैं।'
    }
    if (isFight) {
      return 'यदि आपको किसी झगड़े, हमले या हिंसा का सामना करना पड़ा है, तो आपको पुलिस में एफआईआर दर्ज करनी चाहिए। घटना की पूरी जानकारी, समय, स्थान, और गवाहों के विवरण शामिल करें। हमारे एफआईआर फॉर्म का उपयोग करें।'
    }
    if (isTheft) {
      return 'चोरी या डकैती की स्थिति में तुरंत पुलिस में एफआईआर दर्ज करें। घटना की पूरी जानकारी, चोरी की गई वस्तुओं का विवरण, और संभावित सुराग शामिल करें। हमारे एफआईआर फॉर्म से एक पेशेवर दस्तावेज बनाएं।'
    }
    if (isAccident) {
      return 'दुर्घटना की स्थिति में, यदि कोई चोट या नुकसान हुआ है, तो पुलिस में एफआईआर दर्ज करें। दुर्घटना का समय, स्थान, वाहन विवरण और गवाहों की जानकारी शामिल करें।'
    }
    if (queryLower.includes('how') || queryLower.includes('कैसे')) {
      return 'एफआईआर दर्ज करने के लिए: 1) अपने निकटतम पुलिस स्टेशन जाएं, 2) घटना की पूरी जानकारी दें (तारीख, समय, स्थान, विवरण), 3) हमारे एफआईआर फॉर्म से एक पेशेवर दस्तावेज बनाएं जिसे आप पुलिस को दे सकते हैं।'
    }
    return 'किसी भी अपराध या घटना की रिपोर्ट करने के लिए एफआईआर (प्रथम सूचना रिपोर्ट) दर्ज करना महत्वपूर्ण है। आप हमारे एफआईआर फॉर्म का उपयोग करके घटना की सभी जानकारी के साथ एक पेशेवर दस्तावेज बना सकते हैं।'
  }
  
  // English responses - more contextual and specific
  if (isMoneyLost) {
    return 'If you\'ve lost money or cash, you should immediately file an FIR at your nearest police station. Include details like the amount lost, when and where it happened, and any relevant information. You can use our FIR form to generate a professional document with all necessary details that you can submit to the police.'
  }
  if (isPhoneStolen) {
    return 'You should file an FIR for theft with details like time, location, and IMEI number (if available). Include the phone model, color, and any distinguishing features. I can help you generate that document using our FIR form, which will include all the necessary information for the police complaint.'
  }
  if (isItemLost) {
    return 'If you\'ve lost or had something stolen (like a bike, car, wallet, etc.), file an FIR immediately. Include details about the item (make, model, color, serial numbers if available), when and where it was lost/stolen, and any identifying features. Our FIR form can help you create a professional document with all the required information.'
  }
  if (isFight) {
    return 'If you\'ve been involved in a fight, brawl, or assault, you should file an FIR. Include complete details of the incident: when and where it happened, who was involved, any injuries, and witness information if available. Use our FIR form to create a proper complaint document.'
  }
  if (isTheft) {
    return 'In case of theft or robbery, file an FIR immediately. Include details about what was stolen, when and where it happened, and any clues or suspects. Our FIR form can help you create a comprehensive complaint document.'
  }
  if (isAccident) {
    return 'If you\'ve been in an accident with injuries or significant damage, file an FIR. Include details about the time, location, vehicles involved, and any witnesses. Our FIR form can help you document the incident properly.'
  }
  if (queryLower.includes('how') || queryLower.includes('what to do') || queryLower.includes('procedure')) {
    return 'To file an FIR: 1) Visit your nearest police station, 2) Provide complete details of the incident (date, time, location, description, people involved), 3) Use our FIR form to generate a professional document that you can submit. Remember to keep a copy for your records.'
  }
  return 'To file an FIR (First Information Report) for any crime or incident, visit your local police station with complete details. Our FIR form can help you create a professional document with all necessary information including the incident description, date, time, location, and other relevant details.'
}

const generateRTIResponse = (query, language) => {
  const queryLower = query.toLowerCase()
  
  if (language === 'hi') {
    if (queryLower.includes('how') || queryLower.includes('कैसे') || queryLower.includes('online')) {
      return 'आरटीआई आवेदन ऑनलाइन https://rtionline.gov.in पर दाखिल किया जा सकता है, या आप हमारे आरटीआई फॉर्म का उपयोग करके एक पेशेवर आवेदन बना सकते हैं जिसे आप पोस्ट या ईमेल से भेज सकते हैं।'
    }
    return 'आरटीआई (सूचना का अधिकार) आवेदन दाखिल करने के लिए, आपको उस विभाग के सार्वजनिक सूचना अधिकारी (PIO) की पहचान करनी होगी जिससे आप जानकारी चाहते हैं। आप https://rtionline.gov.in पर ऑनलाइन आवेदन कर सकते हैं या हमारे आरटीआई फॉर्म का उपयोग कर सकते हैं।'
  }
  
  // English responses
  if (queryLower.includes('how') || queryLower.includes('online') || queryLower.includes('where')) {
    return 'You can file an RTI request online at https://rtionline.gov.in to seek official information from a government department. Alternatively, you can use our RTI form to generate a professional application that you can submit via post or email.'
  }
  return 'You can file an RTI (Right to Information) request at https://rtionline.gov.in to seek official information from a government department. You can also use our RTI form to generate a proper application with all required details that you can submit.'
}

const generateRentResponse = (query, language) => {
  if (language === 'hi') {
    return 'किराया समझौता मकान मालिक और किरायेदार के बीच एक कानूनी दस्तावेज है। इसमें संपत्ति का विवरण, किराया राशि, सुरक्षा जमा, पट्टे की अवधि और शर्तें शामिल होनी चाहिए। हमारे किराया समझौता फॉर्म का उपयोग करें।'
  }
  return 'A rent agreement is a legal document between landlord and tenant. It should include property details, rent amount, security deposit, lease duration, and terms. Use our Rent Agreement form to generate a professional rental contract.'
}

const generateVerificationResponse = (query, language) => {
  if (language === 'hi') {
    return 'पुलिस सत्यापन पासपोर्ट, नौकरी, वीजा आदि के लिए आवश्यक है। आपको व्यक्तिगत विवरण, पता और पहचान प्रमाण प्रदान करना होगा। हमारे पुलिस सत्यापन फॉर्म का उपयोग करें।'
  }
  return 'Police verification is required for various purposes like passport, job, visa, etc. You need to provide personal details, address, and ID proof. Use our Police Verification form to generate a verification request.'
}

const generateKYCResponse = (query, language) => {
  if (language === 'hi') {
    return 'केवाईसी अपडेट तब आवश्यक है जब आपको अपनी बैंकिंग जानकारी जैसे पता, संपर्क विवरण या दस्तावेज अपडेट करने की आवश्यकता हो। हमारे केवाईसी अपडेट फॉर्म का उपयोग करके एक अनुरोध पत्र बनाएं।'
  }
  return 'KYC update is required when you need to update your banking information like address, contact details, or documents. Use our KYC Update form to generate a request letter for your bank.'
}

// Response variations to avoid repetition
const greetingResponses = {
  en: [
    'Hello! I\'m your legal assistant. I can help you with legal documents like FIR, RTI, Rent Agreements, Police Verification, and KYC updates. What would you like to know?',
    'Hi there! I\'m here to help you with legal documents. I can assist with FIR, RTI, Rent Agreements, Police Verification, and KYC updates. How can I help you today?',
    'Hello! Welcome. I can guide you through creating legal documents such as FIR, RTI, Rent Agreements, Police Verification, and KYC updates. What do you need help with?'
  ],
  hi: [
    'नमस्ते! मैं आपका कानूनी सहायक हूं। मैं एफआईआर, आरटीआई, किराया समझौता, पुलिस सत्यापन और केवाईसी अपडेट जैसे कानूनी दस्तावेजों में मदद कर सकता हूं। आप किस बारे में जानना चाहते हैं?',
    'नमस्कार! मैं आपकी कानूनी दस्तावेजों में सहायता कर सकता हूं। मैं एफआईआर, आरटीआई, किराया समझौता, पुलिस सत्यापन और केवाईसी अपडेट के बारे में जानकारी दे सकता हूं। आज आपको किस चीज़ में मदद चाहिए?',
    'हैलो! मैं आपकी कानूनी दस्तावेज बनाने में मदद कर सकता हूं जैसे एफआईआर, आरटीआई, किराया समझौता, पुलिस सत्यापन और केवाईसी अपडेट। आपको किसमें मदद चाहिए?'
  ]
}

const getRandomResponse = (responses) => {
  return responses[Math.floor(Math.random() * responses.length)]
}

const generateGeneralResponse = (query, language, previousIntent = null) => {
  const queryLower = query.toLowerCase()
  const queryWords = queryLower.split(/\s+/)
  
  // Check if this is a vague ending phrase that should get a simple acknowledgment
  const endingPhrases = ['that\'s it', 'thats it', 'that\'s all', 'thats all', 'nothing else', 'all done', 'done', 'बस', 'यही', 'कुछ नहीं', 'कुछ नही']
  if (endingPhrases.some(phrase => queryLower.includes(phrase))) {
    if (language === 'hi') {
      return 'ठीक है। यदि आपको किसी अन्य मदद की आवश्यकता हो, तो बताएं।'
    }
    return 'Alright. If you need any other help, feel free to ask.'
  }
  
  // Handle follow-up questions in Hindi (context-aware)
  if (language === 'hi' && previousIntent && previousIntent !== 'GENERAL') {
    const followUpPatterns = ['अब क्या', 'क्या करना', 'कैसे करें', 'कैसे करूं', 'क्या करूं', 'अगला कदम', 'आगे क्या']
    if (followUpPatterns.some(pattern => queryLower.includes(pattern))) {
      if (previousIntent === 'FIR') {
        return 'अब आपको अपने निकटतम पुलिस स्टेशन जाना होगा और एफआईआर दर्ज करनी होगी। हमारे एफआईआर फॉर्म का उपयोग करके आप एक पेशेवर दस्तावेज बना सकते हैं जिसे आप पुलिस को दे सकते हैं। क्या आप मुझे एफआईआर दस्तावेज बनाने में मदद करना चाहेंगे?'
      }
      if (previousIntent === 'RTI') {
        return 'अब आपको https://rtionline.gov.in पर ऑनलाइन आवेदन करना होगा या हमारे आरटीआई फॉर्म का उपयोग करके एक आवेदन बनाना होगा। क्या आप मुझे आरटीआई आवेदन बनाने में मदद करना चाहेंगे?'
      }
      return 'मैं आपको इस प्रक्रिया में मदद कर सकता हूं। क्या आप मुझे दस्तावेज बनाने में मदद करना चाहेंगे?'
    }
  }
  
  if (language === 'hi') {
    if (queryLower.includes('help') || queryLower.includes('मदद') || queryLower.includes('सहायता')) {
      return 'मैं आपकी कानूनी दस्तावेजों में मदद कर सकता हूं। मैं एफआईआर (घटनाओं की रिपोर्ट), आरटीआई (सूचना का अधिकार), किराया समझौता, पुलिस सत्यापन और केवाईसी अपडेट के बारे में जानकारी दे सकता हूं। आप किस बारे में जानना चाहते हैं?'
    }
    if (queryLower.includes('hello') || queryLower.includes('hi') || queryLower.includes('नमस्ते') || queryLower.includes('नमस्कार')) {
      return getRandomResponse(greetingResponses.hi)
    }
    if (queryLower.includes('hindi') || queryLower.includes('हिंदी')) {
      return 'हां, मैं हिंदी में भी बात कर सकता हूं! ऊपर दाईं ओर भाषा बटन से आप भाषा बदल सकते हैं। मैं आपकी कानूनी दस्तावेजों में मदद कर सकता हूं।'
    }
    // Check for question words
    if (queryLower.includes('क्या') || queryLower.includes('कैसे') || queryLower.includes('कहां') || queryLower.includes('कब')) {
      return 'मैं आपकी कानूनी दस्तावेजों के बारे में प्रश्नों का उत्तर दे सकता हूं। क्या आप एफआईआर (घटना रिपोर्ट), आरटीआई (सूचना), किराया समझौता, पुलिस सत्यापन या केवाईसी अपडेट के बारे में जानना चाहते हैं?'
    }
    // If query mentions a problem or issue
    if (queryLower.includes('problem') || queryLower.includes('issue') || queryLower.includes('समस्या') || queryLower.includes('मुसीबत')) {
      return 'मुझे लगता है आपको किसी समस्या के लिए मदद चाहिए। क्या यह किसी घटना, चोरी, या अन्य कानूनी मामले से संबंधित है? मैं आपको सही दस्तावेज बनाने में मदद कर सकता हूं।'
    }
    // Default with more helpful context
    return 'मैं आपकी कानूनी दस्तावेजों में मदद कर सकता हूं। क्या आपको किसी घटना की रिपोर्ट (एफआईआर), सूचना का अधिकार (आरटीआई), किराया समझौता, पुलिस सत्यापन या बैंक अपडेट (केवाईसी) में मदद चाहिए?'
  }
  
  // English responses - more context-aware and varied
  if (queryLower.includes('help') || queryLower.includes('assist') || queryLower.includes('support')) {
    return 'I can help you with legal documents. I can provide information about FIR (for reporting incidents), RTI (for information requests), Rent Agreements, Police Verification, and KYC updates. What would you like to know about?'
  }
  if (queryLower.includes('hello') || queryLower.includes('hi') || queryLower.includes('greet') || queryLower.includes('hey')) {
    return 'Hello! I can assist you with legal concerns such as FIR, RTI, or rent agreements. What are you looking for?'
  }
  if (queryLower.includes('hindi') || queryLower.includes('language')) {
    return 'Yes, I can communicate in Hindi too! You can switch the language using the language toggle button in the top right. I can help you with legal documents like FIR, RTI, Rent Agreements, Police Verification, and KYC updates.'
  }
  // Check for question words
  if (queryLower.includes('what') || queryLower.includes('how') || queryLower.includes('where') || queryLower.includes('when') || queryLower.includes('why') || queryLower.includes('tell me') || queryLower.includes('explain')) {
    return 'I can help you with various legal documents: FIR for reporting incidents/crimes, RTI for government information requests, Rent Agreements for rental contracts, Police Verification for character certificates, and KYC updates for banking. Which one do you need help with?'
  }
  // If query mentions a problem or issue
  if (queryLower.includes('problem') || queryLower.includes('issue') || queryLower.includes('trouble') || queryLower.includes('difficulty')) {
    return 'I understand you\'re facing an issue. Could you tell me more about it? Is it related to a crime/incident (FIR), need for information (RTI), rental matters, verification, or banking? I can guide you to the right document.'
  }
  // If query is very short (1-2 words) and not an acknowledgment, provide a helpful response
  if (queryWords.length <= 2 && !isAcknowledgment(queryLower)) {
    // Check if previous context exists to provide more specific help
    if (previousIntent && previousIntent !== 'GENERAL') {
      return 'I can help you with that. Would you like me to guide you through the process or generate the document?'
    }
    return 'I understand you\'re looking for help. I can assist you with legal documents: FIR for reporting incidents, RTI for information requests, Rent Agreements, Police Verification, and KYC updates. What specific help do you need?'
  }
  // Default response with more context and helpful tone
  return 'I can help you with various legal documents. Are you looking to report an incident (FIR), request information (RTI), create a rent agreement, get police verification, or update your bank KYC? Please let me know what you need, and I\'ll guide you through it.'
}

module.exports = {
  queryChat,
}

