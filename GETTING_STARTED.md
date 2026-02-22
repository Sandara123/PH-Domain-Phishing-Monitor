# 🚀 Next Steps - Getting Started with Your Enhanced System

Congratulations! Your PH Phishing Domain Monitor has been significantly upgraded. Here's what to do next:

---

## 📦 1. Install New Dependencies

First, install all the new packages we've added:

```bash
npm install
```

This will install:
- MongoDB and Mongoose for database
- JWT and bcryptjs for authentication
- Nodemailer for email notifications
- Express security middleware (helmet, cors, rate-limit)
- WHOIS and DNS utilities
- Export libraries (jsPDF, papaparse)
- Logging with Winston
- And more...

---

## 🗄️ 2. Setup MongoDB

### Option A: Local MongoDB (Development)

**Windows:**
1. Download MongoDB Community Server from https://www.mongodb.com/try/download/community
2. Install with default settings
3. Start MongoDB:
   ```powershell
   net start MongoDB
   ```

**Linux/Mac:**
```bash
# Install MongoDB
# (See official MongoDB docs for your OS)

# Start MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod
```

### Option B: MongoDB Atlas (Cloud - Recommended for Production)

1. Go to https://www.mongodb.com/cloud/atlas
2. Create a free account
3. Create a new cluster (M0 Free tier available)
4. Click "Connect" > "Connect your application"
5. Copy the connection string
6. Use it in your `.env` file

---

## ⚙️ 3. Configure Environment Variables

1. Copy the example environment file:
   ```bash
   cp .env.example .env
   ```

2. Edit `.env` with your settings:
   ```bash
   # Minimal configuration to get started:
   NODE_ENV=development
   PORT=5000
   CLIENT_URL=http://localhost:5173
   
   # MongoDB (Local)
   MONGODB_URI=mongodb://localhost:27017/ph-phishing-monitor
   # OR MongoDB Atlas
   # MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/ph-phishing-monitor
   
   # Generate a secure JWT secret (run this in terminal):
   # node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   JWT_SECRET=your-generated-secret-here
   JWT_EXPIRE=24h
   
   # Email (Gmail example - requires App Password)
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASSWORD=your-app-specific-password
   EMAIL_FROM=PH Phishing Monitor <noreply@yourdomain.com>
   ```

### Setting up Gmail App Password:
1. Go to Google Account > Security
2. Enable 2-Step Verification
3. Go to App passwords
4. Generate a password for "Mail"
5. Use this password in `EMAIL_PASSWORD`

---

## 🚀 4. Start the Application

### Development Mode (Recommended for testing)

```bash
# Option 1: Run both frontend and backend together
npm run dev:all

# Option 2: Run separately in two terminals
# Terminal 1 - Frontend
npm run dev

# Terminal 2 - Backend
npm run dev:server
```

The application will be available at:
- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:5000/api

---

## 👤 5. Create Your First Admin Account

### Using API (Recommended):

1. Start the application
2. Use a tool like Postman or cURL to register:

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "name": "Admin User",
    "password": "SecurePassword123"
  }'
```

3. Upgrade to admin role in MongoDB:

```bash
# Connect to MongoDB
mongosh

# Use your database
use ph-phishing-monitor

# Update user role to admin
db.users.updateOne(
  { email: "admin@example.com" },
  { $set: { role: "admin", isVerified: true } }
)

# Verify
db.users.findOne({ email: "admin@example.com" })

exit
```

### Or directly in MongoDB:

```bash
mongosh

use ph-phishing-monitor

db.users.insertOne({
  email: "admin@example.com",
  name: "Admin User",
  password: "$2a$10$YourHashedPasswordHere", // Will be hashed on login
  role: "admin",
  isVerified: true,
  notificationPreferences: {
    email: true,
    sms: false,
    alertLevel: "medium-high"
  },
  createdAt: new Date(),
  updatedAt: new Date()
})
```

---

## 🧪 6. Test the New Features

### A. Test Domain Scanning

1. Open http://localhost:5173
2. Click "Scan Now" button
3. View the analyzed domains with risk scores

### B. Test Export Features

1. After scanning, click the "Export" dropdown
2. Try exporting as:
   - PDF Report
   - CSV Data  
   - JSON Data

### C. Test Authentication (Optional for now)

1. Navigate to `/api/auth/register` endpoint
2. Register a test account
3. Login and get a JWT token
4. Use the token to access protected endpoints

---

## 📊 7. Explore New API Endpoints

Test the new API capabilities:

### Health Check
```bash
curl http://localhost:5000/api/health
```

### Quick Scan (No auth required)
```bash
curl http://localhost:5000/api/scan
```

### Register User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","name":"Test User","password":"Test123!"}'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Test123!"}'
```

### Scan Domains (With auth)
```bash
curl -X POST http://localhost:5000/api/domains/scan \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "domains": ["suspicious-domain.ph", "test-phishing.ph"],
    "checkWhois": true,
    "checkDns": true,
    "sendAlerts": false
  }'
```

### Get Statistics
```bash
curl http://localhost:5000/api/domains/stats \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## 🎨 8. Customize for Your Needs

### Add More Philippine Brands

Edit `server/utils/domainAnalyzer.js` and add to the `phBrands` array:

```javascript
const phBrands = [
  'bdo', 'bpi', 'metrobank', // ... existing brands
  'your-custom-brand',       // Add here
  'another-brand'
]
```

### Customize Email Templates

Edit `server/utils/emailService.js` to modify:
- Email subject lines
- HTML templates
- Notification triggers

### Adjust Risk Scoring

Modify `server/utils/domainAnalyzer.js`:
- Change point values for different factors
- Add new detection patterns
- Adjust risk thresholds

---

## 🔍 9. Monitor and Debug

### View Application Logs

```bash
# Backend logs
npm run dev:server
# Watch for MongoDB connection, API requests, errors

# Check log files (after production setup)
tail -f logs/combined.log
tail -f logs/error.log
```

### MongoDB Queries

```bash
mongosh

use ph-phishing-monitor

# View all domains
db.domains.find().pretty()

# Count by risk level
db.domains.countDocuments({ risk: "high" })

# View users
db.users.find().pretty()

# View alerts
db.alerts.find().limit(10).pretty()
```

---

## 📖 10. Learn the System

### Key Files to Understand:

1. **`server/index.js`** - Main server, all routes
2. **`server/utils/domainAnalyzer.js`** - Core detection logic
3. **`server/controllers/domainController.js`** - Domain operations
4. **`src/components/PhishingMonitor.jsx`** - Main UI component
5. **`.env.example`** - All configuration options

### Read the Documentation:

- [DEVELOPMENT_PLAN.md](DEVELOPMENT_PLAN.md) - Full roadmap and architecture
- [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) - Production deployment
- [README.md](README.md) - Project overview

---

## 🚀 11. Deploy to Production

When you're ready to go live:

1. Follow [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md)
2. Key steps:
   - Get a VPS (DigitalOcean, Linode, etc.)
   - Setup MongoDB (Atlas recommended)
   - Configure domain and SSL
   - Use PM2 for process management
   - Setup Nginx reverse proxy
   - Enable monitoring and backups

---

## 🆘 Troubleshooting

### MongoDB Connection Issues
```bash
# Check if MongoDB is running
# Windows:
sc query MongoDB

# Linux/Mac:
sudo systemctl status mongod

# Check connection in Node.js
node -e "require('mongoose').connect('mongodb://localhost:27017/test').then(() => console.log('Connected!'))"
```

### Port Already in Use
```bash
# Windows - Kill process on port 5000
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Linux/Mac
lsof -ti:5000 | xargs kill -9
```

### Email Not Sending
- Verify Gmail App Password is correct
- Check .env EMAIL_* variables
- Review logs: `logs/error.log`
- Test with a simple script first

---

## 📞 Get Help

If you encounter issues:

1. Check the logs first
2. Review the documentation
3. Common issues are covered in DEPLOYMENT_GUIDE.md
4. Search for error messages in the codebase
5. Check MongoDB connection and credentials

---

## 🎯 What's Next?

Once everything is working:

1. **Customize the branding** - Update colors, logos, text
2. **Add more features** - See DEVELOPMENT_PLAN.md for ideas
3. **Integrate external APIs** - VirusTotal, Google Safe Browsing
4. **Setup monitoring** - Uptime Robot, Sentry
5. **Deploy to production** - Follow DEPLOYMENT_GUIDE.md
6. **Create user documentation** - Help guides, videos
7. **Share with community** - Get feedback, iterate

---

## ✅ Quick Checklist

- [ ] Dependencies installed (`npm install`)
- [ ] MongoDB running
- [ ] `.env` file configured
- [ ] Application starts without errors
- [ ] Can scan domains
- [ ] Export features working
- [ ] Reviewed documentation
- [ ] Created admin account
- [ ] Tested API endpoints

---

**You're all set! Welcome to the enhanced PH Phishing Domain Monitor! 🎉**

Questions? Check the docs or review the code comments for guidance.

Happy monitoring! 🛡️
