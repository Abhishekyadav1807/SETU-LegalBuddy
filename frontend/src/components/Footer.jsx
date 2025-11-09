import React from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from '../hooks/useTranslation'

const Footer = () => {
  const { t } = useTranslation()
  return (
    <footer className="bg-gray-800 text-white mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-xl font-bold mb-4">SETU</h3>
            <p className="text-gray-400 text-sm">
              Smart Empowerment Through Unity - Your legal assistance platform
            </p>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4">Services</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><Link to="/documents/fir" className="hover:text-white">FIR Filing</Link></li>
              <li><Link to="/documents/rti" className="hover:text-white">RTI Application</Link></li>
              <li><Link to="/documents/rent" className="hover:text-white">Rent Agreement</Link></li>
              <li><Link to="/documents/verification" className="hover:text-white">Police Verification</Link></li>
              <li><Link to="/documents/kyc" className="hover:text-white">KYC Update</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4">Company</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><Link to="/about" className="hover:text-white">About Us</Link></li>
              <li><a href="#" className="hover:text-white">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-white">Terms of Service</a></li>
              <li><a href="#" className="hover:text-white">Contact</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4">Contact</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>Email: support@setu.in</li>
              <li>Phone: +91-1800-XXX-XXXX</li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-gray-700 mt-8 pt-8 text-center text-sm text-gray-400">
          <p>&copy; {new Date().getFullYear()} SETU. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}

export default Footer

