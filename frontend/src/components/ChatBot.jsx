import React, { useState, useRef, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { useChat } from '../context/ChatContext'
import { sendChatMessage } from '../services/chatService'
import { useTranslation } from '../hooks/useTranslation'
import { getLanguage } from '../i18n/i18n'
import LoadingSpinner from './LoadingSpinner'
import toast from 'react-hot-toast'

const ChatBot = () => {
  const { user } = useAuth()
  const { t, language } = useTranslation()
  const { isOpen, openChat, closeChat } = useChat()
  const [messages, setMessages] = useState([])
  const [hasShownWelcome, setHasShownWelcome] = useState(false)
  const [conversationContext, setConversationContext] = useState({
    lastIntent: null,
    lastQuery: null,
  })
  
  // Show welcome message only once when chat opens, with language support
  useEffect(() => {
    if (isOpen && !hasShownWelcome) {
      setMessages([{
        role: 'assistant',
        content: t('chat.welcome'),
      }])
      setHasShownWelcome(true)
    } else if (!isOpen) {
      // Reset when chat closes (optional - remove if you want to keep history)
      // setMessages([])
      // setHasShownWelcome(false)
    }
  }, [isOpen, hasShownWelcome, t])
  
  // Update welcome message if language changes and welcome is already shown
  useEffect(() => {
    if (isOpen && hasShownWelcome) {
      // Update the first message (welcome message) if language changes
      setMessages((prev) => {
        if (prev.length === 0 || prev[0].role !== 'assistant') {
          return prev
        }
        const newMessages = [...prev]
        const currentWelcome = t('chat.welcome')
        // Only update if the welcome message has changed
        if (newMessages[0].content !== currentWelcome) {
          newMessages[0] = {
            ...newMessages[0],
            content: currentWelcome,
          }
        }
        return newMessages
      })
    }
  }, [language, isOpen, hasShownWelcome, t])

  // Auto-focus input when chat opens
  useEffect(() => {
    if (isOpen) {
      // Small delay to ensure the input is rendered
      setTimeout(() => {
        inputRef.current?.focus()
      }, 100)
    }
  }, [isOpen])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    if (messages.length > 0) {
      scrollToBottom()
    }
  }, [messages])

  const handleSend = async (e) => {
    e.preventDefault()
    if (!input.trim() || loading) return

    const userMessage = input.trim()
    setInput('')
    setLoading(true)
    
    // Add user message
    setMessages((prev) => [...prev, { role: 'user', content: userMessage }])

    try {
      const response = await sendChatMessage(
        userMessage,
        getLanguage(),
        user?._id || null,
        conversationContext.lastIntent,
        conversationContext.lastQuery
      )

      const assistantResponse = response.response || response.message
      
      // Check if this response is the same as the last assistant message (prevent duplicates)
      setMessages((prev) => {
        const lastMessage = prev[prev.length - 1]
        if (lastMessage && 
            lastMessage.role === 'assistant' && 
            lastMessage.content === assistantResponse) {
          // Skip adding duplicate message
          return prev
        }
        return [
          ...prev,
          {
            role: 'assistant',
            content: assistantResponse,
            intent: response.detectedIntent,
            suggestedForm: response.suggestedForm,
          },
        ]
      })

      // Update conversation context with new intent (only for meaningful intents)
      // Update context if we have a specific intent (not GENERAL) and it's not just an acknowledgment
      const isShortAck = ['ok', 'okay', 'yes', 'yeah', 'yep', 'thanks', 'thank you', 'thank', 'no', 'nope'].includes(userMessage.toLowerCase().trim())
      
      if (response.detectedIntent && 
          response.detectedIntent !== 'GENERAL' && 
          !isShortAck) {
        setConversationContext({
          lastIntent: response.detectedIntent,
          lastQuery: userMessage,
        })
      }
    } catch (error) {
      toast.error(error.message || 'Failed to send message')
      setMessages((prev) => {
        const errorMessage = t('chat.error')
        const lastMessage = prev[prev.length - 1]
        // Check if error message is duplicate
        if (lastMessage && 
            lastMessage.role === 'assistant' && 
            lastMessage.content === errorMessage) {
          return prev
        }
        return [
          ...prev,
          {
            role: 'assistant',
            content: errorMessage,
          },
        ]
      })
    } finally {
      setLoading(false)
      // Refocus input after message is sent
      setTimeout(() => {
        inputRef.current?.focus()
      }, 0)
    }
  }

  const handleSuggestedForm = (formType) => {
    closeChat()
    window.location.href = `/documents/${formType.toLowerCase()}`
  }

  if (!isOpen) {
    return (
      <button
        onClick={openChat}
        className="fixed bottom-6 right-6 w-14 h-14 bg-primary-600 text-white rounded-full shadow-lg hover:bg-primary-700 transition-colors flex items-center justify-center z-40"
        aria-label="Open chat"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
        </svg>
      </button>
    )
  }

  return (
    <div className="fixed bottom-6 right-6 w-96 h-[600px] bg-white rounded-lg shadow-2xl flex flex-col z-50">
      {/* Header */}
      <div className="bg-primary-600 text-white p-4 rounded-t-lg flex justify-between items-center">
        <h3 className="font-semibold">{t('chat.title')}</h3>
        <button
          onClick={closeChat}
          className="text-white hover:text-gray-200"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] rounded-lg p-3 ${
                message.role === 'user'
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-200 text-gray-800'
              }`}
            >
              <p className="text-sm whitespace-pre-wrap">{message.content}</p>
              {message.suggestedForm && (
                <button
                  onClick={() => handleSuggestedForm(message.suggestedForm)}
                  className="mt-2 px-3 py-1 bg-white text-primary-600 rounded text-xs hover:bg-gray-100"
                >
                  {t('chat.suggestedForm', { type: message.suggestedForm })}
                </button>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-gray-200 rounded-lg p-3">
              <LoadingSpinner size="sm" />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="p-4 border-t">
        <div className="flex gap-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t('chat.placeholder')}
            className="input-field flex-1 text-sm"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="btn-primary px-4"
          >
            {t('chat.send')}
          </button>
        </div>
      </form>
    </div>
  )
}

export default ChatBot

