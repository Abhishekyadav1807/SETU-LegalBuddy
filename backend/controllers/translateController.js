const axios = require('axios')

const translate = async (req, res) => {
  try {
    const { text, from = 'en', to = 'hi' } = req.body

    if (!text || text.trim().length === 0) {
      return res.status(400).json({ message: 'Text to translate is required' })
    }

    let translatedText = text

    // Try Google Translate API if configured
    if (
      process.env.GOOGLE_TRANSLATE_API_KEY &&
      process.env.GOOGLE_TRANSLATE_API_KEY !== 'your_translate_key'
    ) {
      try {
        const response = await axios.post(
          `https://translation.googleapis.com/language/translate/v2?key=${process.env.GOOGLE_TRANSLATE_API_KEY}`,
          {
            q: text,
            source: from,
            target: to,
          }
        )
        translatedText = response.data.data.translations[0].translatedText
      } catch (googleError) {
        console.error('Google Translate API error:', googleError.message)
        // Fallback: return original text or simple mapping
        translatedText = text
      }
    } else {
      // Simple fallback - return original text
      // In production, you could use LibreTranslate or another service
      translatedText = text
    }

    res.json({
      originalText: text,
      translatedText,
      from,
      to,
    })
  } catch (error) {
    console.error('Translate error:', error)
    res.status(500).json({ message: 'Failed to translate text' })
  }
}

module.exports = {
  translate,
}


