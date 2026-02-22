# Production Deployment Guide
## PH Phishing Domain Monitor

This guide will help you deploy the PH Phishing Domain Monitor to a production environment.

---

## 📋 Prerequisites

- Ubuntu/Debian VPS (DigitalOcean, Linode, Vultr, etc.)
- Domain name pointed to your server IP
- SSH access to your server
- Basic Linux command line knowledge

---

## 🚀 Step-by-Step Deployment

### 1. Server Setup

```bash
# Connect to your server
ssh root@your-server-ip

# Update system packages
sudo apt update && sudo apt upgrade -y

# Install Node.js 18.x (LTS)
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Verify installation
node -v
npm -v

# Install PM2 globally (process manager)
sudo npm install -g pm2

# Install Nginx
sudo apt install -y nginx

# Install MongoDB
# Import MongoDB public key
curl -fsSL https://www.mongodb.org/static/pgp/server-7.0.asc | \
   sudo gpg -o /usr/share/keyrings/mongodb-server-7.0.gpg \
   --dearmor

# Add MongoDB repository
echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-7.0.gpg ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | \
   sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list

# Update and install
sudo apt update
sudo apt install -y mongodb-org

# Start and enable MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod
```

### 2. Secure MongoDB

```bash
# Connect to MongoDB
mongosh

# Create admin user
use admin
db.createUser({
  user: "admin",
  pwd: "YOUR_STRONG_PASSWORD",
  roles: ["root"]
})

# Create app database and user
use ph-phishing-monitor
db.createUser({
  user: "phmonitor",
  pwd: "YOUR_APP_PASSWORD",
  roles: ["readWrite"]
})

exit

# Enable MongoDB authentication
sudo nano /etc/mongod.conf

# Add these lines:
security:
  authorization: enabled

# Restart MongoDB
sudo systemctl restart mongod
```

### 3. Clone and Setup Application

```bash
# Create app directory
sudo mkdir -p /var/www/ph-phishing-monitor
cd /var/www/ph-phishing-monitor

# Clone your repository (or upload files via SFTP)
git clone https://github.com/yourusername/ph-phishing-monitor.git .

# Or if uploading manually:
# Use FileZilla or scp to upload your project files

# Set proper permissions
sudo chown -R $USER:$USER /var/www/ph-phishing-monitor

# Install dependencies
npm install

# Create production .env file
cp .env.example .env
nano .env
```

### 4. Configure Environment Variables

Edit `.env` file:

```bash
NODE_ENV=production
PORT=5000
CLIENT_URL=https://yourdomain.com

# MongoDB (use the credentials you created)
MONGODB_URI=mongodb://phmonitor:YOUR_APP_PASSWORD@localhost:27017/ph-phishing-monitor

# Generate a strong JWT secret
JWT_SECRET=$(openssl rand -base64 32)
JWT_EXPIRE=24h

# Email Configuration (Gmail example)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-specific-password
EMAIL_FROM=PH Phishing Monitor <noreply@yourdomain.com>

# Add your API keys (optional but recommended)
VIRUSTOTAL_API_KEY=your-key-here
GOOGLE_SAFE_BROWSING_API_KEY=your-key-here

# Rate limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Enable features
ENABLE_SMS_NOTIFICATIONS=false
ENABLE_SCHEDULED_SCANS=true
ENABLE_VIRUSTOTAL=false
ENABLE_GOOGLE_SAFE_BROWSING=false

# Admin credentials
ADMIN_EMAIL=admin@yourdomain.com
ADMIN_PASSWORD=ChangeThisPassword!

# Security
BCRYPT_ROUNDS=10
```

### 5. Build Frontend

```bash
# Build the React app for production
npm run build

# This creates a /dist folder with optimized static files
```

### 6. Setup PM2 (Process Manager)

```bash
# Start the application with PM2
pm2 start server/index.js --name ph-phishing-monitor

# Save PM2 configuration
pm2 save

# Setup PM2 to start on boot
pm2 startup
# Follow the instructions shown

# View logs
pm2 logs ph-phishing-monitor

# Monitor application
pm2 monit
```

### 7. Configure Nginx as Reverse Proxy

```bash
# Create Nginx configuration
sudo nano /etc/nginx/sites-available/ph-phishing-monitor

# Add this configuration:
```

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    # Increase client body size for uploads
    client_max_body_size 10M;

    # Serve static files
    location / {
        root /var/www/ph-phishing-monitor/dist;
        try_files $uri $uri/ /index.html;
    }

    # Proxy API requests to Node.js
    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;

    # Enable gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/x-javascript application/xml+rss application/json;
}
```

```bash
# Enable the site
sudo ln -s /etc/nginx/sites-available/ph-phishing-monitor /etc/nginx/sites-enabled/

# Remove default Nginx page
sudo rm /etc/nginx/sites-enabled/default

# Test Nginx configuration
sudo nginx -t

# Restart Nginx
sudo systemctl restart nginx
```

### 8. Setup SSL with Let's Encrypt

```bash
# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Obtain SSL certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Follow the prompts:
# - Enter your email
# - Agree to terms
# - Choose to redirect HTTP to HTTPS (recommended)

# Certbot will automatically configure Nginx for HTTPS

# Test auto-renewal
sudo certbot renew --dry-run

# SSL certificates will auto-renew every 90 days
```

### 9. Setup Firewall

```bash
# Install UFW (Uncomplicated Firewall)
sudo apt install -y ufw

# Allow SSH (IMPORTANT: Do this first!)
sudo ufw allow OpenSSH

# Allow HTTP and HTTPS
sudo ufw allow 'Nginx Full'

# Enable firewall
sudo ufw enable

# Check status
sudo ufw status
```

### 10. Create Initial Admin User

```bash
# Connect to MongoDB
mongosh -u phmonitor -p YOUR_APP_PASSWORD --authenticationDatabase ph-phishing-monitor

use ph-phishing-monitor

# Create admin user (password will be hashed by the app)
# You'll need to use the registration endpoint or create directly:
# POST to https://yourdomain.com/api/auth/register with admin credentials

# Then update the role to admin:
db.users.updateOne(
  { email: "admin@yourdomain.com" },
  { $set: { role: "admin", isVerified: true } }
)

exit
```

### 11. Setup Monitoring (Optional but Recommended)

```bash
# Install PM2 monitoring
pm2 install pm2-logrotate

# Configure log rotation
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 7

# Setup server monitoring
sudo apt install -y htop

# Consider setting up:
# - Uptime Robot (https://uptimerobot.com) - Free uptime monitoring
# - Sentry (https://sentry.io) - Error tracking
# - CloudFlare - CDN and DDoS protection
```

---

## 🔄 Updating the Application

```bash
# Navigate to app directory
cd /var/www/ph-phishing-monitor

# Pull latest changes
git pull origin main

# Install any new dependencies
npm install

# Rebuild frontend
npm run build

# Restart the application
pm2 restart ph-phishing-monitor

# Check logs
pm2 logs ph-phishing-monitor --lines 50
```

---

## 🗄️ Database Backup

```bash
# Create backup directory
sudo mkdir -p /var/backups/mongodb

# Manual backup
mongodump --uri="mongodb://phmonitor:YOUR_APP_PASSWORD@localhost:27017/ph-phishing-monitor" --out=/var/backups/mongodb/backup-$(date +%Y%m%d)

# Setup automated daily backups
sudo nano /etc/cron.daily/mongodb-backup

# Add this script:
```

```bash
#!/bin/bash
BACKUP_DIR="/var/backups/mongodb"
DATE=$(date +%Y%m%d)
mongodump --uri="mongodb://phmonitor:YOUR_APP_PASSWORD@localhost:27017/ph-phishing-monitor" --out="$BACKUP_DIR/backup-$DATE"
find $BACKUP_DIR -type d -mtime +7 -exec rm -rf {} \;
```

```bash
# Make it executable
sudo chmod +x /etc/cron.daily/mongodb-backup

# Restore from backup
mongorestore --uri="mongodb://phmonitor:YOUR_APP_PASSWORD@localhost:27017/ph-phishing-monitor" /var/backups/mongodb/backup-20260222
```

---

## 🔧 Troubleshooting

### Check Application Status
```bash
pm2 status
pm2 logs ph-phishing-monitor --lines 100
```

### Check Server Resources
```bash
htop
df -h
free -m
```

### Check Nginx
```bash
sudo nginx -t
sudo systemctl status nginx
sudo tail -f /var/log/nginx/error.log
```

### Check MongoDB
```bash
sudo systemctl status mongod
mongosh
```

### Common Issues

**Issue: Application won't start**
- Check PM2 logs: `pm2 logs`
- Verify .env file exists and has correct values
- Ensure MongoDB is running: `sudo systemctl status mongod`

**Issue: Can't access website**
- Check Nginx status: `sudo systemctl status nginx`
- Verify domain DNS is pointing to server IP
- Check firewall: `sudo ufw status`

**Issue: Database connection failed**
- Verify MongoDB credentials in .env
- Check MongoDB is running and accepting connections
- Ensure MongoDB authentication is configured correctly

---

## 📊 Performance Optimization

### Enable Redis Caching (Optional)

```bash
# Install Redis
sudo apt install -y redis-server

# Configure Redis
sudo nano /etc/redis/redis.conf
# Set: supervised systemd

# Restart Redis
sudo systemctl restart redis
sudo systemctl enable redis

# Update .env to use Redis for sessions
REDIS_URL= redis://localhost:6379
```

### Optimize MongoDB

```bash
# Create indexes for better performance
mongosh -u phmonitor -p YOUR_APP_PASSWORD --authenticationDatabase ph-phishing-monitor

use ph-phishing-monitor

# Create indexes
db.domains.createIndex({ domain: 1 }, { unique: true })
db.domains.createIndex({ risk: 1 })
db.domains.createIndex({ createdAt: -1 })
db.domains.createIndex({ lastScanned: 1 })

exit
```

---

## 🔒 Security Checklist

- [ ] MongoDB authentication enabled
- [ ] Strong passwords for all accounts
- [ ] SSL/HTTPS configured
- [ ] Firewall (UFW) enabled
- [ ] Regular backups scheduled
- [ ] Security headers configured in Nginx
- [ ] Rate limiting enabled
- [ ] Environment variables secured
- [ ] Server SSH key-based authentication
- [ ] Regular system updates scheduled
- [ ] Monitoring setup (Uptime Robot, Sentry)

---

## 📈 Post-Deployment

1. Test all functionality:
   - Registration/Login
   - Domain scanning
   - Export features
   - Email notifications
   
2. Monitor for 24-48 hours:
   - Check PM2 logs regularly
   - Monitor server resources
   - Test from different devices
   
3. Setup Monitoring:
   - Uptime Robot for availability
   - Google Analytics for usage (optional)
   - Sentry for error tracking

4. Documentation:
   - Create user manual
   - Document API endpoints
   - Create video tutorials

---

## 📞 Support

For issues, refer to:
- Application logs: `pm2 logs ph-phishing-monitor`
- Nginx logs: `/var/log/nginx/error.log`
- MongoDB logs: `/var/log/mongodb/mongod.log`
- System logs: `journalctl -xe`

---

**Congratulations! Your PH Phishing Domain Monitor is now live in production! 🎉**
