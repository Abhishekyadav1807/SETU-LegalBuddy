const axios = require('axios')
const Query = require('../models/Query')

// Emergency/Urgent keywords - highest priority (Multilingual: English, Hindi, Marathi, Bhojpuri, Tamil)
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
  'गायब', 'लापता', 'मिसिंग', 'गुमशुदा',
  // Marathi
  'अपहरण', 'हत्या', 'मारले', 'बलात्कार', 'यौन शोषण',
  'आत्महत्या', 'आत्मघाती', 'बॉम्ब', 'आतंकवाद',
  'आपत्कालीन', 'तातडीचे', 'तत्काळ', 'गायब', 'हरवले',
  // Bhojpuri
  'अपहरण', 'हत्या', 'मार डालल', 'बलात्कार',
  'आत्महत्या', 'गायब', 'लापता',
  // Tamil
  'கடத்தல்', 'கொலை', 'கொலை செய்தார்', 'பாலியல் துன்புறுத்தல்',
  'தற்கொலை', 'தற்கொலைக்கு', 'காணாமல்', 'தொலைந்து'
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
  
  // Priority 3: Context-based detection for FIR (Multilingual)
  const hasMoney = contextPatterns.moneyRelated.some(word => queryLower.includes(word))
  const hasIncident = contextPatterns.incidentRelated.some(word => queryLower.includes(word))
  const hasLost = queryLower.includes('lost') || queryLower.includes('lose') || 
                  queryLower.includes('खो') || queryLower.includes('गुम') || queryLower.includes('खो गया') ||
                  queryLower.includes('खो दिया') || queryLower.includes('खो गई') ||
                  queryLower.includes('हरवले') || queryLower.includes('गमावले') || // Marathi
                  queryLower.includes('खो गइल') || queryLower.includes('गुम') || // Bhojpuri
                  queryLower.includes('இழந்தது') || queryLower.includes('தொலைந்தது') // Tamil
  const hasFight = queryLower.includes('fight') || queryLower.includes('brawl') || queryLower.includes('quarrel') ||
                   queryLower.includes('झगड़ा') || queryLower.includes('मारपीट') || queryLower.includes('हमला') ||
                   queryLower.includes('झगडा') || queryLower.includes('मारामारी') || // Marathi
                   queryLower.includes('झगड़ा') || queryLower.includes('मारपीट') || // Bhojpuri
                   queryLower.includes('சண்டை') || queryLower.includes('வாதம்') // Tamil
  const hasProblem = queryLower.includes('problem') || queryLower.includes('issue') || queryLower.includes('trouble') ||
                     queryLower.includes('समस्या') || queryLower.includes('मुसीबत') || queryLower.includes('परेशानी') ||
                     queryLower.includes('समस्या') || queryLower.includes('अडचण') || // Marathi
                     queryLower.includes('समस्या') || queryLower.includes('मुसीबत') || // Bhojpuri
                     queryLower.includes('பிரச்சனை') || queryLower.includes('சிக்கல்') // Tamil
  const hasStolen = queryLower.includes('stolen') || queryLower.includes('theft') ||
                    queryLower.includes('चोरी') || queryLower.includes('लुट') || queryLower.includes('डकैती') ||
                    queryLower.includes('चोरी हो') || queryLower.includes('चुरा') ||
                    queryLower.includes('चोरी') || queryLower.includes('लुटले') || // Marathi
                    queryLower.includes('चोरी') || queryLower.includes('लुट') || // Bhojpuri
                    queryLower.includes('திருடப்பட்டது') || queryLower.includes('கொள்ளையடிக்கப்பட்டது') // Tamil
  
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

// Acknowledgment/Short response patterns (Multilingual)
const acknowledgmentPatterns = {
  positive: [
    // English
    'ok', 'okay', 'yes', 'yeah', 'yep', 'sure', 'alright', 'fine', 'good', 'great', 'perfect',
    // Hindi
    'हां', 'हाँ', 'ठीक', 'ठीक है', 'अच्छा', 'अच्छा है', 'बढ़िया', 'सही', 'सही है', 'ओके', 'ओके है',
    // Marathi
    'होय', 'ठीक', 'ठीक आहे', 'चांगले', 'बरं', 'सही',
    // Bhojpuri
    'हां', 'ठीक', 'ठीक बा', 'अच्छा', 'सही',
    // Tamil
    'சரி', 'ஆம்', 'நல்லது', 'சரி', 'ஆகட்டும்'
  ],
  thanks: [
    // English
    'thanks', 'thank you', 'thank', 'thx',
    // Hindi
    'धन्यवाद', 'शुक्रिया', 'थैंक्स', 'थैंक यू',
    // Marathi
    'धन्यवाद', 'आभार', 'थँक्स',
    // Bhojpuri
    'धन्यवाद', 'शुक्रिया',
    // Tamil
    'நன்றி', 'வணக்கம்'
  ],
  negative: [
    // English
    'no', 'nope', 'nah',
    // Hindi
    'नहीं', 'न', 'नही',
    // Marathi
    'नाही', 'न',
    // Bhojpuri
    'नहीं', 'न',
    // Tamil
    'இல்லை', 'வேண்டாம்'
  ],
  confirmation: [
    // English
    'got it', 'understood', 'i see', 'clear',
    // Hindi
    'समझ गया', 'समझा', 'ठीक है', 'सही', 'बस', 'यही', 'कुछ नहीं', 'कुछ नही', 'यही है',
    // Marathi
    'समजले', 'ठीक', 'बस',
    // Bhojpuri
    'समझ गइल', 'ठीक', 'बस',
    // Tamil
    'புரிந்தது', 'சரி', 'போதும்'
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

// Emergency response generator (Multilingual)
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
  
  // Marathi emergency responses
  if (language === 'mr') {
    if (queryLower.includes('kidnap') || queryLower.includes('abduction') || queryLower.includes('अपहरण')) {
      return 'हे एक गंभीर बाब आहे. कृपया ताबडतोब पोलिसांशी संपर्क साधा (भारतात 112 डायल करा) आणि अपहरण किंवा हरवलेल्या व्यक्तीसाठी FIR दाखल करा. आमच्या FIR फॉर्मचा वापर करून तुम्ही ताबडतोब दस्तावेज तयार करू शकता.'
    }
    if (queryLower.includes('murder') || queryLower.includes('killing') || queryLower.includes('हत्या')) {
      return 'हे एक अतिशय गंभीर बाब आहे. कृपया ताबडतोब पोलिसांशी संपर्क साधा (112) आणि हत्येच्या बाबतीत FIR दाखल करा. सर्व माहिती आणि साक्षीदारांची माहिती समाविष्ट करा.'
    }
    if (queryLower.includes('rape') || queryLower.includes('sexual assault') || queryLower.includes('बलात्कार')) {
      return 'हे एक गंभीर गुन्हा आहे. कृपया ताबडतोब पोलिसांशी संपर्क साधा (112) आणि महिला हेल्पलाइन 1091 वर देखील कॉल करा. FIR दाखल करणे महत्त्वाचे आहे.'
    }
    return 'हे एक गंभीर परिस्थिती वाटते. कृपया ताबडतोब पोलिसांशी संपर्क साधा (भारतात 112) आणि आपत्कालीन सेवांकडून मदद घ्या. तुम्ही आमच्या FIR फॉर्मचा वापर करून दस्तावेज तयार करू शकता.'
  }
  
  // Bhojpuri emergency responses
  if (language === 'bh') {
    if (queryLower.includes('kidnap') || queryLower.includes('abduction') || queryLower.includes('अपहरण')) {
      return 'ई एक गंभीर मामला बा। कृपया तुरंत पुलिस से संपर्क करीं (भारत में 112 डायल करीं) आ अपहरण या लापता व्यक्ति खातिर FIR दर्ज करीं। हमार FIR फॉर्म के उपयोग करके राउर तुरंत एक दस्तावेज बना सकत हईं।'
    }
    if (queryLower.includes('murder') || queryLower.includes('killing') || queryLower.includes('हत्या')) {
      return 'ई एक बहुत गंभीर मामला बा। कृपया तुरंत पुलिस से संपर्क करीं (112) आ हत्या के मामला में FIR दर्ज करीं। सब जानकारी आ गवाह लोग के ब्योरा शामिल करीं।'
    }
    if (queryLower.includes('rape') || queryLower.includes('sexual assault') || queryLower.includes('बलात्कार')) {
      return 'ई एक गंभीर अपराध बा। कृपया तुरंत पुलिस से संपर्क करीं (112) आ महिला हेल्पलाइन 1091 पर भी कॉल करीं। FIR दर्ज करना जरूरी बा।'
    }
    return 'ई एक गंभीर स्थिति लगत बा। कृपया तुरंत पुलिस से संपर्क करीं (भारत में 112) आ आपातकालीन सेवा से मदद लीं। राउर हमार FIR फॉर्म के उपयोग करके एक दस्तावेज बना सकत हईं।'
  }
  
  // Tamil emergency responses
  if (language === 'ta') {
    if (queryLower.includes('kidnap') || queryLower.includes('abduction') || queryLower.includes('கடத்தல்')) {
      return 'இது ஒரு தீவிர விஷயம். உடனடியாக காவல்துறையைத் தொடர்பு கொள்ளவும் (இந்தியாவில் 112 ஐ டயல் செய்யவும்) மற்றும் கடத்தல் அல்லது காணாமல் போன நபருக்கு FIR தாக்கல் செய்யவும். எங்கள் FIR படிவத்தைப் பயன்படுத்தி நீங்கள் உடனடியாக ஆவணத்தை உருவாக்கலாம்.'
    }
    if (queryLower.includes('murder') || queryLower.includes('killing') || queryLower.includes('கொலை')) {
      return 'இது மிகவும் தீவிரமான விஷயம். உடனடியாக காவல்துறையைத் தொடர்பு கொள்ளவும் (112) மற்றும் கொலை வழக்கில் FIR தாக்கல் செய்யவும். அனைத்து தகவல்கள் மற்றும் சாட்சிகளின் விவரங்களைச் சேர்க்கவும்.'
    }
    if (queryLower.includes('rape') || queryLower.includes('sexual assault') || queryLower.includes('பாலியல் துன்புறுத்தல்')) {
      return 'இது ஒரு தீவிர குற்றம். உடனடியாக காவல்துறையைத் தொடர்பு கொள்ளவும் (112) மற்றும் பெண்கள் உதவி எண் 1091 ஐயும் அழைக்கவும். FIR தாக்கல் செய்வது முக்கியமானது.'
    }
    return 'இது ஒரு தீவிரமான சூழ்நிலையாகத் தெரிகிறது. உடனடியாக காவல்துறையைத் தொடர்பு கொள்ளவும் (இந்தியாவில் 112) மற்றும் அவசர சேவைகளிடமிருந்து உதவி பெறவும். எங்கள் FIR படிவத்தைப் பயன்படுத்தி நீங்கள் ஆவணத்தை உருவாக்கலாம்.'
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
  
  // More intelligent response generation based on query content (Multilingual)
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
    mr: {
      FIR: generateFIRResponse(queryLower, language),
      RTI: generateRTIResponse(queryLower, language),
      RENT: generateRentResponse(queryLower, language),
      VERIFICATION: generateVerificationResponse(queryLower, language),
      KYC: generateKYCResponse(queryLower, language),
      GENERAL: generateGeneralResponse(queryLower, language, previousIntent),
    },
    bh: {
      FIR: generateFIRResponse(queryLower, language),
      RTI: generateRTIResponse(queryLower, language),
      RENT: generateRentResponse(queryLower, language),
      VERIFICATION: generateVerificationResponse(queryLower, language),
      KYC: generateKYCResponse(queryLower, language),
      GENERAL: generateGeneralResponse(queryLower, language, previousIntent),
    },
    ta: {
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
  
  // Marathi responses
  if (language === 'mr') {
    if (isMoneyLost) {
      return 'जर तुमचे पैसे हरवले किंवा चोरी झाले असतील, तर तुम्ही ताबडतोब तुमच्या जवळच्या पोलिस स्टेशनमध्ये FIR दाखल करावी. हरवलेली रक्कम, वेळ, ठिकाण आणि इतर तपशील समाविष्ट करा. आमच्या FIR फॉर्मचा वापर करून तुम्ही व्यावसायिक दस्तावेज तयार करू शकता.'
    }
    if (isItemLost) {
      return 'जर तुमची कोणतीही वस्तू हरवली किंवा चोरी झाली असेल, तर ताबडतोब पोलिसांना तक्रार दाखल करा. वस्तूचा तपशील, हरवण्याची वेळ आणि ठिकाण, आणि इतर महत्त्वाची माहिती समाविष्ट करा. आमच्या FIR फॉर्मपासून तुम्ही व्यावसायिक दस्तावेज तयार करू शकता.'
    }
    if (isFight) {
      return 'जर तुम्हाला झगडा, हल्ला किंवा हिंसाचाराचा सामना करावा लागला असेल, तर तुम्ही पोलिसांना FIR दाखल करावी. घटनेची संपूर्ण माहिती, वेळ, ठिकाण आणि साक्षीदारांची माहिती समाविष्ट करा. आमच्या FIR फॉर्मचा वापर करा.'
    }
    if (isTheft) {
      return 'चोरी किंवा डकैतीच्या परिस्थितीत ताबडतोब पोलिसांना FIR दाखल करा. घटनेची संपूर्ण माहिती, चोरी झालेल्या वस्तूंचा तपशील आणि संभाव्य सुराग समाविष्ट करा. आमच्या FIR फॉर्मपासून व्यावसायिक दस्तावेज तयार करा.'
    }
    if (isAccident) {
      return 'दुर्घटनेच्या परिस्थितीत, जर कोणतीही जखम किंवा नुकसान झाले असेल, तर पोलिसांना FIR दाखल करा. दुर्घटनेची वेळ, ठिकाण, वाहन तपशील आणि साक्षीदारांची माहिती समाविष्ट करा.'
    }
    return 'कोणत्याही गुन्ह्याची किंवा घटनेची नोंद करण्यासाठी FIR (प्रथम माहिती अहवाल) दाखल करणे महत्त्वाचे आहे. तुम्ही आमच्या FIR फॉर्मचा वापर करून घटनेच्या सर्व माहितीसह व्यावसायिक दस्तावेज तयार करू शकता.'
  }
  
  // Bhojpuri responses
  if (language === 'bh') {
    if (isMoneyLost) {
      return 'अगर राउर पैसा खो गइल बा या चोरी हो गइल बा, त राउर नजदीकी पुलिस स्टेशन में FIR दर्ज करीं। खोइल राशि, समय, जगह आ अन्य ब्योरा शामिल करीं। हमार FIR फॉर्म के उपयोग करके राउर व्यावसायिक दस्तावेज बना सकत हईं।'
    }
    if (isItemLost) {
      return 'अगर राउर कोनो चीज खो गइल बा या चोरी हो गइल बा, त तुरंत पुलिस में शिकायत दर्ज करीं। FIR में चीज के ब्योरा, खोइल समय आ जगह, आ अन्य जरूरी जानकारी शामिल करीं। हमार FIR फॉर्म से राउर व्यावसायिक दस्तावेज बना सकत हईं।'
    }
    if (isFight) {
      return 'अगर राउर झगड़ा, हमला या हिंसा के सामना करना पड़ल बा, त राउर पुलिस में FIR दर्ज करनी चाहीं। घटना के पूरा जानकारी, समय, जगह, आ गवाह लोग के ब्योरा शामिल करीं। हमार FIR फॉर्म के उपयोग करीं।'
    }
    if (isTheft) {
      return 'चोरी या डकैती के स्थिति में तुरंत पुलिस में FIR दर्ज करीं। घटना के पूरा जानकारी, चोरी होइल चीज के ब्योरा, आ संभावित सुराग शामिल करीं। हमार FIR फॉर्म से व्यावसायिक दस्तावेज बनावीं।'
    }
    if (isAccident) {
      return 'दुर्घटना के स्थिति में, अगर कोनो चोट या नुकसान होइल बा, त पुलिस में FIR दर्ज करीं। दुर्घटना के समय, जगह, वाहन ब्योरा आ गवाह लोग के जानकारी शामिल करीं।'
    }
    return 'कोनो अपराध या घटना के रिपोर्ट करे खातिर FIR (प्रथम सूचना रिपोर्ट) दर्ज करना जरूरी बा। राउर हमार FIR फॉर्म के उपयोग करके घटना के सब जानकारी के साथ व्यावसायिक दस्तावेज बना सकत हईं।'
  }
  
  // Tamil responses
  if (language === 'ta') {
    if (isMoneyLost) {
      return 'உங்கள் பணம் தொலைந்துவிட்டால் அல்லது திருடப்பட்டால், உடனடியாக உங்கள் அருகிலுள்ள காவல்நிலையத்தில் FIR தாக்கல் செய்ய வேண்டும். தொலைந்த தொகை, நேரம், இடம் மற்றும் பிற விவரங்களைச் சேர்க்கவும். எங்கள் FIR படிவத்தைப் பயன்படுத்தி நீங்கள் தொழில்முறை ஆவணத்தை உருவாக்கலாம்.'
    }
    if (isItemLost) {
      return 'உங்கள் பொருள் தொலைந்துவிட்டால் அல்லது திருடப்பட்டால், உடனடியாக காவல்துறைக்கு புகார் தாக்கல் செய்யவும். பொருளின் விவரங்கள், தொலைந்த நேரம் மற்றும் இடம், மற்றும் பிற முக்கியமான தகவல்களைச் சேர்க்கவும். எங்கள் FIR படிவத்திலிருந்து நீங்கள் தொழில்முறை ஆவணத்தை உருவாக்கலாம்.'
    }
    if (isFight) {
      return 'நீங்கள் சண்டை, தாக்குதல் அல்லது வன்முறையை எதிர்கொண்டிருந்தால், நீங்கள் காவல்துறைக்கு FIR தாக்கல் செய்ய வேண்டும். சம்பவத்தின் முழு விவரங்கள், நேரம், இடம் மற்றும் சாட்சிகளின் விவரங்களைச் சேர்க்கவும். எங்கள் FIR படிவத்தைப் பயன்படுத்தவும்.'
    }
    if (isTheft) {
      return 'திருட்டு அல்லது கொள்ளையடிப்பு நிலைமையில், உடனடியாக காவல்துறைக்கு FIR தாக்கல் செய்யவும். சம்பவத்தின் முழு விவரங்கள், திருடப்பட்ட பொருட்களின் விவரங்கள் மற்றும் சாத்தியமான துப்புகளைச் சேர்க்கவும். எங்கள் FIR படிவத்திலிருந்து தொழில்முறை ஆவணத்தை உருவாக்கவும்.'
    }
    if (isAccident) {
      return 'விபத்து நிலைமையில், காயம் அல்லது குறிப்பிடத்தக்க சேதம் ஏற்பட்டிருந்தால், காவல்துறைக்கு FIR தாக்கல் செய்யவும். விபத்தின் நேரம், இடம், ஈடுபட்ட வாகனங்கள் மற்றும் சாட்சிகளின் தகவல்களைச் சேர்க்கவும்.'
    }
    return 'எந்தவொரு குற்றம் அல்லது சம்பவத்தைப் புகாரளிக்க FIR (முதல் தகவல் அறிக்கை) தாக்கல் செய்வது முக்கியமானது. எங்கள் FIR படிவத்தைப் பயன்படுத்தி நீங்கள் சம்பவத்தின் அனைத்து தகவல்களுடன் தொழில்முறை ஆவணத்தை உருவாக்கலாம்.'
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
  
  // Marathi responses
  if (language === 'mr') {
    if (queryLower.includes('how') || queryLower.includes('online')) {
      return 'तुम्ही https://rtionline.gov.in वर ऑनलाइन RTI विनंती दाखल करू शकता, किंवा तुम्ही आमच्या RTI फॉर्मचा वापर करून व्यावसायिक अर्ज तयार करू शकता जो तुम्ही पोस्ट किंवा ईमेलद्वारे सबमिट करू शकता.'
    }
    return 'RTI (माहितीचा अधिकार) विनंती दाखल करण्यासाठी, तुम्हाला त्या विभागाच्या सार्वजनिक माहिती अधिकाऱ्याची (PIO) ओळख करावी लागेल ज्याकडून तुम्हाला माहिती हवी आहे. तुम्ही https://rtionline.gov.in वर ऑनलाइन अर्ज करू शकता किंवा आमच्या RTI फॉर्मचा वापर करू शकता.'
  }
  
  // Bhojpuri responses
  if (language === 'bh') {
    if (queryLower.includes('how') || queryLower.includes('online')) {
      return 'राउर https://rtionline.gov.in पर ऑनलाइन RTI अनुरोध दाखिल कर सकत हईं, या राउर हमार RTI फॉर्म के उपयोग करके व्यावसायिक आवेदन बना सकत हईं जे राउर पोस्ट या ईमेल से जमा कर सकत हईं।'
    }
    return 'RTI (सूचना के अधिकार) अनुरोध दाखिल करे खातिर, राउर उ विभाग के सार्वजनिक सूचना अधिकारी (PIO) के पहचान करनी होई जेसे राउर जानकारी चाहीं। राउर https://rtionline.gov.in पर ऑनलाइन आवेदन कर सकत हईं या हमार RTI फॉर्म के उपयोग कर सकत हईं।'
  }
  
  // Tamil responses
  if (language === 'ta') {
    if (queryLower.includes('how') || queryLower.includes('online')) {
      return 'நீங்கள் https://rtionline.gov.in இல் ஆன்லைனில் RTI கோரிக்கையை தாக்கல் செய்யலாம், அல்லது எங்கள் RTI படிவத்தைப் பயன்படுத்தி தொழில்முறை விண்ணப்பத்தை உருவாக்கலாம், அதை நீங்கள் அஞ்சல் அல்லது மின்னஞ்சல் மூலம் சமர்ப்பிக்கலாம்.'
    }
    return 'RTI (தகவல் உரிமை) கோரிக்கையை தாக்கல் செய்ய, நீங்கள் தகவலை விரும்பும் துறையின் பொது தகவல் அலுவலர் (PIO) ஐ அடையாளம் காண வேண்டும். நீங்கள் https://rtionline.gov.in இல் ஆன்லைனில் விண்ணப்பிக்கலாம் அல்லது எங்கள் RTI படிவத்தைப் பயன்படுத்தலாம்.'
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
  if (language === 'mr') {
    return 'भाडे करार हा मकान मालक आणि भाडेकरू यांच्यातील कायदेशीर दस्तावेज आहे. त्यात मालमत्तेचा तपशील, भाड्याची रक्कम, सुरक्षा ठेव, लीज कालावधी आणि अटी समाविष्ट असाव्यात. आमच्या भाडे करार फॉर्मचा वापर करा.'
  }
  if (language === 'bh') {
    return 'किराया समझौता मकान मालिक आ किरायेदार के बीच एक कानूनी दस्तावेज बा। ईमें संपत्ति के ब्योरा, किराया राशि, सुरक्षा जमा, पट्टा के अवधि आ शर्त शामिल होनी चाहीं। हमार किराया समझौता फॉर्म के उपयोग करीं।'
  }
  if (language === 'ta') {
    return 'வாடகை ஒப்பந்தம் என்பது வீட்டு உரிமையாளர் மற்றும் குடியிருப்பவர் இடையேயான சட்ட ஆவணமாகும். இதில் சொத்து விவரங்கள், வாடகை தொகை, பாதுகாப்பு வைப்பு, குத்தகை காலம் மற்றும் விதிமுறைகள் சேர்க்கப்பட வேண்டும். எங்கள் வாடகை ஒப்பந்த படிவத்தைப் பயன்படுத்தவும்.'
  }
  return 'A rent agreement is a legal document between landlord and tenant. It should include property details, rent amount, security deposit, lease duration, and terms. Use our Rent Agreement form to generate a professional rental contract.'
}

const generateVerificationResponse = (query, language) => {
  if (language === 'hi') {
    return 'पुलिस सत्यापन पासपोर्ट, नौकरी, वीजा आदि के लिए आवश्यक है। आपको व्यक्तिगत विवरण, पता और पहचान प्रमाण प्रदान करना होगा। हमारे पुलिस सत्यापन फॉर्म का उपयोग करें।'
  }
  if (language === 'mr') {
    return 'पासपोर्ट, नोकरी, व्हिसा इत्यादी अनेक हेतूंसाठी पोलिस सत्यापन आवश्यक आहे. तुम्हाला वैयक्तिक तपशील, पत्ता आणि ओळख पुरावा प्रदान करावा लागेल. आमच्या पोलिस सत्यापन फॉर्मचा वापर करा.'
  }
  if (language === 'bh') {
    return 'पासपोर्ट, नौकरी, वीजा आदि खातिर पुलिस सत्यापन जरूरी बा। राउर व्यक्तिगत ब्योरा, पता आ पहचान प्रमाण देना होई। हमार पुलिस सत्यापन फॉर्म के उपयोग करीं।'
  }
  if (language === 'ta') {
    return 'பாஸ்போர்ட், வேலை, விசா போன்ற பல்வேறு நோக்கங்களுக்கு காவல்துறை சரிபார்ப்பு தேவைப்படுகிறது. நீங்கள் தனிப்பட்ட விவரங்கள், முகவரி மற்றும் அடையாள சான்று வழங்க வேண்டும். எங்கள் காவல்துறை சரிபார்ப்பு படிவத்தைப் பயன்படுத்தவும்.'
  }
  return 'Police verification is required for various purposes like passport, job, visa, etc. You need to provide personal details, address, and ID proof. Use our Police Verification form to generate a verification request.'
}

const generateKYCResponse = (query, language) => {
  if (language === 'hi') {
    return 'केवाईसी अपडेट तब आवश्यक है जब आपको अपनी बैंकिंग जानकारी जैसे पता, संपर्क विवरण या दस्तावेज अपडेट करने की आवश्यकता हो। हमारे केवाईसी अपडेट फॉर्म का उपयोग करके एक अनुरोध पत्र बनाएं।'
  }
  if (language === 'mr') {
    return 'KYC अपडेट तेव्हा आवश्यक असते जेव्हा तुम्हाला तुमची बँकिंग माहिती जसे की पत्ता, संपर्क तपशील किंवा दस्तावेज अपडेट करण्याची आवश्यकता असते. आमच्या KYC अपडेट फॉर्मचा वापर करून विनंती पत्र तयार करा.'
  }
  if (language === 'bh') {
    return 'KYC अपडेट तब जरूरी बा जब राउर अपना बैंकिंग जानकारी जइसे पता, संपर्क ब्योरा या दस्तावेज अपडेट करे के जरूरत होई। हमार KYC अपडेट फॉर्म के उपयोग करके एक अनुरोध पत्र बनावीं।'
  }
  if (language === 'ta') {
    return 'KYC புதுப்பிப்பு என்பது உங்கள் வங்கி தகவல்களை முகவரி, தொடர்பு விவரங்கள் அல்லது ஆவணங்கள் போன்றவற்றை புதுப்பிக்க வேண்டியிருக்கும் போது தேவைப்படுகிறது. எங்கள் KYC புதுப்பிப்பு படிவத்தைப் பயன்படுத்தி உங்கள் வங்கிக்கான கோரிக்கை கடிதத்தை உருவாக்கவும்.'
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
  ],
  mr: [
    'नमस्कार! मी तुमचा कायदेशीर सहाय्यक आहे. मी FIR, RTI, भाडे करार, पोलिस सत्यापन आणि KYC अपडेट सारख्या कायदेशीर दस्तावेजांमध्ये मदत करू शकतो. तुम्हाला काय जाणून घ्यायचे आहे?',
    'हॅलो! मी तुमच्या कायदेशीर दस्तावेजांमध्ये मदत करू शकतो. मी FIR, RTI, भाडे करार, पोलिस सत्यापन आणि KYC अपडेट बद्दल माहिती देऊ शकतो. आज तुम्हाला कशात मदत हवी आहे?',
    'नमस्कार! मी तुम्हाला FIR, RTI, भाडे करार, पोलिस सत्यापन आणि KYC अपडेट सारख्या कायदेशीर दस्तावेज तयार करण्यात मदत करू शकतो. तुम्हाला कशात मदत हवी आहे?'
  ],
  bh: [
    'नमस्कार! हम राउर कानूनी सहायक हईं। हम FIR, RTI, किराया समझौता, पुलिस सत्यापन आ KYC अपडेट जइसे कानूनी दस्तावेज में मदद कर सकत हईं। राउर किस बारे में जानना चाहीं?',
    'हैलो! हम राउर कानूनी दस्तावेज में सहायता कर सकत हईं। हम FIR, RTI, किराया समझौता, पुलिस सत्यापन आ KYC अपडेट के बारे में जानकारी दे सकत हईं। आज राउर किस चीज में मदद चाहीं?',
    'नमस्कार! हम राउर कानूनी दस्तावेज बनावे में मदद कर सकत हईं जइसे FIR, RTI, किराया समझौता, पुलिस सत्यापन आ KYC अपडेट। राउर किसमें मदद चाहीं?'
  ],
  ta: [
    'வணக்கம்! நான் உங்கள் சட்ட உதவியாளர். நான் FIR, RTI, வாடகை ஒப்பந்தங்கள், காவல்துறை சரிபார்ப்பு மற்றும் KYC புதுப்பிப்புகள் போன்ற சட்ட ஆவணங்களில் உதவ முடியும். நீங்கள் என்ன அறிய விரும்புகிறீர்கள்?',
    'வணக்கம்! நான் உங்கள் சட்ட ஆவணங்களில் உதவ முடியும். நான் FIR, RTI, வாடகை ஒப்பந்தங்கள், காவல்துறை சரிபார்ப்பு மற்றும் KYC புதுப்பிப்புகள் பற்றி தகவல் வழங்க முடியும். இன்று உங்களுக்கு எதில் உதவி தேவை?',
    'வணக்கம்! நான் உங்களுக்கு FIR, RTI, வாடकை ஒப்பந்தங்கள், காவல்துறை சரிபார்ப்பு மற்றும் KYC புதுப்பிப்புகள் போன்ற சட்ட ஆவணங்களை உருவாக்க உதவ முடியும். உங்களுக்கு எதில் உதவி தேவை?'
  ]
}

const getRandomResponse = (responses) => {
  return responses[Math.floor(Math.random() * responses.length)]
}

const generateGeneralResponse = (query, language, previousIntent = null) => {
  const queryLower = query.toLowerCase()
  const queryWords = queryLower.split(/\s+/)
  
  // Check if this is a vague ending phrase that should get a simple acknowledgment (Multilingual)
  const endingPhrases = [
    'that\'s it', 'thats it', 'that\'s all', 'thats all', 'nothing else', 'all done', 'done',
    'बस', 'यही', 'कुछ नहीं', 'कुछ नही', // Hindi
    'बस', 'झाले', 'काही नाही', // Marathi
    'बस', 'झालल', 'कुछ नइखे', // Bhojpuri
    'போதும்', 'அவ்வளவுதான்', 'வேறு ஒன்றும் இல்லை' // Tamil
  ]
  if (endingPhrases.some(phrase => queryLower.includes(phrase))) {
    if (language === 'hi') {
      return 'ठीक है। यदि आपको किसी अन्य मदद की आवश्यकता हो, तो बताएं।'
    }
    if (language === 'mr') {
      return 'ठीक आहे. जर तुम्हाला इतर कोणतीही मदद हवी असेल, तर कळवा.'
    }
    if (language === 'bh') {
      return 'ठीक बा। अगर राउर कुछो अन्य मदद के जरूरत होई, त बतावीं।'
    }
    if (language === 'ta') {
      return 'சரி. உங்களுக்கு வேறு எந்த உதவியும் தேவைப்பட்டால், கேளுங்கள்.'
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
  
  // Marathi responses
  if (language === 'mr') {
    if (queryLower.includes('help') || queryLower.includes('मदत')) {
      return 'मी तुमच्या कायदेशीर दस्तावेजांमध्ये मदत करू शकतो. मी FIR (घटनांची नोंद), RTI (माहितीचा अधिकार), भाडे करार, पोलिस सत्यापन आणि KYC अपडेट बद्दल माहिती देऊ शकतो. तुम्हाला काय जाणून घ्यायचे आहे?'
    }
    if (queryLower.includes('hello') || queryLower.includes('hi') || queryLower.includes('नमस्कार')) {
      return getRandomResponse(greetingResponses.mr)
    }
    if (queryLower.includes('काय') || queryLower.includes('कसे') || queryLower.includes('कुठे')) {
      return 'मी तुमच्या कायदेशीर दस्तावेजांबद्दल प्रश्नांची उत्तरे देऊ शकतो. तुम्हाला FIR (घटना नोंद), RTI (माहिती), भाडे करार, पोलिस सत्यापन किंवा KYC अपडेट बद्दल जाणून घ्यायचे आहे का?'
    }
    return 'मी तुमच्या कायदेशीर दस्तावेजांमध्ये मदत करू शकतो. तुम्हाला घटनेची नोंद (FIR), माहितीचा अधिकार (RTI), भाडे करार, पोलिस सत्यापन किंवा बँक अपडेट (KYC) मध्ये मदत हवी आहे का?'
  }
  
  // Bhojpuri responses
  if (language === 'bh') {
    if (queryLower.includes('help') || queryLower.includes('मदद')) {
      return 'हम राउर कानूनी दस्तावेज में मदद कर सकत हईं। हम FIR (घटना के रिपोर्ट), RTI (सूचना के अधिकार), किराया समझौता, पुलिस सत्यापन आ KYC अपडेट के बारे में जानकारी दे सकत हईं। राउर किस बारे में जानना चाहीं?'
    }
    if (queryLower.includes('hello') || queryLower.includes('hi') || queryLower.includes('नमस्कार')) {
      return getRandomResponse(greetingResponses.bh)
    }
    if (queryLower.includes('का') || queryLower.includes('कइसे') || queryLower.includes('कहाँ')) {
      return 'हम राउर कानूनी दस्तावेज के बारे में सवाल के जवाब दे सकत हईं। का राउर FIR (घटना रिपोर्ट), RTI (सूचना), किराया समझौता, पुलिस सत्यापन या KYC अपडेट के बारे में जानना चाहीं?'
    }
    return 'हम राउर कानूनी दस्तावेज में मदद कर सकत हईं। का राउर घटना के रिपोर्ट (FIR), सूचना के अधिकार (RTI), किराया समझौता, पुलिस सत्यापन या बैंक अपडेट (KYC) में मदद चाहीं?'
  }
  
  // Tamil responses
  if (language === 'ta') {
    if (queryLower.includes('help') || queryLower.includes('உதவி')) {
      return 'நான் உங்கள் சட்ட ஆவணங்களில் உதவ முடியும். நான் FIR (நிகழ்வு அறிக்கை), RTI (தகவல் உரிமை), வாடகை ஒப்பந்தங்கள், காவல்துறை சரிபார்ப்பு மற்றும் KYC புதுப்பிப்புகள் பற்றி தகவல் வழங்க முடியும். நீங்கள் என்ன அறிய விரும்புகிறீர்கள்?'
    }
    if (queryLower.includes('hello') || queryLower.includes('hi') || queryLower.includes('வணக்கம்')) {
      return getRandomResponse(greetingResponses.ta)
    }
    if (queryLower.includes('என்ன') || queryLower.includes('எப்படி') || queryLower.includes('எங்கே')) {
      return 'நான் உங்கள் சட்ட ஆவணங்கள் பற்றிய கேள்விகளுக்கு பதிலளிக்க முடியும். நீங்கள் FIR (நிகழ்வு அறிக்கை), RTI (தகவல்), வாடகை ஒப்பந்தம், காவல்துறை சரிபார்ப்பு அல்லது KYC புதுப்பிப்பு பற்றி அறிய விரும்புகிறீர்களா?'
    }
    return 'நான் உங்கள் சட்ட ஆவணங்களில் உதவ முடியும். நீங்கள் நிகழ்வு அறிக்கை (FIR), தகவல் உரிமை (RTI), வாடகை ஒப்பந்தம், காவல்துறை சரிபார்ப்பு அல்லது வங்கி புதுப்பிப்பு (KYC) இல் உதவி விரும்புகிறீர்களா?'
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

