// Validation utility functions

const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return re.test(email)
}

const validatePhone = (phone) => {
  const re = /^[0-9]{10}$/
  return re.test(phone.replace(/\D/g, ''))
}

const validatePassword = (password) => {
  // At least 8 characters, 1 uppercase, 1 number
  const re = /^(?=.*[A-Z])(?=.*\d).{8,}$/
  return re.test(password)
}

const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input
  // Remove HTML tags and trim whitespace
  return input.replace(/<[^>]*>/g, '').trim()
}

const sanitizeObject = (obj) => {
  const sanitized = {}
  for (const key in obj) {
    if (typeof obj[key] === 'string') {
      sanitized[key] = sanitizeInput(obj[key])
    } else if (typeof obj[key] === 'object' && obj[key] !== null) {
      sanitized[key] = sanitizeObject(obj[key])
    } else {
      sanitized[key] = obj[key]
    }
  }
  return sanitized
}

module.exports = {
  validateEmail,
  validatePhone,
  validatePassword,
  sanitizeInput,
  sanitizeObject,
}


