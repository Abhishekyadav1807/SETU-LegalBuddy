const PDFDocument = require('pdfkit')
const fs = require('fs')
const path = require('path')

// Ensure generated directory exists
const generatedDir = path.join(__dirname, '../generated')
if (!fs.existsSync(generatedDir)) {
  fs.mkdirSync(generatedDir, { recursive: true })
}

const generateDocumentId = () => {
  return `DOC-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

const generateFIR = async (formData) => {
  return new Promise((resolve, reject) => {
    try {
      const docId = generateDocumentId()
      const filename = `FIR-${docId}.pdf`
      const filepath = path.join(generatedDir, filename)

      const doc = new PDFDocument({ margin: 50 })
      const stream = fs.createWriteStream(filepath)
      doc.pipe(stream)

      // Header
      doc.fontSize(20).font('Helvetica-Bold').text('FIRST INFORMATION REPORT', { align: 'center' })
      doc.moveDown(0.5)
      doc.fontSize(12).font('Helvetica').text('Under Section 154 Cr.P.C.', { align: 'center' })
      doc.moveDown(1)

      // Document ID
      doc.fontSize(10).font('Helvetica-Oblique').text(`Document ID: ${docId}`, { align: 'right' })
      doc.moveDown(1)

      // Complainant Details
      doc.fontSize(14).font('Helvetica-Bold').text('COMPLAINANT DETAILS')
      doc.moveDown(0.5)
      doc.fontSize(11).font('Helvetica')
      doc.text(`Name: ${formData.complainantName}`)
      doc.text(`Address: ${formData.address}`)
      doc.text(`Phone Number: ${formData.phoneNumber}`)
      doc.moveDown(1)

      // Incident Details
      doc.fontSize(14).font('Helvetica-Bold').text('INCIDENT DETAILS')
      doc.moveDown(0.5)
      doc.fontSize(11).font('Helvetica')
      doc.text(`Police Station: ${formData.policeStation}`)
      doc.text(`Date of Incident: ${formData.dateOfIncident}`)
      doc.text(`Time of Incident: ${formData.timeOfIncident}`)
      doc.text(`Location: ${formData.locationOfIncident}`)
      doc.moveDown(0.5)
      doc.fontSize(12).font('Helvetica-Bold').text('Incident Description:')
      doc.fontSize(11).font('Helvetica')
      doc.text(formData.incidentDetails, { align: 'justify' })
      doc.moveDown(0.5)

      if (formData.witnesses) {
        doc.fontSize(12).font('Helvetica-Bold').text('Witnesses:')
        doc.fontSize(11).font('Helvetica')
        doc.text(formData.witnesses)
        doc.moveDown(0.5)
      }

      // Signature Section
      doc.moveDown(2)
      doc.fontSize(11).font('Helvetica')
      doc.text('Signature of Complainant', { align: 'left' })
      doc.moveDown(2)
      doc.text(`Date: ${new Date().toLocaleDateString('en-IN')}`, { align: 'right' })

      doc.end()

      stream.on('finish', () => {
        resolve({ filepath, filename })
      })

      stream.on('error', reject)
    } catch (error) {
      reject(error)
    }
  })
}

const generateRTI = async (formData) => {
  return new Promise((resolve, reject) => {
    try {
      const docId = generateDocumentId()
      const filename = `RTI-${docId}.pdf`
      const filepath = path.join(generatedDir, filename)

      const doc = new PDFDocument({ margin: 50 })
      const stream = fs.createWriteStream(filepath)
      doc.pipe(stream)

      // Header
      doc.fontSize(20).font('Helvetica-Bold').text('RIGHT TO INFORMATION APPLICATION', { align: 'center' })
      doc.moveDown(0.5)
      doc.fontSize(12).font('Helvetica').text('Under RTI Act 2005', { align: 'center' })
      doc.moveDown(1)

      // Document ID
      doc.fontSize(10).font('Helvetica-Oblique').text(`Document ID: ${docId}`, { align: 'right' })
      doc.moveDown(1)

      // To Section
      doc.fontSize(11).font('Helvetica')
      doc.text('To:')
      doc.text('Public Information Officer')
      doc.text(formData.departmentName)
      doc.moveDown(1)

      // Applicant Details
      doc.fontSize(14).font('Helvetica-Bold').text('APPLICANT DETAILS')
      doc.moveDown(0.5)
      doc.fontSize(11).font('Helvetica')
      doc.text(`Name: ${formData.applicantName}`)
      doc.text(`Address: ${formData.address}`)
      doc.text(`Email: ${formData.email}`)
      doc.text(`Phone: ${formData.phoneNumber}`)
      doc.moveDown(1)

      // Information Request
      doc.fontSize(14).font('Helvetica-Bold').text('INFORMATION REQUIRED')
      doc.moveDown(0.5)
      doc.fontSize(11).font('Helvetica')
      doc.text(formData.informationRequired, { align: 'justify' })
      doc.moveDown(0.5)

      if (formData.periodOfInformation) {
        doc.text(`Period: ${formData.periodOfInformation}`)
        doc.moveDown(0.5)
      }

      doc.text(`Mode of Reply: ${formData.modeOfReply}`)
      doc.moveDown(1)

      // Terms
      doc.fontSize(12).font('Helvetica-Bold').text('TERMS:')
      doc.fontSize(11).font('Helvetica')
      doc.text('• Application fee ₹10 enclosed')
      doc.text('• Reply to be provided within 30 days as per RTI Act 2005')
      doc.moveDown(1)

      // Signature
      doc.moveDown(2)
      doc.text('Signature of Applicant', { align: 'left' })
      doc.moveDown(2)
      doc.text(`Date: ${new Date().toLocaleDateString('en-IN')}`, { align: 'right' })

      doc.end()

      stream.on('finish', () => {
        resolve({ filepath, filename })
      })

      stream.on('error', reject)
    } catch (error) {
      reject(error)
    }
  })
}

const generateRent = async (formData) => {
  return new Promise((resolve, reject) => {
    try {
      const docId = generateDocumentId()
      const filename = `RENT-${docId}.pdf`
      const filepath = path.join(generatedDir, filename)

      const doc = new PDFDocument({ margin: 50 })
      const stream = fs.createWriteStream(filepath)
      doc.pipe(stream)

      // Header
      doc.fontSize(20).font('Helvetica-Bold').text('RENT AGREEMENT', { align: 'center' })
      doc.moveDown(0.5)
      doc.fontSize(12).font('Helvetica').text('Residential Lease Agreement', { align: 'center' })
      doc.moveDown(1)

      // Document ID
      doc.fontSize(10).font('Helvetica-Oblique').text(`Document ID: ${docId}`, { align: 'right' })
      doc.moveDown(1)

      // Parties
      doc.fontSize(14).font('Helvetica-Bold').text('PARTIES')
      doc.moveDown(0.5)
      doc.fontSize(11).font('Helvetica')
      doc.text('LANDLORD:', { continued: false })
      doc.text(`Name: ${formData.landlordName}`)
      doc.text(`Address: ${formData.landlordAddress}`)
      doc.text(`Contact: ${formData.landlordContact}`)
      doc.moveDown(0.5)
      doc.text('TENANT:', { continued: false })
      doc.text(`Name: ${formData.tenantName}`)
      doc.text(`Address: ${formData.tenantAddress}`)
      doc.text(`Contact: ${formData.tenantContact}`)
      doc.moveDown(1)

      // Property
      doc.fontSize(14).font('Helvetica-Bold').text('PROPERTY')
      doc.moveDown(0.5)
      doc.fontSize(11).font('Helvetica')
      doc.text(`Address: ${formData.propertyAddress}`)
      doc.moveDown(1)

      // Financial Terms
      doc.fontSize(14).font('Helvetica-Bold').text('FINANCIAL TERMS')
      doc.moveDown(0.5)
      doc.fontSize(11).font('Helvetica')
      doc.text(`Monthly Rent: ₹${formData.monthlyRent}`)
      doc.text(`Security Deposit: ₹${formData.securityDeposit}`)
      if (formData.maintenanceCharges) {
        doc.text(`Maintenance Charges: ₹${formData.maintenanceCharges}`)
      }
      doc.text(`Payment Due Date: ${formData.paymentDueDate} of each month`)
      doc.moveDown(1)

      // Lease Terms
      doc.fontSize(14).font('Helvetica-Bold').text('LEASE TERMS')
      doc.moveDown(0.5)
      doc.fontSize(11).font('Helvetica')
      doc.text(`Lease Start Date: ${formData.leaseStartDate}`)
      doc.text(`Lease Duration: ${formData.leaseDuration} months`)
      doc.text(`Notice Period: ${formData.noticePeriod || 1} month(s)`)
      doc.moveDown(1)

      // Terms and Conditions
      doc.fontSize(14).font('Helvetica-Bold').text('TERMS AND CONDITIONS')
      doc.moveDown(0.5)
      doc.fontSize(11).font('Helvetica')
      doc.text('1. Rent payment on or before due date')
      doc.text('2. Security deposit refundable at end of lease')
      doc.text('3. Tenant responsible for minor repairs')
      doc.text('4. Notice period for termination as specified')
      doc.text('5. No subletting without landlord consent')
      doc.moveDown(1)

      // Signatures
      doc.moveDown(2)
      doc.fontSize(11).font('Helvetica')
      doc.text('Landlord Signature:', { align: 'left' })
      doc.moveDown(3)
      doc.text('Tenant Signature:', { align: 'left' })
      doc.moveDown(2)
      doc.text(`Date: ${new Date().toLocaleDateString('en-IN')}`, { align: 'right' })

      doc.end()

      stream.on('finish', () => {
        resolve({ filepath, filename })
      })

      stream.on('error', reject)
    } catch (error) {
      reject(error)
    }
  })
}

const generateVerification = async (formData) => {
  return new Promise((resolve, reject) => {
    try {
      const docId = generateDocumentId()
      const filename = `VERIFICATION-${docId}.pdf`
      const filepath = path.join(generatedDir, filename)

      const doc = new PDFDocument({ margin: 50 })
      const stream = fs.createWriteStream(filepath)
      doc.pipe(stream)

      // Header
      doc.fontSize(20).font('Helvetica-Bold').text('POLICE VERIFICATION REQUEST', { align: 'center' })
      doc.moveDown(0.5)
      doc.fontSize(12).font('Helvetica').text('Character Verification Application', { align: 'center' })
      doc.moveDown(1)

      // Document ID
      doc.fontSize(10).font('Helvetica-Oblique').text(`Document ID: ${docId}`, { align: 'right' })
      doc.moveDown(1)

      // To Section
      doc.fontSize(11).font('Helvetica')
      doc.text('To:')
      doc.text('Station House Officer')
      doc.moveDown(1)

      // Applicant Details
      doc.fontSize(14).font('Helvetica-Bold').text('APPLICANT DETAILS')
      doc.moveDown(0.5)
      doc.fontSize(11).font('Helvetica')
      doc.text(`Name: ${formData.applicantName}`)
      doc.text(`Father\'s Name: ${formData.fatherName}`)
      doc.text(`Date of Birth: ${formData.dateOfBirth}`)
      doc.text(`Current Address: ${formData.currentAddress}`)
      doc.text(`Permanent Address: ${formData.permanentAddress}`)
      if (formData.previousAddress) {
        doc.text(`Previous Address: ${formData.previousAddress}`)
      }
      doc.text(`Contact Number: ${formData.contactNumber}`)
      doc.moveDown(1)

      // Purpose
      doc.fontSize(14).font('Helvetica-Bold').text('PURPOSE')
      doc.moveDown(0.5)
      doc.fontSize(11).font('Helvetica')
      doc.text(`Purpose: ${formData.purpose}`)
      doc.moveDown(1)

      // ID Proof
      doc.fontSize(14).font('Helvetica-Bold').text('IDENTITY PROOF')
      doc.moveDown(0.5)
      doc.fontSize(11).font('Helvetica')
      doc.text(`Type: ${formData.idProofType}`)
      doc.text(`Number: ${formData.idNumber}`)
      doc.moveDown(1)

      // Declaration
      doc.fontSize(12).font('Helvetica-Bold').text('DECLARATION')
      doc.moveDown(0.5)
      doc.fontSize(11).font('Helvetica')
      doc.text('I hereby declare that the information provided above is true and correct to the best of my knowledge.')
      doc.moveDown(1)

      // Signature
      doc.moveDown(2)
      doc.text('Signature of Applicant', { align: 'left' })
      doc.moveDown(2)
      doc.text(`Date: ${new Date().toLocaleDateString('en-IN')}`, { align: 'right' })

      doc.end()

      stream.on('finish', () => {
        resolve({ filepath, filename })
      })

      stream.on('error', reject)
    } catch (error) {
      reject(error)
    }
  })
}

const generateKYC = async (formData) => {
  return new Promise((resolve, reject) => {
    try {
      const docId = generateDocumentId()
      const filename = `KYC-${docId}.pdf`
      const filepath = path.join(generatedDir, filename)

      const doc = new PDFDocument({ margin: 50 })
      const stream = fs.createWriteStream(filepath)
      doc.pipe(stream)

      // Header
      doc.fontSize(20).font('Helvetica-Bold').text('KYC UPDATE REQUEST', { align: 'center' })
      doc.moveDown(0.5)
      doc.fontSize(12).font('Helvetica').text('Know Your Customer - Document Update', { align: 'center' })
      doc.moveDown(1)

      // Document ID
      doc.fontSize(10).font('Helvetica-Oblique').text(`Document ID: ${docId}`, { align: 'right' })
      doc.moveDown(1)

      // To Section
      doc.fontSize(11).font('Helvetica')
      doc.text('To:')
      doc.text('Branch Manager')
      doc.text(`${formData.bankName}`)
      doc.text(`${formData.branchName}`)
      doc.moveDown(1)

      // Account Details
      doc.fontSize(14).font('Helvetica-Bold').text('ACCOUNT DETAILS')
      doc.moveDown(0.5)
      doc.fontSize(11).font('Helvetica')
      doc.text(`Account Holder Name: ${formData.accountHolderName}`)
      doc.text(`Account Number: ${formData.accountNumber}`)
      doc.text(`Bank: ${formData.bankName}`)
      doc.text(`Branch: ${formData.branchName}`)
      doc.moveDown(1)

      // Document Details
      doc.fontSize(14).font('Helvetica-Bold').text('DOCUMENT BEING UPDATED')
      doc.moveDown(0.5)
      doc.fontSize(11).font('Helvetica')
      doc.text(`Document Type: ${formData.documentType}`)
      doc.text(`Document Number: ${formData.documentNumber}`)
      doc.moveDown(1)

      // Updated Information
      doc.fontSize(14).font('Helvetica-Bold').text('UPDATED INFORMATION')
      doc.moveDown(0.5)
      doc.fontSize(11).font('Helvetica')
      doc.text(`Updated Address: ${formData.updatedAddress}`)
      doc.text(`Contact Number: ${formData.contactNumber}`)
      doc.text(`Email: ${formData.email}`)
      doc.moveDown(1)

      // Reason
      doc.fontSize(14).font('Helvetica-Bold').text('REASON FOR UPDATE')
      doc.moveDown(0.5)
      doc.fontSize(11).font('Helvetica')
      doc.text(formData.updateReason, { align: 'justify' })
      doc.moveDown(1)

      // Declaration
      doc.fontSize(12).font('Helvetica-Bold').text('DECLARATION')
      doc.moveDown(0.5)
      doc.fontSize(11).font('Helvetica')
      doc.text('I hereby declare that the information provided is true and correct.')
      doc.moveDown(1)

      // Signature
      doc.moveDown(2)
      doc.text('Signature of Account Holder', { align: 'left' })
      doc.moveDown(2)
      doc.text(`Date: ${new Date().toLocaleDateString('en-IN')}`, { align: 'right' })

      doc.end()

      stream.on('finish', () => {
        resolve({ filepath, filename })
      })

      stream.on('error', reject)
    } catch (error) {
      reject(error)
    }
  })
}

module.exports = {
  generateFIR,
  generateRTI,
  generateRent,
  generateVerification,
  generateKYC,
}


