import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import { LanguageProvider } from './context/LanguageContext'
import { ChatProvider } from './context/ChatContext'
import ProtectedRoute from './components/ProtectedRoute'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ChatBot from './components/ChatBot'

// Pages
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import FIRForm from './pages/FIRForm'
import RTIForm from './pages/RTIForm'
import RentForm from './pages/RentForm'
import VerificationForm from './pages/VerificationForm'
import KYCForm from './pages/KYCForm'

function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <ChatProvider>
          <Router>
            <div className="flex flex-col min-h-screen">
              <Navbar />
              <main className="flex-grow">
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route
                    path="/dashboard"
                    element={
                      <ProtectedRoute>
                        <Dashboard />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/documents/fir"
                    element={
                      <ProtectedRoute>
                        <FIRForm />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/documents/rti"
                    element={
                      <ProtectedRoute>
                        <RTIForm />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/documents/rent"
                    element={
                      <ProtectedRoute>
                        <RentForm />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/documents/verification"
                    element={
                      <ProtectedRoute>
                        <VerificationForm />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/documents/kyc"
                    element={
                      <ProtectedRoute>
                        <KYCForm />
                      </ProtectedRoute>
                    }
                  />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </main>
              <Footer />
              <ChatBot />
              <Toaster position="top-right" />
            </div>
          </Router>
        </ChatProvider>
      </AuthProvider>
    </LanguageProvider>
  )
}

export default App

