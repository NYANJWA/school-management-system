import React, { useState, useEffect } from 'react';
import axios from 'axios';
import config from '../config';
import './Common.css';

function DisciplineManagement({ user }) {
  const [students, setStudents] = useState([]);
  const [actions, setActions] = useState([]);
  const [appeals, setAppeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(null); // Track which document is being downloaded
  const [activeTab, setActiveTab] = useState('actions'); // actions, appeals
  const [showIssueModal, setShowIssueModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showAppealModal, setShowAppealModal] = useState(false);
  const [selectedAppeal, setSelectedAppeal] = useState(null);
  const [studentFilter, setStudentFilter] = useState({
    gradeLevel: '',
    searchTerm: ''
  });
  const [formData, setFormData] = useState({
    student_id: '',
    action_type: 'suspension',
    reason: '',
    start_date: '',
    end_date: '',
    document: null
  });
  const [appealReview, setAppealReview] = useState({
    decision: 'approved',
    review_notes: ''
  });

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      const [studentsRes, actionsRes, appealsRes] = await Promise.all([
        axios.get('/api/students', { headers }),
        axios.get('/api/discipline/actions', { headers }),
        axios.get('/api/discipline/appeals?status=pending', { headers })
      ]);

      setStudents(studentsRes.data);
      setActions(actionsRes.data);
      setAppeals(appealsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleIssueAction = async (e) => {
    e.preventDefault();
    // Show confirmation modal instead of submitting directly
    setShowConfirmModal(true);
  };

  const confirmIssueAction = async () => {
    const token = localStorage.getItem('token');

    const formDataToSend = new FormData();
    formDataToSend.append('student_id', formData.student_id);
    formDataToSend.append('action_type', formData.action_type);
    formDataToSend.append('reason', formData.reason);
    formDataToSend.append('start_date', formData.start_date);
    if (formData.end_date) {
      formDataToSend.append('end_date', formData.end_date);
    }
    if (formData.document) {
      formDataToSend.append('document', formData.document);
    }

    try {
      await axios.post('/api/discipline/issue', formDataToSend, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });

      alert('Discipline action issued successfully!');
      setShowConfirmModal(false);
      setShowIssueModal(false);
      resetForm();
      fetchData();
    } catch (error) {
      console.error('Error issuing action:', error);
      alert(error.response?.data?.error || 'Error issuing discipline action');
    }
  };

  const handleRevokeAction = async (actionId) => {
    const reason = prompt('Enter reason for revoking this action:');
    if (!reason) return;

    try {
      const token = localStorage.getItem('token');
      await axios.post(`/api/discipline/revoke/${actionId}`, 
        { revoke_reason: reason },
        { headers: { Authorization: `Bearer ${token}` }}
      );

      alert('Discipline action revoked successfully!');
      fetchData();
    } catch (error) {
      console.error('Error revoking action:', error);
      alert(error.response?.data?.error || 'Error revoking action');
    }
  };

  const handleDownloadDocument = async (filename, actionId) => {
    if (!filename) return;
    
    setDownloading(actionId);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `/api/discipline/document/${filename}`,
        {
          headers: { Authorization: `Bearer ${token}` },
          responseType: 'blob'
        }
      );

      // Create a blob URL and trigger download
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading document:', error);
      alert('Error downloading document. Please try again.');
    } finally {
      setDownloading(null);
    }
  };

  const downloadDisciplineHistory = () => {
    const printWindow = window.open('', '_blank');
    
    const content = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Discipline History Report</title>
        <style>
          @page { size: A4; margin: 15mm; }
          body {
            font-family: Arial, sans-serif;
            padding: 20px;
            font-size: 11px;
          }
          .header {
            text-align: center;
            margin-bottom: 20px;
            border-bottom: 2px solid #333;
            padding-bottom: 10px;
          }
          .header h1 {
            margin: 0;
            font-size: 20px;
            color: #333;
          }
          .header p {
            margin: 5px 0;
            color: #666;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 15px;
          }
          th, td {
            border: 1px solid #ddd;
            padding: 6px;
            text-align: left;
          }
          th {
            background-color: #f5f5f5;
            font-weight: bold;
            font-size: 10px;
          }
          td {
            font-size: 9px;
          }
          .badge {
            padding: 2px 6px;
            border-radius: 3px;
            font-size: 8px;
            font-weight: bold;
          }
          .badge-warning {
            background-color: #fff3cd;
            color: #856404;
          }
          .badge-danger {
            background-color: #f8d7da;
            color: #721c24;
          }
          .badge-success {
            background-color: #d4edda;
            color: #155724;
          }
          .summary {
            margin-top: 20px;
            padding: 10px;
            background: #f8f9fa;
            border-radius: 4px;
          }
          .summary h3 {
            margin: 0 0 10px 0;
            font-size: 14px;
          }
          .summary-grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 10px;
          }
          .summary-item {
            text-align: center;
          }
          .summary-value {
            font-size: 18px;
            font-weight: bold;
            color: #333;
          }
          .summary-label {
            font-size: 10px;
            color: #666;
          }
          .footer {
            margin-top: 20px;
            text-align: center;
            font-size: 9px;
            color: #999;
            border-top: 1px solid #ddd;
            padding-top: 10px;
          }
          @media print {
            body { padding: 10px; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>📋 DISCIPLINE HISTORY REPORT</h1>
          <p>Complete Record of All Discipline Actions</p>
          <p>Generated on ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>

        <div class="summary">
          <h3>Summary Statistics</h3>
          <div class="summary-grid">
            <div class="summary-item">
              <div class="summary-value">${actions.length}</div>
              <div class="summary-label">Total Actions</div>
            </div>
            <div class="summary-item">
              <div class="summary-value">${actions.filter(a => a.status === 'active').length}</div>
              <div class="summary-label">Active</div>
            </div>
            <div class="summary-item">
              <div class="summary-value">${actions.filter(a => a.status === 'revoked').length}</div>
              <div class="summary-label">Revoked</div>
            </div>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Date Issued</th>
              <th>Student</th>
              <th>Admission No.</th>
              <th>Roll No.</th>
              <th>Class</th>
              <th>Action Type</th>
              <th>Reason</th>
              <th>Start Date</th>
              <th>End Date</th>
              <th>Status</th>
              <th>Revoke Date</th>
              <th>Revoke Reason</th>
            </tr>
          </thead>
          <tbody>
            ${actions.map(action => `
              <tr>
                <td>${action.issued_date ? new Date(action.issued_date).toLocaleDateString() : 'N/A'}</td>
                <td>${action.student_name}</td>
                <td>${action.admission_number || 'N/A'}</td>
                <td>${action.roll_number}</td>
                <td>${action.class_name}</td>
                <td>
                  <span class="badge ${action.action_type === 'suspension' ? 'badge-warning' : 'badge-danger'}">
                    ${action.action_type.toUpperCase()}
                  </span>
                </td>
                <td>${action.reason}</td>
                <td>${new Date(action.start_date).toLocaleDateString()}</td>
                <td>${action.end_date ? new Date(action.end_date).toLocaleDateString() : 'N/A'}</td>
                <td>
                  <span class="badge ${action.status === 'active' ? 'badge-danger' : 'badge-success'}">
                    ${action.status.toUpperCase()}
                  </span>
                </td>
                <td>${action.revoked_date ? new Date(action.revoked_date).toLocaleDateString() : '-'}</td>
                <td>${action.revoke_reason || '-'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div class="footer">
          <p><strong>Confidential Document</strong> • For administrative use only</p>
          <p>This report contains all discipline actions including active and revoked records</p>
        </div>

        <script>
          window.onload = function() {
            window.print();
          };
        </script>
      </body>
      </html>
    `;

    printWindow.document.write(content);
    printWindow.document.close();
  };

  const handleReviewAppeal = async (e) => {
    e.preventDefault();
    if (!selectedAppeal) return;

    try {
      const token = localStorage.getItem('token');
      await axios.post(`/api/discipline/appeals/${selectedAppeal.id}/review`,
        appealReview,
        { headers: { Authorization: `Bearer ${token}` }}
      );

      alert(`Appeal ${appealReview.decision}!`);
      setShowAppealModal(false);
      setSelectedAppeal(null);
      fetchData();
    } catch (error) {
      console.error('Error reviewing appeal:', error);
      alert('Error reviewing appeal');
    }
  };

  const resetForm = () => {
    setFormData({
      student_id: '',
      action_type: 'suspension',
      reason: '',
      start_date: '',
      end_date: '',
      document: null
    });
    setStudentFilter({
      gradeLevel: '',
      searchTerm: ''
    });
  };

  const getFilteredStudents = () => {
    let filtered = students.filter(s => s.status === 'active');
    
    // Filter by grade level
    if (studentFilter.gradeLevel) {
      filtered = filtered.filter(s => s.grade_level === studentFilter.gradeLevel);
    }
    
    // Filter by search term (admission number or name)
    if (studentFilter.searchTerm) {
      const term = studentFilter.searchTerm.toLowerCase();
      filtered = filtered.filter(s => 
        (s.admission_number && s.admission_number.toLowerCase().includes(term)) ||
        s.first_name.toLowerCase().includes(term) ||
        s.last_name.toLowerCase().includes(term)
      );
    }
    
    // Auto-select if only one student matches
    if (filtered.length === 1 && formData.student_id !== filtered[0].id) {
      setFormData({...formData, student_id: filtered[0].id});
    }
    
    return filtered;
  };

  const openAppealModal = (appeal) => {
    setSelectedAppeal(appeal);
    setAppealReview({ decision: 'approved', review_notes: '' });
    setShowAppealModal(true);
  };

  const getSelectedStudentInfo = () => {
    const student = students.find(s => s.id === parseInt(formData.student_id));
    return student ? `${student.first_name} ${student.last_name} - ${student.admission_number || student.roll_number} (${student.class_name})` : 'N/A';
  };

  if (loading) {
    return <div className="loading">Loading discipline management...</div>;
  }

  return (
    <div className="main-content">
      <div className="container">
        <div className="page-header">
          <h1>📋 Discipline Management</h1>
          <button 
            className="btn btn-primary"
            onClick={() => setShowIssueModal(true)}
          >
            Issue Suspension/Expulsion
          </button>
        </div>

        {/* Tabs */}
        <div className="tabs">
          <button
            className={`tab ${activeTab === 'actions' ? 'active' : ''}`}
            onClick={() => setActiveTab('actions')}
          >
            Discipline Actions ({actions.filter(a => a.status === 'active').length})
          </button>
          <button
            className={`tab ${activeTab === 'appeals' ? 'active' : ''}`}
            onClick={() => setActiveTab('appeals')}
          >
            Pending Appeals ({appeals.length})
          </button>
        </div>

        {/* Discipline Actions Tab */}
        {activeTab === 'actions' && (
          <div className="card" style={{ maxWidth: '1100px', margin: '0 auto', padding: '15px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ fontSize: '16px', margin: 0 }}>Active Discipline Actions</h3>
              <button
                className="btn btn-secondary"
                onClick={downloadDisciplineHistory}
                style={{ fontSize: '13px', padding: '6px 12px' }}
              >
                📥 Download History
              </button>
            </div>
            {actions.filter(a => a.status === 'active').length === 0 ? (
              <p className="no-data">No active discipline actions.</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Admission No.</th>
                    <th>Roll No.</th>
                    <th>Class</th>
                    <th>Action Type</th>
                    <th>Reason</th>
                    <th>Start Date</th>
                    <th>End Date</th>
                    <th>Appeals</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {actions.filter(a => a.status === 'active').map(action => (
                    <tr key={action.id}>
                      <td>{action.student_name}</td>
                      <td>{action.admission_number || 'N/A'}</td>
                      <td>{action.roll_number}</td>
                      <td>{action.class_name}</td>
                      <td>
                        <span className={`badge ${action.action_type === 'suspension' ? 'badge-warning' : 'badge-danger'}`}>
                          {action.action_type.toUpperCase()}
                        </span>
                      </td>
                      <td style={{ maxWidth: '200px' }}>{action.reason}</td>
                      <td>{new Date(action.start_date).toLocaleDateString()}</td>
                      <td>{action.end_date ? new Date(action.end_date).toLocaleDateString() : 'N/A'}</td>
                      <td>{action.appeal_count}</td>
                      <td>
                        <button
                          className="btn btn-sm btn-success"
                          onClick={() => handleRevokeAction(action.id)}
                        >
                          Revoke
                        </button>
                        <button
                          onClick={() => handleDownloadDocument(action.supporting_document, action.id)}
                          disabled={downloading === action.id}
                          className="btn btn-sm btn-secondary"
                          style={{ marginLeft: '5px' }}
                        >
                          {downloading === action.id ? '⏳ Downloading...' : '📥 Document'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Appeals Tab */}
        {activeTab === 'appeals' && (
          <div className="card" style={{ maxWidth: '1100px', margin: '0 auto', padding: '15px' }}>
            <h3 style={{ fontSize: '16px', marginBottom: '12px' }}>Pending Appeals</h3>
            {appeals.length === 0 ? (
              <p className="no-data">No pending appeals.</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Roll No.</th>
                    <th>Action Type</th>
                    <th>Original Reason</th>
                    <th>Appeal Message</th>
                    <th>Appeal Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {appeals.map(appeal => (
                    <tr key={appeal.id}>
                      <td>{appeal.student_name}</td>
                      <td>{appeal.roll_number}</td>
                      <td>
                        <span className={`badge ${appeal.action_type === 'suspension' ? 'badge-warning' : 'badge-danger'}`}>
                          {appeal.action_type.toUpperCase()}
                        </span>
                      </td>
                      <td style={{ maxWidth: '150px' }}>{appeal.discipline_reason}</td>
                      <td style={{ maxWidth: '200px' }}>{appeal.appeal_message}</td>
                      <td>{new Date(appeal.appeal_date).toLocaleDateString()}</td>
                      <td>
                        <button
                          className="btn btn-sm btn-primary"
                          onClick={() => openAppealModal(appeal)}
                        >
                          Review
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Issue Action Modal */}
        {showIssueModal && (
          <div className="modal-overlay">
            <div className="modal" style={{ maxWidth: '600px', maxHeight: '85vh', overflowY: 'auto' }}>
              <div className="modal-header" style={{ padding: '12px 15px' }}>
                <h2 style={{ fontSize: '16px', margin: 0 }}>Issue Suspension/Expulsion</h2>
                <button className="close-btn" onClick={() => setShowIssueModal(false)}>×</button>
              </div>

              <form onSubmit={handleIssueAction} style={{ padding: '15px' }}>
                {/* Filter Section */}
                <div style={{ 
                  background: '#f8f9fa', 
                  padding: '12px', 
                  borderRadius: '4px', 
                  marginBottom: '15px',
                  border: '1px solid #dee2e6'
                }}>
                  <h4 style={{ margin: '0 0 8px 0', fontSize: '13px', color: '#495057' }}>
                    🔍 Filter Students
                  </h4>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <div className="form-group" style={{ margin: 0 }}>
                      <label style={{ fontSize: '12px', marginBottom: '4px' }}>Grade Level</label>
                      <select
                        value={studentFilter.gradeLevel}
                        onChange={(e) => setStudentFilter({...studentFilter, gradeLevel: e.target.value})}
                        style={{ fontSize: '12px', padding: '5px 8px' }}
                      >
                        <option value="">All Grade Levels</option>
                        <option value="PP">PP - Pre-Primary</option>
                        <option value="LP">LP - Lower Primary</option>
                        <option value="UP">UP - Upper Primary</option>
                        <option value="JS">JS - Junior Secondary</option>
                      </select>
                    </div>
                    <div className="form-group" style={{ margin: 0 }}>
                      <label style={{ fontSize: '12px', marginBottom: '4px' }}>Search (Name/Adm. No.)</label>
                      <input
                        type="text"
                        placeholder="Type to search..."
                        value={studentFilter.searchTerm}
                        onChange={(e) => setStudentFilter({...studentFilter, searchTerm: e.target.value})}
                        style={{ fontSize: '12px', padding: '5px 8px' }}
                      />
                    </div>
                  </div>
                  <p style={{ 
                    margin: '8px 0 0 0', 
                    fontSize: '11px', 
                    color: '#6c757d',
                    fontStyle: 'italic'
                  }}>
                    {getFilteredStudents().length} student(s) found
                  </p>
                </div>

                <div className="form-group" style={{ marginBottom: '12px' }}>
                  <label style={{ fontSize: '13px', marginBottom: '5px' }}>Student *</label>
                  <select
                    value={formData.student_id}
                    onChange={(e) => setFormData({...formData, student_id: e.target.value})}
                    required
                    style={{ fontSize: '12px', padding: '6px 10px' }}
                  >
                    <option value="">Select Student</option>
                    {getFilteredStudents().map(student => (
                      <option key={student.id} value={student.id}>
                        {student.first_name} {student.last_name} - {student.admission_number || student.roll_number} ({student.class_name})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group" style={{ marginBottom: '12px' }}>
                  <label style={{ fontSize: '13px', marginBottom: '5px' }}>Action Type *</label>
                  <select
                    value={formData.action_type}
                    onChange={(e) => setFormData({...formData, action_type: e.target.value})}
                    required
                    style={{ fontSize: '12px', padding: '6px 10px' }}
                  >
                    <option value="suspension">Suspension</option>
                    <option value="expulsion">Expulsion</option>
                  </select>
                </div>

                <div className="form-group" style={{ marginBottom: '12px' }}>
                  <label style={{ fontSize: '13px', marginBottom: '5px' }}>Reason *</label>
                  <textarea
                    value={formData.reason}
                    onChange={(e) => setFormData({...formData, reason: e.target.value})}
                    required
                    rows="3"
                    placeholder="Provide detailed reason for this action..."
                    style={{ fontSize: '12px', padding: '6px 10px' }}
                  />
                </div>

                <div className="form-group" style={{ marginBottom: '12px' }}>
                  <label style={{ fontSize: '13px', marginBottom: '5px' }}>Start Date *</label>
                  <input
                    type="date"
                    value={formData.start_date}
                    onChange={(e) => setFormData({...formData, start_date: e.target.value})}
                    required
                    style={{ fontSize: '12px', padding: '6px 10px' }}
                  />
                </div>

                <div className="form-group" style={{ marginBottom: '12px' }}>
                  <label style={{ fontSize: '13px', marginBottom: '5px' }}>End Date {formData.action_type === 'suspension' ? '*' : '(Optional)'}</label>
                  <input
                    type="date"
                    value={formData.end_date}
                    onChange={(e) => setFormData({...formData, end_date: e.target.value})}
                    required={formData.action_type === 'suspension'}
                    style={{ fontSize: '12px', padding: '6px 10px' }}
                  />
                </div>

                <div className="form-group" style={{ marginBottom: '12px' }}>
                  <label style={{ fontSize: '13px', marginBottom: '5px' }}>Supporting Document *</label>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                    onChange={(e) => setFormData({...formData, document: e.target.files[0]})}
                    required
                    style={{ fontSize: '12px' }}
                  />
                  <small style={{ fontSize: '11px' }}>Accepted: PDF, DOC, DOCX, JPG, PNG (Max 10MB) - Required</small>
                </div>

                <div className="form-actions" style={{ marginTop: '15px', gap: '8px' }}>
                  <button type="submit" className="btn btn-primary" style={{ fontSize: '13px', padding: '8px 16px' }}>
                    Issue {formData.action_type === 'suspension' ? 'Suspension' : 'Expulsion'}
                  </button>
                  <button 
                    type="button" 
                    className="btn btn-secondary"
                    onClick={() => setShowIssueModal(false)}
                    style={{ fontSize: '13px', padding: '8px 16px' }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Review Appeal Modal */}
        {showAppealModal && selectedAppeal && (
          <div className="modal-overlay">
            <div className="modal" style={{ maxWidth: '550px', maxHeight: '80vh', overflowY: 'auto' }}>
              <div className="modal-header" style={{ padding: '12px 15px' }}>
                <h2 style={{ fontSize: '16px', margin: 0 }}>Review Appeal</h2>
                <button className="close-btn" onClick={() => setShowAppealModal(false)}>×</button>
              </div>

              <div style={{ padding: '15px' }}>
                <div style={{ marginBottom: '15px', padding: '12px', background: '#f8f9fa', borderRadius: '6px' }}>
                  <h4 style={{ fontSize: '14px', marginBottom: '8px' }}>Appeal Details</h4>
                  <p style={{ fontSize: '12px', margin: '4px 0' }}><strong>Student:</strong> {selectedAppeal.student_name}</p>
                  <p style={{ fontSize: '12px', margin: '4px 0' }}><strong>Action Type:</strong> {selectedAppeal.action_type.toUpperCase()}</p>
                  <p style={{ fontSize: '12px', margin: '4px 0' }}><strong>Original Reason:</strong> {selectedAppeal.discipline_reason}</p>
                  <p style={{ fontSize: '12px', margin: '4px 0' }}><strong>Appeal Message:</strong> {selectedAppeal.appeal_message}</p>
                </div>

                <form onSubmit={handleReviewAppeal}>
                  <div className="form-group" style={{ marginBottom: '12px' }}>
                    <label style={{ fontSize: '13px', marginBottom: '5px' }}>Decision *</label>
                    <select
                      value={appealReview.decision}
                      onChange={(e) => setAppealReview({...appealReview, decision: e.target.value})}
                      required
                      style={{ fontSize: '12px', padding: '6px 10px' }}
                    >
                      <option value="approved">Approve (Revoke Discipline Action)</option>
                      <option value="rejected">Reject (Keep Discipline Action)</option>
                    </select>
                  </div>

                  <div className="form-group" style={{ marginBottom: '12px' }}>
                    <label style={{ fontSize: '13px', marginBottom: '5px' }}>Review Notes</label>
                    <textarea
                      value={appealReview.review_notes}
                      onChange={(e) => setAppealReview({...appealReview, review_notes: e.target.value})}
                      rows="3"
                      placeholder="Add notes about your decision..."
                      style={{ fontSize: '12px', padding: '6px 10px' }}
                    />
                  </div>

                  <div className="form-actions" style={{ marginTop: '15px', gap: '8px' }}>
                    <button type="submit" className="btn btn-primary" style={{ fontSize: '13px', padding: '8px 16px' }}>
                      Submit Decision
                    </button>
                    <button 
                      type="button" 
                      className="btn btn-secondary"
                      onClick={() => setShowAppealModal(false)}
                      style={{ fontSize: '13px', padding: '8px 16px' }}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Confirmation Modal */}
        {showConfirmModal && (
          <div className="modal-overlay">
            <div className="modal" style={{ maxWidth: '550px' }}>
              <div className="modal-header" style={{ padding: '12px 15px', background: '#fff3cd', borderBottom: '2px solid #ffc107' }}>
                <h2 style={{ fontSize: '16px', margin: 0, color: '#856404' }}>⚠️ Confirm Discipline Action</h2>
                <button className="close-btn" onClick={() => setShowConfirmModal(false)}>×</button>
              </div>

              <div style={{ padding: '20px' }}>
                <p style={{ fontSize: '14px', marginBottom: '15px', color: '#721c24', fontWeight: 'bold' }}>
                  Please review the details before issuing this {formData.action_type}:
                </p>

                <div style={{ 
                  background: '#f8f9fa', 
                  padding: '15px', 
                  borderRadius: '6px',
                  border: '1px solid #dee2e6',
                  marginBottom: '20px'
                }}>
                  <div style={{ marginBottom: '10px' }}>
                    <strong style={{ fontSize: '13px', color: '#495057' }}>Student:</strong>
                    <p style={{ fontSize: '13px', margin: '4px 0 0 0', color: '#212529' }}>
                      {getSelectedStudentInfo()}
                    </p>
                  </div>

                  <div style={{ marginBottom: '10px' }}>
                    <strong style={{ fontSize: '13px', color: '#495057' }}>Action Type:</strong>
                    <p style={{ fontSize: '13px', margin: '4px 0 0 0' }}>
                      <span className={`badge ${formData.action_type === 'suspension' ? 'badge-warning' : 'badge-danger'}`}>
                        {formData.action_type.toUpperCase()}
                      </span>
                    </p>
                  </div>

                  <div style={{ marginBottom: '10px' }}>
                    <strong style={{ fontSize: '13px', color: '#495057' }}>Reason:</strong>
                    <p style={{ fontSize: '13px', margin: '4px 0 0 0', color: '#212529', whiteSpace: 'pre-wrap' }}>
                      {formData.reason}
                    </p>
                  </div>

                  <div style={{ marginBottom: '10px' }}>
                    <strong style={{ fontSize: '13px', color: '#495057' }}>Start Date:</strong>
                    <p style={{ fontSize: '13px', margin: '4px 0 0 0', color: '#212529' }}>
                      {new Date(formData.start_date).toLocaleDateString('en-KE', { 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })}
                    </p>
                  </div>

                  {formData.end_date && (
                    <div style={{ marginBottom: '10px' }}>
                      <strong style={{ fontSize: '13px', color: '#495057' }}>End Date:</strong>
                      <p style={{ fontSize: '13px', margin: '4px 0 0 0', color: '#212529' }}>
                        {new Date(formData.end_date).toLocaleDateString('en-KE', { 
                          year: 'numeric', 
                          month: 'long', 
                          day: 'numeric' 
                        })}
                      </p>
                    </div>
                  )}

                  {formData.document && (
                    <div style={{ marginBottom: '10px' }}>
                      <strong style={{ fontSize: '13px', color: '#495057' }}>Supporting Document:</strong>
                      <p style={{ fontSize: '13px', margin: '4px 0 0 0', color: '#212529' }}>
                        📎 {formData.document.name}
                      </p>
                    </div>
                  )}
                </div>

                <div style={{ 
                  background: '#fff3cd', 
                  padding: '12px', 
                  borderRadius: '4px',
                  marginBottom: '20px',
                  border: '1px solid #ffc107'
                }}>
                  <p style={{ fontSize: '12px', margin: 0, color: '#856404' }}>
                    ⚠️ <strong>Warning:</strong> This action will be recorded in the student's discipline history and will be visible to the student in their portal.
                  </p>
                </div>

                <div className="form-actions" style={{ gap: '10px', justifyContent: 'center' }}>
                  <button 
                    type="button"
                    className="btn btn-primary"
                    onClick={confirmIssueAction}
                    style={{ fontSize: '14px', padding: '10px 24px', fontWeight: 'bold' }}
                  >
                    ✓ Confirm & Issue {formData.action_type === 'suspension' ? 'Suspension' : 'Expulsion'}
                  </button>
                  <button 
                    type="button" 
                    className="btn btn-secondary"
                    onClick={() => setShowConfirmModal(false)}
                    style={{ fontSize: '14px', padding: '10px 24px' }}
                  >
                    ← Back to Edit
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default DisciplineManagement;
