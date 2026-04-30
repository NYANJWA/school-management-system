const express = require('express');
const router = express.Router();
const smsService = require('../services/smsService');
const { db } = require('../config/database');

// Middleware to check if user is admin (you may need to adjust this based on your auth system)
const isAdmin = (req, res, next) => {
  // For now, we'll assume admin check is done
  // You should implement proper authentication middleware
  next();
};

// Get SMS settings
router.get('/settings', isAdmin, async (req, res) => {
  try {
    const settings = await smsService.getSettings();
    
    // Don't send API key to frontend for security
    if (settings) {
      settings.api_key = settings.api_key ? '***********' : null;
    }
    
    res.json(settings);
  } catch (error) {
    console.error('Error fetching SMS settings:', error);
    res.status(500).json({ error: 'Failed to fetch SMS settings' });
  }
});

// Update SMS settings
router.put('/settings', isAdmin, async (req, res) => {
  try {
    const { api_key, username, sender_id, enabled, test_mode, daily_limit } = req.body;
    
    // If api_key is masked, fetch the real one from database
    let actualApiKey = api_key;
    if (api_key === '***********') {
      const currentSettings = await smsService.getSettings();
      actualApiKey = currentSettings.api_key;
    }
    
    await smsService.updateSettings({
      api_key: actualApiKey,
      username,
      sender_id,
      enabled: enabled ? 1 : 0,
      test_mode: test_mode ? 1 : 0,
      daily_limit
    });
    
    res.json({ success: true, message: 'SMS settings updated successfully' });
  } catch (error) {
    console.error('Error updating SMS settings:', error);
    res.status(500).json({ error: 'Failed to update SMS settings' });
  }
});

// Test SMS connection
router.post('/test', isAdmin, async (req, res) => {
  try {
    const { phone } = req.body;
    
    if (!phone) {
      return res.status(400).json({ error: 'Phone number is required' });
    }
    
    const message = 'Test message from School Management System. SMS service is working correctly!';
    
    const result = await smsService.sendSMS(phone, message, 'test', {
      name: 'Test User',
      type: 'test',
      id: null
    });
    
    res.json({
      success: true,
      message: 'Test SMS sent successfully',
      details: result
    });
  } catch (error) {
    console.error('Error sending test SMS:', error);
    res.status(500).json({ error: error.message });
  }
});

// Send single SMS
router.post('/send', isAdmin, async (req, res) => {
  try {
    const { phone, message, sms_type, recipient_name, recipient_type, recipient_id } = req.body;
    
    if (!phone || !message || !sms_type) {
      return res.status(400).json({ error: 'Phone, message, and SMS type are required' });
    }
    
    const result = await smsService.sendSMS(phone, message, sms_type, {
      name: recipient_name,
      type: recipient_type,
      id: recipient_id
    });
    
    res.json({
      success: true,
      message: 'SMS sent successfully',
      details: result
    });
  } catch (error) {
    console.error('Error sending SMS:', error);
    res.status(500).json({ error: error.message });
  }
});

// Send bulk SMS
router.post('/send-bulk', isAdmin, async (req, res) => {
  try {
    const { recipients, message, sms_type } = req.body;
    
    if (!recipients || !Array.isArray(recipients) || recipients.length === 0) {
      return res.status(400).json({ error: 'Recipients array is required' });
    }
    
    if (!message || !sms_type) {
      return res.status(400).json({ error: 'Message and SMS type are required' });
    }
    
    const result = await smsService.sendBulkSMS(recipients, message, sms_type);
    
    res.json({
      success: true,
      message: `Sent ${result.sent} of ${result.total} SMS`,
      details: result
    });
  } catch (error) {
    console.error('Error sending bulk SMS:', error);
    res.status(500).json({ error: error.message });
  }
});

// Send templated SMS
router.post('/send-template', isAdmin, async (req, res) => {
  try {
    const { phone, template_name, data, recipient_name, recipient_type, recipient_id } = req.body;
    
    if (!phone || !template_name || !data) {
      return res.status(400).json({ error: 'Phone, template name, and data are required' });
    }
    
    const result = await smsService.sendTemplatedSMS(phone, template_name, data, {
      name: recipient_name,
      type: recipient_type,
      id: recipient_id
    });
    
    res.json({
      success: true,
      message: 'SMS sent successfully',
      details: result
    });
  } catch (error) {
    console.error('Error sending templated SMS:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get all templates
router.get('/templates', isAdmin, async (req, res) => {
  try {
    const templates = await smsService.getAllTemplates();
    res.json(templates);
  } catch (error) {
    console.error('Error fetching templates:', error);
    res.status(500).json({ error: 'Failed to fetch templates' });
  }
});

// Get single template
router.get('/templates/:name', isAdmin, async (req, res) => {
  try {
    const template = await smsService.getTemplate(req.params.name);
    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }
    res.json(template);
  } catch (error) {
    console.error('Error fetching template:', error);
    res.status(500).json({ error: 'Failed to fetch template' });
  }
});

// Create template
router.post('/templates', isAdmin, async (req, res) => {
  try {
    const { template_name, template_text, variables, sms_type } = req.body;
    
    if (!template_name || !template_text || !sms_type) {
      return res.status(400).json({ error: 'Template name, text, and type are required' });
    }
    
    db.run(`
      INSERT INTO sms_templates (template_name, template_text, variables, sms_type)
      VALUES (?, ?, ?, ?)
    `, [template_name, template_text, JSON.stringify(variables || []), sms_type], function(err) {
      if (err) {
        if (err.message.includes('UNIQUE')) {
          return res.status(400).json({ error: 'Template name already exists' });
        }
        throw err;
      }
      
      res.json({
        success: true,
        message: 'Template created successfully',
        id: this.lastID
      });
    });
  } catch (error) {
    console.error('Error creating template:', error);
    res.status(500).json({ error: 'Failed to create template' });
  }
});

// Update template
router.put('/templates/:id', isAdmin, async (req, res) => {
  try {
    const { template_text, variables, sms_type, active } = req.body;
    
    db.run(`
      UPDATE sms_templates 
      SET template_text = ?, variables = ?, sms_type = ?, active = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [template_text, JSON.stringify(variables || []), sms_type, active ? 1 : 0, req.params.id], function(err) {
      if (err) throw err;
      
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Template not found' });
      }
      
      res.json({
        success: true,
        message: 'Template updated successfully'
      });
    });
  } catch (error) {
    console.error('Error updating template:', error);
    res.status(500).json({ error: 'Failed to update template' });
  }
});

// Get SMS history
router.get('/history', isAdmin, async (req, res) => {
  try {
    const filters = {
      sms_type: req.query.sms_type,
      status: req.query.status,
      recipient_type: req.query.recipient_type,
      date_from: req.query.date_from,
      date_to: req.query.date_to,
      limit: parseInt(req.query.limit) || 100
    };
    
    const history = await smsService.getHistory(filters);
    res.json(history);
  } catch (error) {
    console.error('Error fetching SMS history:', error);
    res.status(500).json({ error: 'Failed to fetch SMS history' });
  }
});

// Get SMS statistics
router.get('/statistics', isAdmin, async (req, res) => {
  try {
    const period = req.query.period || 'today';
    const stats = await smsService.getStatistics(period);
    
    // Also get daily limit info
    const limitInfo = await smsService.checkDailyLimit();
    
    res.json({
      ...stats,
      daily_limit: limitInfo
    });
  } catch (error) {
    console.error('Error fetching SMS statistics:', error);
    res.status(500).json({ error: 'Failed to fetch SMS statistics' });
  }
});

// Get recipients by class
router.get('/recipients/class/:classId', isAdmin, async (req, res) => {
  try {
    const classId = req.params.classId;
    
    db.all(`
      SELECT 
        s.id,
        s.first_name || ' ' || s.last_name as name,
        s.phone as student_phone,
        s.parent_phone,
        s.parent_name
      FROM students s
      WHERE s.class_id = ? AND s.status = 'active'
    `, [classId], (err, rows) => {
      if (err) throw err;
      
      const recipients = [];
      
      rows.forEach(student => {
        // Add student if has phone
        if (student.student_phone) {
          recipients.push({
            id: student.id,
            name: student.name,
            phone: student.student_phone,
            type: 'student'
          });
        }
        
        // Add parent if has phone
        if (student.parent_phone) {
          recipients.push({
            id: student.id,
            name: student.parent_name || `Parent of ${student.name}`,
            phone: student.parent_phone,
            type: 'parent'
          });
        }
      });
      
      res.json(recipients);
    });
  } catch (error) {
    console.error('Error fetching class recipients:', error);
    res.status(500).json({ error: 'Failed to fetch recipients' });
  }
});

// Get all recipients (students and parents)
router.get('/recipients/all', isAdmin, async (req, res) => {
  try {
    const recipientType = req.query.type; // 'student', 'parent', or 'all'
    
    db.all(`
      SELECT 
        s.id,
        s.first_name || ' ' || s.last_name as name,
        s.phone as student_phone,
        s.parent_phone,
        s.parent_name,
        c.name as class_name
      FROM students s
      LEFT JOIN classes c ON s.class_id = c.id
      WHERE s.status = 'active'
    `, [], (err, rows) => {
      if (err) throw err;
      
      const recipients = [];
      
      rows.forEach(student => {
        // Add student if has phone and type matches
        if (student.student_phone && (!recipientType || recipientType === 'all' || recipientType === 'student')) {
          recipients.push({
            id: student.id,
            name: student.name,
            phone: student.student_phone,
            type: 'student',
            class: student.class_name
          });
        }
        
        // Add parent if has phone and type matches
        if (student.parent_phone && (!recipientType || recipientType === 'all' || recipientType === 'parent')) {
          recipients.push({
            id: student.id,
            name: student.parent_name || `Parent of ${student.name}`,
            phone: student.parent_phone,
            type: 'parent',
            class: student.class_name
          });
        }
      });
      
      res.json(recipients);
    });
  } catch (error) {
    console.error('Error fetching all recipients:', error);
    res.status(500).json({ error: 'Failed to fetch recipients' });
  }
});

module.exports = router;
