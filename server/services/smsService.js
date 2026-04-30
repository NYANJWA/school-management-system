const AfricasTalking = require('africastalking');
const { db } = require('../config/database');

class SMSService {
  constructor() {
    this.client = null;
    this.sms = null;
    this.initialized = false;
  }

  // Initialize Africa's Talking client
  initialize(username, apiKey) {
    try {
      this.client = AfricasTalking({
        apiKey: apiKey,
        username: username
      });
      this.sms = this.client.SMS;
      this.initialized = true;
      console.log('✓ SMS Service initialized');
      return true;
    } catch (error) {
      console.error('Error initializing SMS service:', error);
      return false;
    }
  }

  // Get SMS settings from database
  async getSettings() {
    return new Promise((resolve, reject) => {
      db.get('SELECT * FROM sms_settings WHERE id = 1', [], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  }

  // Update SMS settings
  async updateSettings(settings) {
    return new Promise((resolve, reject) => {
      const { api_key, username, sender_id, enabled, test_mode, daily_limit } = settings;
      
      db.run(`
        UPDATE sms_settings 
        SET api_key = ?, username = ?, sender_id = ?, enabled = ?, test_mode = ?, daily_limit = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = 1
      `, [api_key, username, sender_id, enabled, test_mode, daily_limit], (err) => {
        if (err) reject(err);
        else {
          // Reinitialize with new credentials
          if (api_key && username) {
            this.initialize(username, api_key);
          }
          resolve({ success: true });
        }
      });
    });
  }

  // Format phone number to international format
  formatPhoneNumber(phone) {
    if (!phone) return null;
    
    // Remove spaces, dashes, and parentheses
    phone = phone.replace(/[\s\-\(\)]/g, '');
    
    // If starts with 0, replace with +254
    if (phone.startsWith('0')) {
      phone = '+254' + phone.substring(1);
    }
    
    // If starts with 254, add +
    if (phone.startsWith('254')) {
      phone = '+' + phone;
    }
    
    // If doesn't start with +, assume it needs +254
    if (!phone.startsWith('+')) {
      phone = '+254' + phone;
    }
    
    return phone;
  }

  // Validate Kenyan phone number
  validatePhoneNumber(phone) {
    const formatted = this.formatPhoneNumber(phone);
    if (!formatted) return false;
    
    // Kenyan numbers: +254XXXXXXXXX (12 digits total)
    const regex = /^\+254[17]\d{8}$/;
    return regex.test(formatted);
  }

  // Replace template variables
  replaceTemplateVariables(template, data) {
    let message = template;
    
    Object.keys(data).forEach(key => {
      const placeholder = `{${key}}`;
      message = message.replace(new RegExp(placeholder, 'g'), data[key] || '');
    });
    
    return message;
  }

  // Get template by name
  async getTemplate(templateName) {
    return new Promise((resolve, reject) => {
      db.get('SELECT * FROM sms_templates WHERE template_name = ? AND active = 1', [templateName], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  }

  // Get all templates
  async getAllTemplates() {
    return new Promise((resolve, reject) => {
      db.all('SELECT * FROM sms_templates ORDER BY sms_type, template_name', [], (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }

  // Check daily limit
  async checkDailyLimit() {
    return new Promise((resolve, reject) => {
      const today = new Date().toISOString().split('T')[0];
      
      db.get(`
        SELECT COUNT(*) as count FROM sms_notifications 
        WHERE DATE(created_at) = ? AND status != 'failed'
      `, [today], async (err, row) => {
        if (err) {
          reject(err);
        } else {
          const settings = await this.getSettings();
          const limit = settings?.daily_limit || 1000;
          resolve({
            count: row.count,
            limit: limit,
            remaining: limit - row.count,
            exceeded: row.count >= limit
          });
        }
      });
    });
  }

  // Log SMS to database
  async logSMS(data) {
    return new Promise((resolve, reject) => {
      const { recipient_phone, recipient_name, recipient_type, recipient_id, message, sms_type, status, provider_message_id, cost, error_message } = data;
      
      db.run(`
        INSERT INTO sms_notifications 
        (recipient_phone, recipient_name, recipient_type, recipient_id, message, sms_type, status, provider_message_id, cost, error_message, sent_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
      `, [recipient_phone, recipient_name, recipient_type, recipient_id, message, sms_type, status, provider_message_id, cost, error_message], function(err) {
        if (err) reject(err);
        else resolve({ id: this.lastID });
      });
    });
  }

  // Add log entry
  async addLog(notificationId, eventType, details) {
    return new Promise((resolve, reject) => {
      db.run(`
        INSERT INTO sms_logs (notification_id, event_type, details)
        VALUES (?, ?, ?)
      `, [notificationId, eventType, details], (err) => {
        if (err) reject(err);
        else resolve({ success: true });
      });
    });
  }

  // Send single SMS
  async sendSMS(phone, message, smsType, recipientData = {}) {
    try {
      // Check if SMS is enabled
      const settings = await this.getSettings();
      if (!settings || !settings.enabled) {
        throw new Error('SMS service is disabled');
      }

      // Check daily limit
      const limitCheck = await this.checkDailyLimit();
      if (limitCheck.exceeded) {
        throw new Error(`Daily SMS limit of ${limitCheck.limit} exceeded`);
      }

      // Format and validate phone number
      const formattedPhone = this.formatPhoneNumber(phone);
      if (!this.validatePhoneNumber(formattedPhone)) {
        throw new Error(`Invalid phone number: ${phone}`);
      }

      // Initialize client if not already done
      if (!this.initialized && settings.api_key && settings.username) {
        this.initialize(settings.username, settings.api_key);
      }

      if (!this.initialized) {
        throw new Error('SMS service not properly configured');
      }

      // Send SMS via Africa's Talking
      const options = {
        to: [formattedPhone],
        message: message
      };

      // Only add sender ID if not in test mode and sender ID exists
      if (!settings.test_mode && settings.sender_id) {
        options.from = settings.sender_id;
      }

      const result = await this.sms.send(options);
      
      // Log to database
      const logData = {
        recipient_phone: formattedPhone,
        recipient_name: recipientData.name || null,
        recipient_type: recipientData.type || null,
        recipient_id: recipientData.id || null,
        message: message,
        sms_type: smsType,
        status: 'sent',
        provider_message_id: result.SMSMessageData?.Recipients?.[0]?.messageId || null,
        cost: result.SMSMessageData?.Recipients?.[0]?.cost || 0,
        error_message: null
      };

      const logged = await this.logSMS(logData);
      await this.addLog(logged.id, 'sent', JSON.stringify(result));

      return {
        success: true,
        messageId: result.SMSMessageData?.Recipients?.[0]?.messageId,
        status: result.SMSMessageData?.Recipients?.[0]?.status,
        cost: result.SMSMessageData?.Recipients?.[0]?.cost,
        notificationId: logged.id
      };

    } catch (error) {
      console.error('Error sending SMS:', error);
      
      // Log failed SMS
      try {
        const logData = {
          recipient_phone: this.formatPhoneNumber(phone),
          recipient_name: recipientData.name || null,
          recipient_type: recipientData.type || null,
          recipient_id: recipientData.id || null,
          message: message,
          sms_type: smsType,
          status: 'failed',
          provider_message_id: null,
          cost: 0,
          error_message: error.message
        };
        
        const logged = await this.logSMS(logData);
        await this.addLog(logged.id, 'failed', error.message);
      } catch (logError) {
        console.error('Error logging failed SMS:', logError);
      }

      throw error;
    }
  }

  // Send bulk SMS
  async sendBulkSMS(recipients, message, smsType) {
    const results = {
      total: recipients.length,
      sent: 0,
      failed: 0,
      details: []
    };

    for (const recipient of recipients) {
      try {
        const result = await this.sendSMS(
          recipient.phone,
          message,
          smsType,
          {
            name: recipient.name,
            type: recipient.type,
            id: recipient.id
          }
        );
        
        results.sent++;
        results.details.push({
          phone: recipient.phone,
          name: recipient.name,
          status: 'sent',
          messageId: result.messageId
        });
      } catch (error) {
        results.failed++;
        results.details.push({
          phone: recipient.phone,
          name: recipient.name,
          status: 'failed',
          error: error.message
        });
      }
    }

    return results;
  }

  // Send SMS using template
  async sendTemplatedSMS(phone, templateName, data, recipientData = {}) {
    const template = await this.getTemplate(templateName);
    if (!template) {
      throw new Error(`Template not found: ${templateName}`);
    }

    const message = this.replaceTemplateVariables(template.template_text, data);
    return await this.sendSMS(phone, message, template.sms_type, recipientData);
  }

  // Get SMS history
  async getHistory(filters = {}) {
    return new Promise((resolve, reject) => {
      let query = 'SELECT * FROM sms_notifications WHERE 1=1';
      const params = [];

      if (filters.sms_type) {
        query += ' AND sms_type = ?';
        params.push(filters.sms_type);
      }

      if (filters.status) {
        query += ' AND status = ?';
        params.push(filters.status);
      }

      if (filters.recipient_type) {
        query += ' AND recipient_type = ?';
        params.push(filters.recipient_type);
      }

      if (filters.date_from) {
        query += ' AND DATE(created_at) >= ?';
        params.push(filters.date_from);
      }

      if (filters.date_to) {
        query += ' AND DATE(created_at) <= ?';
        params.push(filters.date_to);
      }

      query += ' ORDER BY created_at DESC LIMIT ?';
      params.push(filters.limit || 100);

      db.all(query, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }

  // Get SMS statistics
  async getStatistics(period = 'today') {
    return new Promise((resolve, reject) => {
      let dateFilter = '';
      
      switch (period) {
        case 'today':
          dateFilter = "DATE(created_at) = DATE('now')";
          break;
        case 'week':
          dateFilter = "DATE(created_at) >= DATE('now', '-7 days')";
          break;
        case 'month':
          dateFilter = "DATE(created_at) >= DATE('now', '-30 days')";
          break;
        default:
          dateFilter = '1=1';
      }

      db.get(`
        SELECT 
          COUNT(*) as total,
          SUM(CASE WHEN status = 'sent' OR status = 'delivered' THEN 1 ELSE 0 END) as sent,
          SUM(CASE WHEN status = 'failed' THEN 1 ELSE 0 END) as failed,
          SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
          SUM(cost) as total_cost,
          COUNT(DISTINCT recipient_phone) as unique_recipients
        FROM sms_notifications
        WHERE ${dateFilter}
      `, [], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  }
}

// Export singleton instance
module.exports = new SMSService();
