import React, { useState, useEffect } from 'react';
import axios from '../api/axios';
import './Common.css';
import './SMSManagement.css';

const SMSManagement = () => {
  const [activeTab, setActiveTab] = useState('send');
  const [settings, setSettings] = useState(null);
  const [templates, setTemplates] = useState([]);
  const [history, setHistory] = useState([]);
  const [statistics, setStatistics] = useState(null);
  const [classes, setClasses] = useState([]);
  
  // Send SMS state
  const [recipientType, setRecipientType] = useState('individual');
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedRecipients, setSelectedRecipients] = useState([]);
  const [availableRecipients, setAvailableRecipients] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [customMessage, setCustomMessage] = useState('');
  const [templateData, setTemplateData] = useState({});
  const [previewMessage, setPreviewMessage] = useState('');
  
  // Test SMS state
  const [testPhone, setTestPhone] = useState('');
  
  // Loading and message states
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchSettings();
    fetchTemplates();
    fetchHistory();
    fetchStatistics();
    fetchClasses();
  }, []);

  useEffect(() => {
    if (recipientType === 'class' && selectedClass) {
      fetchClassRecipients(selectedClass);
    } else if (recipientType === 'all') {
      fetchAllRecipients();
    } else if (recipientType === 'individual') {
      // Fetch all recipients for individual selection
      fetchAllRecipients();
    }
  }, [recipientType, selectedClass]);

  useEffect(() => {
    updatePreview();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTemplate, templateData, customMessage]);

  const fetchSettings = async () => {
    try {
      const response = await axios.get('/api/sms/settings');
      setSettings(response.data);
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  };

  const fetchTemplates = async () => {
    try {
      const response = await axios.get('/api/sms/templates');
      setTemplates(response.data);
    } catch (error) {
      console.error('Error fetching templates:', error);
    }
  };

  const fetchHistory = async () => {
    try {
      const response = await axios.get('/api/sms/history?limit=50');
      setHistory(response.data);
    } catch (error) {
      console.error('Error fetching history:', error);
    }
  };

  const fetchStatistics = async () => {
    try {
      const response = await axios.get('/api/sms/statistics?period=today');
      setStatistics(response.data);
    } catch (error) {
      console.error('Error fetching statistics:', error);
    }
  };

  const fetchClasses = async () => {
    try {
      const response = await axios.get('/api/classes');
      setClasses(response.data);
    } catch (error) {
      console.error('Error fetching classes:', error);
    }
  };

  const fetchClassRecipients = async (classId) => {
    try {
      console.log('Fetching class recipients for class:', classId);
      const response = await axios.get(`/api/sms/recipients/class/${classId}`);
      console.log('Class recipients response:', response.data);
      setAvailableRecipients(response.data);
    } catch (error) {
      console.error('Error fetching class recipients:', error);
      console.error('Error response:', error.response?.data);
      setMessage({ 
        type: 'error', 
        text: `Failed to load class recipients: ${error.response?.data?.error || error.message}` 
      });
      setAvailableRecipients([]);
    }
  };

  const fetchAllRecipients = async () => {
    try {
      console.log('Fetching all recipients...');
      const response = await axios.get('/api/sms/recipients/all');
      console.log('Recipients response:', response.data);
      setAvailableRecipients(response.data);
    } catch (error) {
      console.error('Error fetching all recipients:', error);
      console.error('Error response:', error.response?.data);
      console.error('Error status:', error.response?.status);
      setMessage({ 
        type: 'error', 
        text: `Failed to load recipients: ${error.response?.data?.error || error.message}` 
      });
      setAvailableRecipients([]);
    }
  };

  const updatePreview = () => {
    if (selectedTemplate) {
      const template = templates.find(t => t.id === parseInt(selectedTemplate));
      if (template) {
        let preview = template.template_text;
        Object.keys(templateData).forEach(key => {
          preview = preview.replace(new RegExp(`{${key}}`, 'g'), templateData[key] || `{${key}}`);
        });
        setPreviewMessage(preview);
      }
    } else {
      setPreviewMessage(customMessage);
    }
  };

  const handleSendSMS = async () => {
    if (!settings?.enabled) {
      setMessage({ type: 'error', text: 'SMS service is disabled. Please enable it in settings.' });
      return;
    }

    if (recipientType === 'individual' && selectedRecipients.length === 0) {
      setMessage({ type: 'error', text: 'Please select at least one recipient' });
      return;
    }

    if (!previewMessage) {
      setMessage({ type: 'error', text: 'Please enter a message or select a template' });
      return;
    }

    setLoading(true);
    try {
      let recipients = [];
      
      if (recipientType === 'individual') {
        recipients = selectedRecipients.map(id => {
          const recipient = availableRecipients.find(r => r.id === id);
          return recipient;
        });
      } else {
        recipients = availableRecipients;
      }

      const response = await axios.post('/api/sms/send-bulk', {
        recipients: recipients.map(r => ({
          phone: r.phone,
          name: r.name,
          type: r.type,
          id: r.id
        })),
        message: previewMessage,
        sms_type: selectedTemplate ? templates.find(t => t.id === parseInt(selectedTemplate))?.sms_type : 'custom'
      });

      setMessage({ type: 'success', text: response.data.message });
      fetchHistory();
      fetchStatistics();
      
      // Reset form
      setSelectedRecipients([]);
      setCustomMessage('');
      setTemplateData({});
      setSelectedTemplate('');
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.error || 'Failed to send SMS' });
    } finally {
      setLoading(false);
    }
  };

  const handleTestSMS = async () => {
    if (!testPhone) {
      setMessage({ type: 'error', text: 'Please enter a phone number' });
      return;
    }

    setLoading(true);
    try {
      await axios.post('/api/sms/test', { phone: testPhone });
      setMessage({ type: 'success', text: 'Test SMS sent successfully!' });
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.error || 'Failed to send test SMS' });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateSettings = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.put('/api/sms/settings', settings);
      setMessage({ type: 'success', text: 'Settings updated successfully' });
      fetchSettings();
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to update settings' });
    } finally {
      setLoading(false);
    }
  };

  const renderSendTab = () => (
    <div className="sms-send-tab">
      <h3>Send SMS</h3>
      
      {message.text && (
        <div className={`alert alert-${message.type}`}>
          {message.text}
        </div>
      )}

      <div className="form-group">
        <label>Recipient Type</label>
        <select 
          value={recipientType} 
          onChange={(e) => setRecipientType(e.target.value)}
          className="form-control"
        >
          <option value="individual">Individual</option>
          <option value="class">Entire Class</option>
          <option value="all">All Students & Parents</option>
        </select>
      </div>

      {recipientType === 'class' && (
        <div className="form-group">
          <label>Select Class</label>
          <select 
            value={selectedClass} 
            onChange={(e) => setSelectedClass(e.target.value)}
            className="form-control"
          >
            <option value="">-- Select Class --</option>
            {classes.map(cls => (
              <option key={cls.id} value={cls.id}>
                {cls.name} {cls.section ? `(${cls.section})` : ''} - {cls.student_count || 0} students
              </option>
            ))}
          </select>
        </div>
      )}

      {recipientType === 'individual' && (
        <div className="form-group">
          <label>Select Recipients</label>
          {availableRecipients.length === 0 ? (
            <div>
              <p className="text-muted">Loading recipients...</p>
              <p className="text-muted" style={{ fontSize: '12px' }}>
                If this takes too long, check that:
                <br/>• Backend server is running
                <br/>• You are logged in as admin
                <br/>• Students have phone numbers in the database
              </p>
            </div>
          ) : (
            <>
              <select 
                multiple 
                value={selectedRecipients}
                onChange={(e) => setSelectedRecipients(Array.from(e.target.selectedOptions, option => parseInt(option.value)))}
                className="form-control"
                style={{ height: '150px' }}
              >
                {availableRecipients.map((recipient, index) => (
                  <option key={`${recipient.type}-${recipient.id}-${index}`} value={recipient.id}>
                    {recipient.name} ({recipient.type}) - {recipient.phone || 'No phone'}
                  </option>
                ))}
              </select>
              <small>Hold Ctrl/Cmd to select multiple recipients. {selectedRecipients.length} selected.</small>
            </>
          )}
        </div>
      )}

      {recipientType === 'all' && (
        <div className="alert alert-info">
          <strong>Sending to all students and parents</strong>
          <p>Total recipients: {availableRecipients.length}</p>
        </div>
      )}

      {recipientType === 'class' && selectedClass && (
        <div className="alert alert-info">
          <strong>Sending to entire class</strong>
          <p>Total recipients: {availableRecipients.length}</p>
        </div>
      )}

      <div className="form-group">
        <label>Message Template (Optional)</label>
        <select 
          value={selectedTemplate} 
          onChange={(e) => setSelectedTemplate(e.target.value)}
          className="form-control"
        >
          <option value="">-- Custom Message --</option>
          {templates.filter(t => t.active).map(template => (
            <option key={template.id} value={template.id}>
              {template.template_name} ({template.sms_type})
            </option>
          ))}
        </select>
      </div>

      {selectedTemplate && (
        <div className="template-variables">
          <h4>Fill Template Variables</h4>
          {JSON.parse(templates.find(t => t.id === parseInt(selectedTemplate))?.variables || '[]').map(variable => (
            <div key={variable} className="form-group">
              <label>{variable}</label>
              <input
                type="text"
                className="form-control"
                value={templateData[variable] || ''}
                onChange={(e) => setTemplateData({ ...templateData, [variable]: e.target.value })}
                placeholder={`Enter ${variable}`}
              />
            </div>
          ))}
        </div>
      )}

      {!selectedTemplate && (
        <div className="form-group">
          <label>Custom Message</label>
          <textarea
            className="form-control"
            rows="4"
            value={customMessage}
            onChange={(e) => setCustomMessage(e.target.value)}
            placeholder="Enter your message here..."
          />
        </div>
      )}

      <div className="message-preview">
        <h4>Preview</h4>
        <div className="preview-box">
          {previewMessage || 'No message to preview'}
        </div>
        <small>Characters: {previewMessage.length} | SMS Units: {Math.ceil(previewMessage.length / 160)}</small>
      </div>

      <button 
        onClick={handleSendSMS} 
        disabled={loading || !settings?.enabled}
        className="btn btn-primary"
      >
        {loading ? 'Sending...' : 'Send SMS'}
      </button>
    </div>
  );

  const renderHistoryTab = () => (
    <div className="sms-history-tab">
      <h3>SMS History</h3>
      
      <div className="table-responsive">
        <table className="table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Recipient</th>
              <th>Phone</th>
              <th>Type</th>
              <th>Message</th>
              <th>Status</th>
              <th>Cost</th>
            </tr>
          </thead>
          <tbody>
            {history.map(sms => (
              <tr key={sms.id}>
                <td>{new Date(sms.created_at).toLocaleString()}</td>
                <td>{sms.recipient_name}</td>
                <td>{sms.recipient_phone}</td>
                <td>
                  <span className={`badge badge-${sms.recipient_type === 'parent' ? 'info' : 'success'}`}>
                    {sms.recipient_type}
                  </span>
                </td>
                <td style={{ maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {sms.message}
                </td>
                <td>
                  <span className={`badge badge-${sms.status === 'sent' ? 'success' : sms.status === 'failed' ? 'danger' : 'warning'}`}>
                    {sms.status}
                  </span>
                </td>
                <td>KES {sms.cost?.toFixed(2) || '0.00'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderTemplatesTab = () => (
    <div className="sms-templates-tab">
      <h3>SMS Templates</h3>
      
      <div className="templates-list">
        {templates.map(template => (
          <div key={template.id} className="template-card">
            <h4>{template.template_name}</h4>
            <p><strong>Type:</strong> {template.sms_type}</p>
            <p><strong>Message:</strong> {template.template_text}</p>
            <p><strong>Variables:</strong> {JSON.parse(template.variables || '[]').join(', ')}</p>
            <p><strong>Status:</strong> {template.active ? 'Active' : 'Inactive'}</p>
          </div>
        ))}
      </div>
    </div>
  );

  const renderSettingsTab = () => (
    <div className="sms-settings-tab">
      <h3>SMS Settings</h3>
      
      {message.text && (
        <div className={`alert alert-${message.type}`}>
          {message.text}
        </div>
      )}

      {settings && (
        <form onSubmit={handleUpdateSettings}>
          <div className="form-group">
            <label>Provider</label>
            <input
              type="text"
              className="form-control"
              value={settings.provider || ''}
              disabled
            />
          </div>

          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              className="form-control"
              value={settings.username || ''}
              onChange={(e) => setSettings({ ...settings, username: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>API Key</label>
            <input
              type="password"
              className="form-control"
              value={settings.api_key || ''}
              onChange={(e) => setSettings({ ...settings, api_key: e.target.value })}
              placeholder="Enter API key"
            />
          </div>

          <div className="form-group">
            <label>Sender ID</label>
            <input
              type="text"
              className="form-control"
              value={settings.sender_id || ''}
              onChange={(e) => setSettings({ ...settings, sender_id: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>
              <input
                type="checkbox"
                checked={settings.enabled === 1}
                onChange={(e) => setSettings({ ...settings, enabled: e.target.checked ? 1 : 0 })}
              />
              {' '}Enable SMS Service
            </label>
          </div>

          <div className="form-group">
            <label>
              <input
                type="checkbox"
                checked={settings.test_mode === 1}
                onChange={(e) => setSettings({ ...settings, test_mode: e.target.checked ? 1 : 0 })}
              />
              {' '}Test Mode (Sandbox)
            </label>
          </div>

          <div className="form-group">
            <label>Daily Limit</label>
            <input
              type="number"
              className="form-control"
              value={settings.daily_limit || 1000}
              onChange={(e) => setSettings({ ...settings, daily_limit: parseInt(e.target.value) })}
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Saving...' : 'Save Settings'}
          </button>
        </form>
      )}

      <hr />

      <h4>Test SMS</h4>
      <div className="form-group">
        <label>Test Phone Number</label>
        <input
          type="text"
          className="form-control"
          value={testPhone}
          onChange={(e) => setTestPhone(e.target.value)}
          placeholder="+254712345678"
        />
      </div>
      <button onClick={handleTestSMS} className="btn btn-secondary" disabled={loading}>
        {loading ? 'Sending...' : 'Send Test SMS'}
      </button>
    </div>
  );

  const renderStatisticsTab = () => (
    <div className="sms-statistics-tab">
      <h3>SMS Statistics</h3>
      
      {statistics && (
        <div className="stats-grid">
          <div className="stat-card">
            <h4>Total Sent Today</h4>
            <p className="stat-value">{statistics.total || 0}</p>
          </div>
          
          <div className="stat-card">
            <h4>Successful</h4>
            <p className="stat-value success">{statistics.sent || 0}</p>
          </div>
          
          <div className="stat-card">
            <h4>Failed</h4>
            <p className="stat-value danger">{statistics.failed || 0}</p>
          </div>
          
          <div className="stat-card">
            <h4>Pending</h4>
            <p className="stat-value warning">{statistics.pending || 0}</p>
          </div>
          
          <div className="stat-card">
            <h4>Total Cost</h4>
            <p className="stat-value">KES {statistics.total_cost?.toFixed(2) || '0.00'}</p>
          </div>
          
          <div className="stat-card">
            <h4>Unique Recipients</h4>
            <p className="stat-value">{statistics.unique_recipients || 0}</p>
          </div>
          
          {statistics.daily_limit && (
            <>
              <div className="stat-card">
                <h4>Daily Limit</h4>
                <p className="stat-value">{statistics.daily_limit.limit}</p>
              </div>
              
              <div className="stat-card">
                <h4>Remaining Today</h4>
                <p className="stat-value">{statistics.daily_limit.remaining}</p>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );

  return (
    <div className="sms-management">
      <h2>SMS Notification Management</h2>
      
      <div className="tabs">
        <button 
          className={activeTab === 'send' ? 'active' : ''} 
          onClick={() => setActiveTab('send')}
        >
          Send SMS
        </button>
        <button 
          className={activeTab === 'history' ? 'active' : ''} 
          onClick={() => setActiveTab('history')}
        >
          History
        </button>
        <button 
          className={activeTab === 'templates' ? 'active' : ''} 
          onClick={() => setActiveTab('templates')}
        >
          Templates
        </button>
        <button 
          className={activeTab === 'statistics' ? 'active' : ''} 
          onClick={() => setActiveTab('statistics')}
        >
          Statistics
        </button>
        <button 
          className={activeTab === 'settings' ? 'active' : ''} 
          onClick={() => setActiveTab('settings')}
        >
          Settings
        </button>
      </div>

      <div className="tab-content">
        {activeTab === 'send' && renderSendTab()}
        {activeTab === 'history' && renderHistoryTab()}
        {activeTab === 'templates' && renderTemplatesTab()}
        {activeTab === 'statistics' && renderStatisticsTab()}
        {activeTab === 'settings' && renderSettingsTab()}
      </div>
    </div>
  );
};

export default SMSManagement;
