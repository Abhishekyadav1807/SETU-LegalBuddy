# Environment Variables Setup Guide

## 📁 Where to Create .env Files

You need to create **TWO** `.env` files:

1. **Backend**: `backend/.env` (in the backend folder)
2. **Frontend**: `frontend/.env` (in the frontend folder)

---

## 🔧 Backend .env File

**Location**: `backend/.env`

**Content**:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/setu
JWT_SECRET=your_jwt_secret_key_here_change_in_production
CLAUDE_API_KEY=your_claude_api_key
GOOGLE_TRANSLATE_API_KEY=your_translate_key
NODE_ENV=development
```

### Explanation of Backend Variables:

- **PORT**: Server port (default: 5000)
- **MONGO_URI**: MongoDB connection string
  - Local: `mongodb://localhost:27017/setu`
  - MongoDB Atlas: `mongodb+srv://username:password@cluster.mongodb.net/setu`
- **JWT_SECRET**: Secret key for JWT tokens (⚠️ **CHANGE THIS** - use a strong random string)
- **CLAUDE_API_KEY**: (Optional) Claude API key for AI chat - app works without it
- **GOOGLE_TRANSLATE_API_KEY**: (Optional) Google Translate API key - app works without it
- **NODE_ENV**: `development` or `production`

### ⚠️ Important for Backend:
- **JWT_SECRET**: Generate a strong secret key. You can use:
  ```bash
  # On Linux/Mac
  openssl rand -base64 32
  
  # Or use any random string generator
  ```
  Example: `JWT_SECRET=my_super_secret_key_12345_abcdef`

---

## 🎨 Frontend .env File

**Location**: `frontend/.env`

**Content**:
```env
VITE_API_URL=http://localhost:5000/api
```

### Explanation of Frontend Variables:

- **VITE_API_URL**: Backend API URL
  - Local development: `http://localhost:5000/api`
  - Production: `https://your-api-domain.com/api`

---

## 📝 Step-by-Step Instructions

### For Backend:

1. Navigate to backend folder:
   ```bash
   cd backend
   ```

2. Create `.env` file:
   - **Windows**: Create a new file named `.env` in the `backend` folder
   - **Mac/Linux**: Run `touch .env` in terminal

3. Copy and paste the backend content above

4. **IMPORTANT**: Replace `your_jwt_secret_key_here_change_in_production` with a strong random string

5. Update `MONGO_URI` if using MongoDB Atlas instead of local MongoDB

### For Frontend:

1. Navigate to frontend folder:
   ```bash
   cd frontend
   ```

2. Create `.env` file:
   - **Windows**: Create a new file named `.env` in the `frontend` folder
   - **Mac/Linux**: Run `touch .env` in terminal

3. Copy and paste the frontend content above

4. If your backend runs on a different port, update the URL accordingly

---

## 🔐 Optional API Keys

### Claude API Key (for AI Chat)
- Get it from: https://console.anthropic.com/
- Without it: App will use fallback responses (still works!)

### Google Translate API Key
- Get it from: https://console.cloud.google.com/
- Without it: Translation will return original text (still works!)

---

## ✅ Verification

After creating both files, verify:

1. **Backend `.env`** exists at: `backend/.env`
2. **Frontend `.env`** exists at: `frontend/.env`
3. Both files contain the correct variables
4. JWT_SECRET is changed to a strong random string

---

## 🚨 Common Issues

### Issue: "Cannot find module 'dotenv'"
**Solution**: Run `npm install` in backend folder

### Issue: "Environment variable not found"
**Solution**: 
- Check file is named exactly `.env` (not `.env.txt`)
- Check file is in correct location
- Restart the server after creating/modifying `.env`

### Issue: MongoDB connection error
**Solution**: 
- Check MongoDB is running
- Verify MONGO_URI is correct
- For MongoDB Atlas, ensure IP is whitelisted

---

## 📋 Quick Checklist

- [ ] Created `backend/.env` file
- [ ] Created `frontend/.env` file
- [ ] Updated JWT_SECRET with strong random string
- [ ] Updated MONGO_URI (if using Atlas)
- [ ] Verified file locations are correct
- [ ] Restarted servers after creating files

---

## 🎯 Example .env Files

### Backend Example (with real values):
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/setu
JWT_SECRET=my_very_secure_secret_key_abc123xyz789
CLAUDE_API_KEY=sk-ant-api03-xxxxxxxxxxxxx
GOOGLE_TRANSLATE_API_KEY=AIzaSyxxxxxxxxxxxxx
NODE_ENV=development
```

### Frontend Example:
```env
VITE_API_URL=http://localhost:5000/api
```

That's it! Your environment is now configured. 🎉


