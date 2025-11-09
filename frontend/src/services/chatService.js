import { chatAPI } from './api'

export const sendChatMessage = async (query, language = 'en', userId = null, previousIntent = null, previousQuery = null) => {
  try {
    const response = await chatAPI.query({
      query,
      language,
      userId,
      previousIntent,
      previousQuery,
    })
    return response.data
  } catch (error) {
    throw error.response?.data || { message: 'Failed to send message' }
  }
}

