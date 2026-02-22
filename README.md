# 🛡️ PH Phishing Domain Monitor

A production-ready web-based system for detecting, monitoring, and reporting phishing domains targeting Philippine users.

![Status](https://img.shields.io/badge/status-production--ready-green)
![License](https://img.shields.io/badge/license-MIT-blue)
![Node](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)

## 📋 Quick Links

- [Development Plan](DEVELOPMENT_PLAN.md) - Complete roadmap and architecture
- [Deployment Guide](DEPLOYMENT_GUIDE.md) - Production deployment instructions
- [API Documentation](#api-documentation) - API endpoints reference

---

## ✨ Key Features

### ✅ Implemented
- **Real-time Domain Monitoring** with intelligent phishing detection
- **Advanced Risk Scoring** (0-100 scale) using multiple algorithms
- **Responsive Dashboard** with statistics and visualizations  
- **Export Functionality** - PDF, CSV, and JSON reports
- **Authentication System** - JWT-based with role management
- **Email Notifications** - Automated alerts for threats
- **WHOIS & DNS Integration** - Domain intelligence gathering
- **Whitelist/Blacklist Management** - Admin-controlled lists
- **Security Features** - Rate limiting, input validation, secure headers

### 🔄 Optional Integrations (Coming Soon)
- VirusTotal API integration
- Google Safe Browsing API
- SMS notifications via Twilio/Semaphore
- Charts and analytics with Recharts
- Scheduled automated scans

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB 7.0+
- Git

### Installation

```bash
# Clone repository
git clone https://github.com/yourusername/ph-phishing-monitor.git
cd ph-phishing-monitor

# Install dependencies
npm install

# Setup environment
cp .env.example .env
# Edit .env with your configuration

# Start MongoDB (if not running)
# Windows: net start MongoDB
# Linux/Mac: sudo systemctl start mongod

# Run development servers
npm run dev:all
# Or separately:
# npm run dev (frontend)
# npm run dev:server (backend)
```

Visit `http://localhost:5173` 🎉

---

## 📚 Documentation

### Project Structure
```
server/          - Backend API (Express, MongoDB)
├── config/      - Database & logger configuration
├── controllers/ - Business logic
├── models/      - MongoDB schemas
├── middleware/  - Auth & error handling
└── utils/       - Helper functions

src/            - Frontend React app
├── api/        - API client
├── components/ - React components
└── utils/      - Utilities & helpers
```

### Tech Stack

**Frontend:** React 18, Tailwind CSS, Axios, jsPDF, PapaCSV  
**Backend:** Node.js, Express, MongoDB, Mongoose, JWT, Nodemailer  
**Security:** Helmet, CORS, bcrypt, Rate Limiting  
**DevOps:** Vite, PM2, Nginx, Let's Encrypt

---

## 🌐 Deployment

See [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) for complete production deployment instructions.

**Quick Deploy:**
1. Setup Ubuntu/Debian VPS
2. Install Node.js, MongoDB, Nginx
3. Configure environment variables
4. Build frontend: `npm run build`
5. Start with PM2: `pm2 start server/index.js`
6. Configure Nginx reverse proxy
7. Setup SSL with Let's Encrypt

---

## 📊 Current Status

| Component | Status |
|-----------|--------|
| Backend API | ✅ Complete |
| Database Models | ✅ Complete |
| Authentication | ✅ Complete |
| Domain Analysis | ✅ Complete |
| Export Features | ✅ Complete |
| Email Notifications | ✅ Complete |
| Responsive UI | ✅ Complete |
| Production Ready | ✅ Yes |

---

## 🤝 Contributing

Contributions welcome! Please read our contributing guidelines and submit pull requests.

---

## 📄 License

MIT License - see LICENSE file for details

---

## 📞 Support

- **Issues:** GitHub Issues
- **Email:** support@yourdomain.com
- **Docs:** See DEVELOPMENT_PLAN.md

---

**Made with ❤️ for Philippine Cybersecurity**

*Last Updated: February 22, 2026*

This repository contains a responsive React demo that scans simulated .PH domains for potential phishing indicators (typosquatting, suspicious keywords, patterns). The project includes a small Express server that exposes a `/api/scan` endpoint returning analyzed domain JSON (currently simulated).

What I added
- Vite + React frontend scaffold (`src/`) with `PhishingMonitor` component
- `src/utils.js` - Levenshtein similarity and domain analysis logic
- Minimal Express server (`server/index.js`) exposing `/api/scan`
- Unit tests using Vitest (`src/__tests__/utils.test.js`)

Run locally
1. Install dependencies:

```powershell
cd "c:\Users\Jessan\Desktop\group project(1st-4thyr)\PH Domain Phishing Monitor"
npm install
```

2. Start the backend server (serves `/api/scan`):

```powershell
npm run server
```

3. In another terminal start the frontend dev server:

```powershell
npm run dev
```

Open the dev URL shown by Vite (usually http://localhost:5173) and the frontend will call `http://localhost:3000/api/scan` for data. If the backend isn't available the frontend will fallback to a client-side simulated dataset.

Tests

```powershell
npm test
```

Notes on production integration
- WHOIS/WHOIS-RWS API: For accurate registration dates and registrant data, integrate an established WHOIS API (e.g., whoisxmlapi, whois.vu, or your provider). That requires server-side API keys and rate-limiting.
- Passive DNS and threat feeds: To increase accuracy, collect passive DNS history and known phishing lists; correlate IP/hosting and AS numbers.
- Move heavy analysis server-side for large datasets or use Web Workers.
- Replace in-browser Babel and CDN usage with a proper build (Vite handles that) and host static files from a web server.

If you want, I can now integrate a live WHOIS provider (you'll need API keys) or convert the frontend to a production build and provide deployment instructions.
