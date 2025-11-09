import React, { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from '../hooks/useTranslation'
import Hero from '../components/Hero'
import ServiceCard from '../components/ServiceCard'

const Home = () => {
  const { t } = useTranslation()
  
  const services = useMemo(() => [
    {
      type: 'fir',
      icon: '🚔',
      title: t('services.fir.title'),
      description: t('services.fir.description'),
      link: '/documents/fir',
    },
    {
      type: 'rti',
      icon: '📋',
      title: t('services.rti.title'),
      description: t('services.rti.description'),
      link: '/documents/rti',
    },
    {
      type: 'rent',
      icon: '🏠',
      title: t('services.rent.title'),
      description: t('services.rent.description'),
      link: '/documents/rent',
    },
    {
      type: 'verification',
      icon: '✅',
      title: t('services.verification.title'),
      description: t('services.verification.description'),
      link: '/documents/verification',
    },
    {
      type: 'kyc',
      icon: '🏦',
      title: t('services.kyc.title'),
      description: t('services.kyc.description'),
      link: '/documents/kyc',
    },
  ], [t])

  return (
    <div className="min-h-screen">
      <Hero />
      
      {/* Services Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12">{t('services.title')}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service) => (
              <ServiceCard key={service.type} {...service} />
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12">{t('howItWorks.title')}</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-primary-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                1
              </div>
              <h3 className="font-semibold mb-2">{t('howItWorks.step1')}</h3>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-primary-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                2
              </div>
              <h3 className="font-semibold mb-2">{t('howItWorks.step2')}</h3>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-primary-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                3
              </div>
              <h3 className="font-semibold mb-2">{t('howItWorks.step3')}</h3>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-primary-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                4
              </div>
              <h3 className="font-semibold mb-2">{t('howItWorks.step4')}</h3>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12">{t('benefits.title')}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="card text-center">
              <div className="text-4xl mb-4">🚫</div>
              <h3 className="font-semibold mb-2">{t('benefits.noMiddlemen')}</h3>
            </div>
            <div className="card text-center">
              <div className="text-4xl mb-4">⏰</div>
              <h3 className="font-semibold mb-2">{t('benefits.available247')}</h3>
            </div>
            <div className="card text-center">
              <div className="text-4xl mb-4">🌐</div>
              <h3 className="font-semibold mb-2">{t('benefits.bilingual')}</h3>
            </div>
            <div className="card text-center">
              <div className="text-4xl mb-4">💰</div>
              <h3 className="font-semibold mb-2">{t('benefits.free')}</h3>
            </div>
            <div className="card text-center">
              <div className="text-4xl mb-4">🤖</div>
              <h3 className="font-semibold mb-2">{t('benefits.aiPowered')}</h3>
            </div>
            <div className="card text-center">
              <div className="text-4xl mb-4">📄</div>
              <h3 className="font-semibold mb-2">{t('benefits.professional')}</h3>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Home

