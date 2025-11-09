# SETU - Smart Empowerment Through Unity

A full-stack legal assistance platform for Indian citizens to generate official documents and get AI-powered guidance in Hindi and English.

## Features

- **User Authentication**: Secure registration and login with JWT
- **Document Generation**: Generate 5 types of legal documents:
  - FIR (First Information Report)
  - RTI (Right to Information Application)
  - Rent Agreement
  - Police Verification Request
  - KYC Update Request
- **AI Chat Assistant**: Get guidance on legal documents
- **Bilingual Support**: Hindi and English translation
- **Document Management**: View, download, and manage generated documents

## Technology Stack

### Frontend
- React.js with Vite
- Tailwind CSS
- React Router
- Axios
- React Hot Toast

### Backend
- Node.js + Express.js
- MongoDB with Mongoose
- JWT Authentication
- PDFKit for PDF generation
- Claude API / OpenAI for AI chat

## Project Structure

```
setu-project/
├── frontend/          # React frontend application
├── backend/           # Node.js backend API
└── README.md
```

## Setup Instructions

### Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file in backend directory:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/setu
JWT_SECRET=your_jwt_secret_key_here_change_in_production
CLAUDE_API_KEY=your_claude_api_key
GOOGLE_TRANSLATE_API_KEY=your_translate_key
NODE_ENV=development
```

4. Start MongoDB (if running locally):
```bash
# On Windows
mongod

# On Mac/Linux
sudo systemctl start mongod
```

5. Start the backend server:
```bash
npm run dev
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file in frontend directory:
```env
VITE_API_URL=http://localhost:5000/api
```

4. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:3000`

## API Documentation

### Authentication Endpoints

#### Register User
```
POST /api/auth/register
Body: {
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "1234567890",
  "password": "Password123",
  "language": "en"
}
```

#### Login
```
POST /api/auth/login
Body: {
  "email": "john@example.com",
  "password": "Password123"
}
```

#### Get Profile
```
GET /api/auth/me
Headers: Authorization: Bearer <token>
```

### Document Endpoints

All document endpoints require authentication.

#### Generate FIR
```
POST /api/documents/generate/fir
Headers: Authorization: Bearer <token>
Body: {
  "complainantName": "John Doe",
  "address": "123 Main St",
  "phoneNumber": "1234567890",
  "policeStation": "Central Police Station",
  "dateOfIncident": "2024-01-15",
  "timeOfIncident": "14:30",
  "locationOfIncident": "Park Street",
  "incidentDetails": "Detailed description...",
  "witnesses": "Optional witness details"
}
```

#### Generate RTI
```
POST /api/documents/generate/rti
Headers: Authorization: Bearer <token>
Body: {
  "applicantName": "John Doe",
  "address": "123 Main St",
  "email": "john@example.com",
  "phoneNumber": "1234567890",
  "departmentName": "Ministry of Education",
  "informationRequired": "Details about...",
  "periodOfInformation": "2020-2023",
  "modeOfReply": "Email",
  "feePaymentDetails": "₹10 enclosed"
}
```

#### Generate Rent Agreement
```
POST /api/documents/generate/rent
Headers: Authorization: Bearer <token>
Body: {
  "landlordName": "John Doe",
  "landlordAddress": "123 Main St",
  "landlordContact": "1234567890",
  "tenantName": "Jane Smith",
  "tenantAddress": "456 Oak Ave",
  "tenantContact": "0987654321",
  "propertyAddress": "789 Property St",
  "monthlyRent": 15000,
  "securityDeposit": 30000,
  "leaseStartDate": "2024-02-01",
  "leaseDuration": 12,
  "maintenanceCharges": 2000,
  "paymentDueDate": 5,
  "noticePeriod": 1
}
```

#### Generate Police Verification
```
POST /api/documents/generate/verification
Headers: Authorization: Bearer <token>
Body: {
  "applicantName": "John Doe",
  "fatherName": "Father Name",
  "dateOfBirth": "1990-01-01",
  "currentAddress": "123 Main St",
  "permanentAddress": "123 Main St",
  "purpose": "Passport",
  "idProofType": "Aadhaar",
  "idNumber": "123456789012",
  "contactNumber": "1234567890",
  "previousAddress": "Optional"
}
```

#### Generate KYC Update
```
POST /api/documents/generate/kyc
Headers: Authorization: Bearer <token>
Body: {
  "accountHolderName": "John Doe",
  "accountNumber": "1234567890",
  "bankName": "State Bank",
  "branchName": "Main Branch",
  "documentType": "Aadhaar",
  "documentNumber": "123456789012",
  "updatedAddress": "123 New Address",
  "contactNumber": "1234567890",
  "email": "john@example.com",
  "updateReason": "Change of address"
}
```

#### Get Document History
```
GET /api/documents/history
Headers: Authorization: Bearer <token>
```

#### Download Document
```
GET /api/documents/:id/download
Headers: Authorization: Bearer <token>
```

#### Delete Document
```
DELETE /api/documents/:id
Headers: Authorization: Bearer <token>
```

### Chat Endpoint

#### Query Chat
```
POST /api/chat/query
Body: {
  "query": "How do I file an FIR?",
  "language": "en",
  "userId": "optional_user_id"
}
```

### Translation Endpoint

#### Translate Text
```
POST /api/translate
Body: {
  "text": "Hello",
  "from": "en",
  "to": "hi"
}
```

## Database Schema

### User Model
```javascript
{
  name: String (required),
  email: String (required, unique),
  phone: String (required),
  password: String (required, hashed),
  language: String (enum: ['en', 'hi'], default: 'en'),
  createdAt: Date,
  updatedAt: Date
}
```

### Document Model
```javascript
{
  userId: ObjectId (required, ref: User),
  documentType: String (enum: ['FIR', 'RTI', 'RENT', 'VERIFICATION', 'KYC']),
  formData: Mixed (required),
  pdfPath: String (required),
  status: String (enum: ['Generated', 'Downloaded']),
  createdAt: Date,
  updatedAt: Date
}
```

### Query Model
```javascript
{
  userId: ObjectId (ref: User),
  queryText: String (required),
  detectedIntent: String (enum: ['FIR', 'RTI', 'RENT', 'VERIFICATION', 'KYC', 'GENERAL']),
  response: String (required),
  language: String (enum: ['en', 'hi']),
  extractedEntities: Mixed,
  createdAt: Date,
  updatedAt: Date
}
```

## Environment Variables

### Backend (.env)
- `PORT`: Server port (default: 5000)
- `MONGO_URI`: MongoDB connection string
- `JWT_SECRET`: Secret key for JWT tokens
- `CLAUDE_API_KEY`: Claude API key for AI chat (optional)
- `GOOGLE_TRANSLATE_API_KEY`: Google Translate API key (optional)
- `NODE_ENV`: Environment (development/production)

### Frontend (.env)
- `VITE_API_URL`: Backend API URL

## Testing Checklist

### Authentication
- [ ] User can register with valid data
- [ ] User cannot register with duplicate email
- [ ] User can login with correct credentials
- [ ] User cannot login with incorrect credentials
- [ ] Protected routes require authentication
- [ ] JWT token is stored and sent with requests

### Document Generation
- [ ] FIR document generates successfully
- [ ] RTI document generates successfully
- [ ] Rent Agreement generates successfully
- [ ] Police Verification generates successfully
- [ ] KYC Update generates successfully
- [ ] PDF files are created and saved
- [ ] Document metadata is saved to database

### Document Management
- [ ] User can view document history
- [ ] User can download documents
- [ ] User can delete documents
- [ ] Documents are filtered by type
- [ ] Documents can be searched

### Chat Assistant
- [ ] Chat widget opens and closes
- [ ] Messages are sent and received
- [ ] Intent is detected correctly
- [ ] Suggested forms are shown
- [ ] Chat history is maintained

### Translation
- [ ] Language toggle works
- [ ] UI elements translate correctly
- [ ] Form labels translate
- [ ] Error messages translate

## Production Deployment

1. Set `NODE_ENV=production` in backend `.env`
2. Use strong `JWT_SECRET` in production
3. Configure MongoDB Atlas or production MongoDB
4. Set up proper CORS origins
5. Use environment variables for all sensitive data
6. Enable HTTPS
7. Set up proper error logging
8. Configure rate limiting appropriately

## License

This project is for educational purposes.

## Support

For issues or questions, please contact support@setu.in


