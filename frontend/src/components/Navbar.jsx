import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useTranslation } from '../hooks/useTranslation'
import LanguageToggle from './LanguageToggle'

const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth()
  const navigate = useNavigate()
  const { t } = useTranslation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center">
            <span className="text-2xl font-bold text-primary-600">SETU</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            <Link to="/" className="text-gray-700 hover:text-primary-600 transition-colors">
              {t('nav.home')}
            </Link>
            <div className="relative group">
              <button className="text-gray-700 hover:text-primary-600 hover:text-primary-600 transition-colors flex items-center">
                {t('nav.services')}
                <svg className="ml-1 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              <div className="absolute left-0 mt-2 w-48 bg-white rounded-md shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                <div className="py-1">
                  <Link to="/documents/fir" className="block px-4 py-2 text-sm text-gray-700 hover:bg-primary-50">FIR</Link>
                  <Link to="/documents/rti" className="block px-4 py-2 text-sm text-gray-700 hover:bg-primary-50">RTI</Link>
                  <Link to="/documents/rent" className="block px-4 py-2 text-sm text-gray-700 hover:bg-primary-50">Rent Agreement</Link>
                  <Link to="/documents/verification" className="block px-4 py-2 text-sm text-gray-700 hover:bg-primary-50">Police Verification</Link>
                  <Link to="/documents/kyc" className="block px-4 py-2 text-sm text-gray-700 hover:bg-primary-50">KYC Update</Link>
                </div>
              </div>
            </div>
            {isAuthenticated && (
              <Link to="/dashboard" className="text-gray-700 hover:text-primary-600 transition-colors">
                {t('nav.dashboard')}
              </Link>
            )}
            <LanguageToggle />
            {isAuthenticated ? (
              <div className="flex items-center space-x-4">
                <span className="text-sm text-gray-600">{user?.name}</span>
                <button
                  onClick={handleLogout}
                  className="btn-secondary text-sm"
                >
                  {t('nav.logout')}
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link to="/login" className="text-gray-700 hover:text-primary-600 transition-colors">
                  {t('nav.login')}
                </Link>
                <Link to="/register" className="btn-primary text-sm">
                  {t('nav.register')}
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center space-x-3">
            <LanguageToggle />
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-gray-700 hover:text-primary-600"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {mobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t">
            <Link to="/" className="block py-2 text-gray-700 hover:text-primary-600">
              {t('nav.home')}
            </Link>
            <Link to="/documents/fir" className="block py-2 text-gray-700 hover:text-primary-600">FIR</Link>
            <Link to="/documents/rti" className="block py-2 text-gray-700 hover:text-primary-600">RTI</Link>
            <Link to="/documents/rent" className="block py-2 text-gray-700 hover:text-primary-600">Rent Agreement</Link>
            <Link to="/documents/verification" className="block py-2 text-gray-700 hover:text-primary-600">Police Verification</Link>
            <Link to="/documents/kyc" className="block py-2 text-gray-700 hover:text-primary-600">KYC Update</Link>
            {isAuthenticated ? (
              <>
                <Link to="/dashboard" className="block py-2 text-gray-700 hover:text-primary-600">
                  {t('nav.dashboard')}
                </Link>
                <button onClick={handleLogout} className="block py-2 text-gray-700 hover:text-primary-600 w-full text-left">
                  {t('nav.logout')}
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="block py-2 text-gray-700 hover:text-primary-600">
                  {t('nav.login')}
                </Link>
                <Link to="/register" className="block py-2 text-gray-700 hover:text-primary-600">
                  {t('nav.register')}
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  )
}

export default Navbar

