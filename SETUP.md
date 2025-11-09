# Quick Setup Guide

## Step-by-Step Setup

### 1. Backend Setup

```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Create .env file (copy from .env.example or create manually)
# Add your MongoDB URI and JWT secret

# Start MongoDB (if local)
# Windows: mongod
# Mac/Linux: sudo systemctl start mongod

# Start backend server
npm run dev
```

Backend will run on: `http://localhost:5000`

### 2. Frontend Setup

```bash
# Navigate to frontend (in a new terminal)
cd frontend

# Install dependencies
npm install

# Create .env file with:
# VITE_API_URL=http://localhost:5000/api

# Start frontend server
npm run dev
```

Frontend will run on: `http://localhost:3000`

### 3. First Time Setup Checklist

- [ ] MongoDB is running (local or Atlas)
- [ ] Backend `.env` file is configured
- [ ] Frontend `.env` file is configured
- [ ] Backend server is running on port 5000
- [ ] Frontend server is running on port 3000
- [ ] Can access frontend at http://localhost:3000

### 4. Test the Application

1. Open http://localhost:3000
2. Click "Register" to create an account
3. Fill in registration form
4. After registration, you'll be redirected to dashboard
5. Try generating a document (e.g., FIR)
6. Test the chat assistant
7. Try language toggle (EN/HI)

### 5. Optional: API Keys

For full functionality, add these to backend `.env`:

- `CLAUDE_API_KEY`: For AI chat (optional - has fallback)
- `GOOGLE_TRANSLATE_API_KEY`: For translation (optional - has fallback)

Without these keys, the app will still work with fallback responses.

## Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running
- Check MONGO_URI in backend `.env`
- For MongoDB Atlas, use connection string format: `mongodb+srv://user:pass@cluster.mongodb.net/setu`

### Port Already in Use
- Change PORT in backend `.env`
- Update VITE_API_URL in frontend `.env` accordingly

### CORS Errors
- Ensure backend CORS is configured for frontend URL
- Check FRONTEND_URL in backend `.env` (defaults to http://localhost:3000)

### PDF Generation Fails
- Ensure `backend/generated/` directory exists (created automatically)
- Check file permissions

## Production Deployment

1. Set `NODE_ENV=production`
2. Use strong, unique `JWT_SECRET`
3. Configure production MongoDB
4. Set proper CORS origins
5. Use environment variables for all secrets
6. Enable HTTPS
7. Set up proper logging

## Need Help?

Check the main README.md for detailed API documentation and feature descriptions.


