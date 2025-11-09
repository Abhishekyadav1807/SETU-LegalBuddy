import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useChat } from '../context/ChatContext'
import { useTranslation } from '../hooks/useTranslation'

const Hero = () => {
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { openChat } = useChat()

  const handleGetStarted = () => {
    if (isAuthenticated) {
      navigate('/dashboard')
    } else {
      navigate('/register')
    }
  }

  const handleTryChat = () => {
    openChat()
    // Scroll to bottom to show the chat widget
    setTimeout(() => {
      window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })
    }, 100)
  }

  return (
    <section className="bg-gradient-to-r from-primary-600 to-primary-800 text-white py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">{t('hero.title')}</h1>
          <p className="text-xl md:text-2xl mb-8 text-primary-100">{t('hero.subtitle')}</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button 
              onClick={handleGetStarted}
              className="btn-primary bg-white text-primary-600 hover:bg-gray-100"
            >
              {t('hero.getStarted')}
            </button>
            <button 
              onClick={handleTryChat}
              className="btn-secondary bg-transparent border-2 border-white text-white hover:bg-white hover:text-primary-600"
            >
              {t('hero.tryChat')}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Hero

