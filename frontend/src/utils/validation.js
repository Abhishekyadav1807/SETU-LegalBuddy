// Validation utility functions

export const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return re.test(email)
}

export const validatePhone = (phone) => {
  const re = /^[0-9]{10}$/
  return re.test(phone.replace(/\D/g, ''))
}

export const validatePassword = (password) => {
  // At least 8 characters, 1 uppercase, 1 number
  const re = /^(?=.*[A-Z])(?=.*\d).{8,}$/
  return re.test(password)
}

export const validateName = (name) => {
  return name.trim().length >= 3 && name.trim().length <= 100
}

export const validateAddress = (address) => {
  return address.trim().length >= 10 && address.trim().length <= 500
}

export const validateText = (text, minLength = 1, maxLength = 2000) => {
  return text.trim().length >= minLength && text.trim().length <= maxLength
}

export const validateDate = (date) => {
  if (!date) return false
  const d = new Date(date)
  return d instanceof Date && !isNaN(d)
}

export const validateDateNotFuture = (date) => {
  if (!validateDate(date)) return false
  const d = new Date(date)
  const now = new Date()
  return d <= now
}

export const validateNumber = (num, min = 0, max = Infinity) => {
  const n = Number(num)
  return !isNaN(n) && n >= min && n <= max
}

export const validateAge = (dateOfBirth) => {
  if (!validateDate(dateOfBirth)) return false
  const dob = new Date(dateOfBirth)
  const today = new Date()
  const age = today.getFullYear() - dob.getFullYear()
  const monthDiff = today.getMonth() - dob.getMonth()
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    return (age - 1) >= 18
  }
  return age >= 18
}

export const getFieldError = (fieldName, value, rules) => {
  if (rules.required && (!value || value.trim() === '')) {
    return 'required'
  }
  
  if (value && rules.email && !validateEmail(value)) {
    return 'invalidEmail'
  }
  
  if (value && rules.phone && !validatePhone(value)) {
    return 'invalidPhone'
  }
  
  if (value && rules.password && !validatePassword(value)) {
    return 'passwordStrength'
  }
  
  if (value && rules.name && !validateName(value)) {
    return 'name must be 3-100 characters'
  }
  
  if (value && rules.address && !validateAddress(value)) {
    return 'address must be 10-500 characters'
  }
  
  if (value && rules.minLength && value.trim().length < rules.minLength) {
    return `minimum ${rules.minLength} characters required`
  }
  
  if (value && rules.maxLength && value.trim().length > rules.maxLength) {
    return `maximum ${rules.maxLength} characters allowed`
  }
  
  if (value && rules.number && !validateNumber(value, rules.min, rules.max)) {
    return `must be a number between ${rules.min || 0} and ${rules.max || '∞'}`
  }
  
  if (value && rules.date && !validateDate(value)) {
    return 'invalid date'
  }
  
  if (value && rules.dateNotFuture && !validateDateNotFuture(value)) {
    return 'date cannot be in the future'
  }
  
  if (value && rules.age && !validateAge(value)) {
    return 'must be 18 years or older'
  }
  
  return null
}


