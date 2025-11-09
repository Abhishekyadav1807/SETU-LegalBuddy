import React from 'react'
import { Link } from 'react-router-dom'
import { t } from '../i18n/i18n'

const ServiceCard = ({ icon, title, description, link }) => {
  return (
    <div className="card hover:shadow-lg transition-shadow duration-200">
      <div className="text-4xl mb-4">{icon}</div>
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="text-gray-600 mb-4">{description}</p>
      <Link to={link} className="btn-primary text-sm inline-block">
        {t('services.fir.generate')}
      </Link>
    </div>
  )
}

export default ServiceCard

