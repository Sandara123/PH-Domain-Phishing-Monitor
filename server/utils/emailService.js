import nodemailer from 'nodemailer'
import logger from '../config/logger.js'

// Create reusable transporter
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: parseInt(process.env.EMAIL_PORT),
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD
    }
  })
}

export const sendEmail = async ({ to, subject, text, html }) => {
  try {
    const transporter = createTransporter()

    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to,
      subject,
      text,
      html: html || text
    }

    const info = await transporter.sendMail(mailOptions)
    
    logger.info(`Email sent successfully to ${to}: ${info.messageId}`)
    return { success: true, messageId: info.messageId }
  } catch (error) {
    logger.error(`Email sending failed: ${error.message}`)
    return { success: false, error: error.message }
  }
}

export const sendAlertEmail = async (user, domain, riskLevel) => {
  const subject = `🚨 ${riskLevel.toUpperCase()} Risk Domain Detected: ${domain.domain}`
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
        .content { background: #f9f9f9; padding: 20px; border: 1px solid #ddd; }
        .risk-badge { display: inline-block; padding: 5px 15px; border-radius: 20px; font-weight: bold; }
        .risk-high { background: #fee; color: #c00; }
        .risk-medium { background: #ffc; color: #c60; }
        .risk-low { background: #efe; color: #060; }
        .domain { font-size: 18px; font-weight: bold; color: #667eea; margin: 10px 0; }
        .reasons { background: white; padding: 15px; border-left: 4px solid #667eea; margin: 15px 0; }
        .btn { display: inline-block; padding: 12px 24px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin-top: 15px; }
        .footer { text-align: center; margin-top: 20px; color: #888; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🛡️ PH Phishing Domain Monitor Alert</h1>
        </div>
        <div class="content">
          <p>Dear ${user.name},</p>
          <p>A suspicious domain has been detected by our monitoring system:</p>
          
          <div class="domain">${domain.domain}</div>
          <span class="risk-badge risk-${riskLevel}">${riskLevel.toUpperCase()} RISK</span>
          
          <div class="reasons">
            <strong>Detection Reasons:</strong>
            <ul>
              ${domain.reasons.map(reason => `<li>${reason}</li>`).join('')}
            </ul>
          </div>
          
          <p><strong>Matched Brand:</strong> ${domain.matchedBrand || 'None'}</p>
          <p><strong>Similarity Score:</strong> ${domain.similarity}%</p>
          <p><strong>Detected:</strong> ${new Date(domain.createdAt).toLocaleString()}</p>
          
          <a href="${process.env.CLIENT_URL}/domains/${domain._id}" class="btn">View Full Report</a>
        </div>
        <div class="footer">
          <p>This is an automated alert from PH Phishing Domain Monitor</p>
          <p>To adjust your notification preferences, visit your account settings</p>
        </div>
      </div>
    </body>
    </html>
  `

  return await sendEmail({
    to: user.email,
    subject,
    html
  })
}

export const sendWelcomeEmail = async (user) => {
  const subject = 'Welcome to PH Phishing Domain Monitor'
  
  const html = `
    <h1>Welcome, ${user.name}!</h1>
    <p>Thank you for joining PH Phishing Domain Monitor.</p>
    <p>You're now part of a community dedicated to protecting Philippine users from phishing attacks.</p>
    <p><a href="${process.env.CLIENT_URL}/dashboard">Get Started</a></p>
  `

  return await sendEmail({
    to: user.email,
    subject,
    html
  })
}
