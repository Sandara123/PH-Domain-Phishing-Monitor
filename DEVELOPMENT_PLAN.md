# PH Phishing Domain Monitor - Production Roadmap

## 🎯 Project Vision
Transform the PH Phishing Domain Monitor into a production-ready, scalable system for detecting and reporting phishing domains targeting Philippine users.

---

## 📊 Recommended Tech Stack

### Frontend
- **Framework**: React 18 (already in use) ✅
- **Styling**: Tailwind CSS (already configured) ✅
- **Charts**: Chart.js or Recharts for visualizations
- **State Management**: React Context API or Zustand (lightweight)
- **HTTP Client**: Axios for API calls
- **Date Handling**: date-fns or Day.js
- **PDF Export**: jsPDF + jsPDF-autotable
- **CSV Export**: papaparse

### Backend
- **Runtime**: Node.js with Express ✅
- **Database**: MongoDB (flexible schema for domain data)
- **ODM**: Mongoose for MongoDB interactions
- **Authentication**: JWT + bcrypt
- **Rate Limiting**: express-rate-limit
- **Security**: helmet, cors, express-validator
- **Email**: Nodemailer with Gmail/SendGrid
- **SMS**: Twilio or Semaphore (PH-based)
- **Scheduling**: node-cron for periodic scans
- **Logging**: Winston or Pino

### External APIs
1. **WHOIS**: whois-json or whois npm package
2. **VirusTotal**: Official VirusTotal API v3
3. **Google Safe Browsing**: @google-cloud/safe-browsing
4. **DNS Checks**: dns.promises (Node.js built-in)
5. **SSL Certificate**: node-ssl-checker
6. **PhishTank**: PhishTank API for known phishing sites

### DevOps & Deployment
- **Environment**: dotenv for configuration
- **Process Manager**: PM2 for production
- **Reverse Proxy**: Nginx
- **SSL**: Let's Encrypt (Certbot)
- **Hosting**: 
  - VPS: DigitalOcean, Linode, or Vultr
  - Platform: Railway, Render, or Heroku
- **Monitoring**: Uptime Robot, Sentry for error tracking

---

## 🗄️ Database Structure

### Collections

#### 1. **domains**
```javascript
{
  _id: ObjectId,
  domain: String (indexed, unique),
  registeredDate: Date,
  lastScanned: Date,
  risk: String ('low', 'medium', 'high'),
  score: Number (0-100),
  status: String ('active', 'inactive', 'taken_down', 'whitelisted'),
  matchedBrand: String,
  similarity: Number,
  reasons: Array<String>,
  whoisData: {
    registrar: String,
    registrantCountry: String,
    createdDate: Date,
    expiryDate: Date,
    nameServers: Array<String>
  },
  dnsRecords: {
    A: Array<String>,
    MX: Array<String>,
    NS: Array<String>
  },
  externalChecks: {
    virusTotal: {
      malicious: Number,
      suspicious: Number,
      clean: Number,
      lastChecked: Date
    },
    googleSafeBrowsing: {
      isSafe: Boolean,
      threats: Array<String>,
      lastChecked: Date
    },
    phishTank: {
      isPhishing: Boolean,
      lastChecked: Date
    }
  },
  screenshots: Array<String>, // URLs to screenshots
  reportedBy: Array<ObjectId>, // User IDs
  reportCount: Number,
  tags: Array<String>,
  notes: String,
  createdAt: Date,
  updatedAt: Date
}
```

#### 2. **users**
```javascript
{
  _id: ObjectId,
  email: String (unique),
  password: String (hashed),
  name: String,
  role: String ('admin', 'analyst', 'viewer'),
  notificationPreferences: {
    email: Boolean,
    sms: Boolean,
    alertLevel: String ('all', 'medium-high', 'high')
  },
  phoneNumber: String,
  isVerified: Boolean,
  createdAt: Date,
  lastLogin: Date
}
```

#### 3. **alerts**
```javascript
{
  _id: ObjectId,
  domainId: ObjectId (ref: domains),
  userId: ObjectId (ref: users),
  type: String ('sms', 'email', 'in-app'),
  message: String,
  status: String ('sent', 'failed', 'pending'),
  sentAt: Date,
  createdAt: Date
}
```

#### 4. **whitelists**
```javascript
{
  _id: ObjectId,
  domain: String (indexed),
  reason: String,
  addedBy: ObjectId (ref: users),
  createdAt: Date
}
```

#### 5. **blacklists**
```javascript
{
  _id: ObjectId,
  domain: String (indexed),
  reason: String,
  severity: String ('low', 'medium', 'high', 'critical'),
  addedBy: ObjectId (ref: users),
  createdAt: Date
}
```

#### 6. **scan_history**
```javascript
{
  _id: ObjectId,
  scanType: String ('manual', 'scheduled', 'api'),
  domainsScanned: Number,
  threatsFound: Number,
  duration: Number (milliseconds),
  initiatedBy: ObjectId (ref: users),
  status: String ('completed', 'failed', 'in_progress'),
  createdAt: Date
}
```

---

## 🎨 UI/UX Improvements

### Design Principles
- **Clean & Modern**: Material Design or Tailwind UI components
- **Beginner-Friendly**: Clear labels, tooltips, guided workflows
- **Responsive**: Mobile-first design
- **Accessible**: WCAG 2.1 Level AA compliance
- **Fast**: Optimized loading, skeleton screens, lazy loading

### Key Pages

1. **Dashboard** (/)
   - Real-time statistics cards
   - Risk distribution pie chart
   - Timeline of recent threats
   - Quick action buttons

2. **Domain List** (/domains)
   - Advanced search & filters
   - Sortable table
   - Bulk actions
   - Export options

3. **Domain Details** (/domains/:id)
   - Complete domain analysis
   - WHOIS information
   - DNS records
   - External API results
   - Screenshot preview
   - Action buttons (whitelist, report, etc.)

4. **Alerts** (/alerts)
   - Notification history
   - Configure preferences
   - Test notifications

5. **Reports** (/reports)
   - Generate custom reports
   - Export as PDF/CSV
   - Scheduled reports

6. **Settings** (/settings)
   - API key management
   - Notification preferences
   - Whitelist/Blacklist management
   - User management (admin only)

7. **Analytics** (/analytics)
   - Threat trends over time
   - Brand targeting analysis
   - Geographic distribution
   - Attack pattern insights

---

## 🔒 Security Measures

### Against Abuse
1. **Rate Limiting**
   - API: 100 requests/15min per IP
   - Scan: 10 scans/hour per user
   - Authentication: 5 failed attempts = 15min lockout

2. **Authentication & Authorization**
   - JWT tokens with 24h expiry
   - Refresh token rotation
   - Role-based access control (RBAC)
   - Email verification required

3. **Input Validation**
   - Sanitize all user inputs
   - Domain format validation
   - SQL injection prevention (via Mongoose)
   - XSS protection (helmet middleware)

4. **HTTPS Enforcement**
   - SSL/TLS certificates
   - Redirect HTTP → HTTPS
   - HSTS headers

5. **API Security**
   - API key rotation
   - Environment variable protection
   - Secure API key storage (never in frontend)
   - CORS configuration

6. **Database Security**
   - MongoDB authentication enabled
   - IP whitelisting
   - Regular backups
   - Encrypted connections

7. **Monitoring & Logging**
   - Log all API requests
   - Monitor for suspicious activity
   - Alert on rate limit violations
   - Error tracking (Sentry)

---

## 🚀 Feature Implementation Plan

### Phase 1: Foundation (Weeks 1-2)
- [x] Fix existing issues
- [x] Set up proper routing
- [ ] Install and configure MongoDB
- [ ] Create database schemas
- [ ] Implement user authentication
- [ ] Set up environment variables
- [ ] Add logging system

### Phase 2: Core Features (Weeks 3-4)
- [ ] Enhanced domain analyzer with scoring
- [ ] WHOIS API integration
- [ ] DNS lookup integration
- [ ] Basic CRUD operations for domains
- [ ] Search and filter functionality
- [ ] Domain detail view
- [ ] Whitelist/Blacklist system

### Phase 3: External Integrations (Weeks 5-6)
- [ ] VirusTotal API integration
- [ ] Google Safe Browsing integration
- [ ] PhishTank integration
- [ ] SSL certificate checker
- [ ] Automated periodic scans (cron jobs)

### Phase 4: Alerts & Notifications (Week 7)
- [ ] Email notification system
- [ ] SMS notification system (optional)
- [ ] In-app notifications
- [ ] Alert preferences management
- [ ] Notification history

### Phase 5: Dashboard & Analytics (Week 8)
- [ ] Statistics dashboard
- [ ] Chart.js integration
- [ ] Risk distribution charts
- [ ] Timeline visualization
- [ ] Trend analysis
- [ ] Geographic maps (optional)

### Phase 6: Export & Reporting (Week 9)
- [ ] CSV export functionality
- [ ] PDF report generation
- [ ] Custom report builder
- [ ] Scheduled reports
- [ ] Email reports

### Phase 7: Polish & Testing (Week 10)
- [ ] UI/UX refinements
- [ ] Performance optimization
- [ ] Security audit
- [ ] Unit tests
- [ ] Integration tests
- [ ] User acceptance testing

### Phase 8: Deployment (Week 11)
- [ ] Production environment setup
- [ ] Domain registration
- [ ] SSL certificate installation
- [ ] PM2 configuration
- [ ] Nginx reverse proxy
- [ ] Database migration
- [ ] Monitoring setup

### Phase 9: Documentation (Week 12)
- [ ] User manual
- [ ] API documentation
- [ ] Deployment guide
- [ ] Troubleshooting guide
- [ ] Video tutorials (optional)

---

## 📈 Scalability Considerations

1. **Database**
   - Index frequently queried fields
   - Implement pagination
   - Consider sharding for large datasets
   - Regular cleanup of old data

2. **Caching**
   - Redis for session storage
   - Cache API responses
   - CDN for static assets

3. **Asynchronous Processing**
   - Queue system (Bull/Bee-Queue)
   - Background workers for scans
   - Webhook notifications

4. **Load Balancing**
   - Multiple server instances
   - PM2 cluster mode
   - Nginx load balancing

5. **Monitoring**
   - Server metrics (CPU, RAM, disk)
   - Application metrics
   - Error rates
   - Response times

---

## 💰 Cost Estimation (Monthly)

### Minimal Setup
- **VPS**: $5-10 (DigitalOcean Basic Droplet)
- **Domain**: $1-2 (amortized)
- **SSL**: Free (Let's Encrypt)
- **Total**: ~$7-12/month

### Standard Setup
- **VPS**: $20-40 (Better specs)
- **MongoDB Atlas**: $9-25 (Shared cluster)
- **SendGrid**: Free tier (100 emails/day)
- **VirusTotal**: Free tier (limited requests)
- **Total**: ~$30-65/month

### Production Setup
- **VPS**: $40-80 (High performance)
- **MongoDB Atlas**: $57+ (Dedicated cluster)
- **SendGrid**: $15+ (paid tier)
- **Twilio SMS**: Pay per SMS
- **VirusTotal**: $500+ (premium)
- **Monitoring**: $10-30
- **Total**: ~$600+/month

---

## 🎓 Beginner-Friendly Features

1. **Guided Tour**: First-time user walkthrough
2. **Tooltips**: Explain technical terms
3. **Help Center**: Searchable documentation
4. **Video Tutorials**: Screen recordings
5. **Sample Data**: Pre-loaded examples
6. **Wizard Mode**: Step-by-step workflows
7. **Status Indicators**: Clear visual feedback
8. **Error Messages**: Helpful, actionable messages
9. **Keyboard Shortcuts**: Power user features
10. **Mobile App**: Future consideration

---

## 📞 Support & Maintenance

1. **Bug Tracking**: GitHub Issues
2. **Feature Requests**: User feedback form
3. **Community**: Discord or Slack
4. **Updates**: Monthly releases
5. **Security Patches**: Immediate deployment
6. **Backup Strategy**: Daily automated backups

---

## ✅ Success Metrics

1. **Performance**
   - Page load < 2 seconds
   - API response < 500ms
   - 99.9% uptime

2. **User Satisfaction**
   - System usability scale (SUS) > 70
   - User retention > 60%
   - Feature adoption > 50%

3. **Detection Accuracy**
   - False positive rate < 5%
   - Detection rate > 95%
   - Response time < 1 hour

---

## 🔄 Next Steps

1. Review and approve this plan
2. Set up development environment
3. Create project timeline
4. Assign tasks
5. Begin Phase 1 implementation

---

**Last Updated**: February 22, 2026
**Version**: 1.0
**Status**: Ready for Implementation
