import { chatAPI } from './api'

export const sendChatMessage = async (query, language = 'en', userId = null) => {
  try {
    const response = await chatAPI.query({
      query,
      language,
      userId,
    })
    return response.data
  } catch (error) {
    throw error.response?.data || { message: 'Failed to send message' }
  }
}

