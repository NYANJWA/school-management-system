import React, { useState, useEffect } from 'react';
import axios from 'axios';

function StudentRequests({ studentInfo }) {
  const [activeTab, setActiveTab] = useState('leave');
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [withdrawalRequests, setWithdrawalRequests] = useState([]);
  const [showLeaveForm, setShowLeaveForm] = useState(false);
  const [showWithdrawalForm, setShowWithdrawalForm] = useState(false);
  const [leaveForm, setLeaveForm] = useState({
    leave_type: 'sick',
    start_date: '',
    end_date: '',
    reason: '',
    supporting_document: ''
  });
  const [withdrawalForm, setWithdrawalForm] = useState({
    reason: '',
    withdrawal_date: '',
    supporting_document: ''
  });

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      const [leaveRes, withdrawalRes] = await Promise.all([
        axios.get('/api/student-portal/requests/leave', { headers }),
        axios.get('/api/student-portal/requests/withdrawal', { headers })
      ]);

      setLeaveRequests(leaveRes.data);
      setWithdrawalRequests(withdrawalRes.data);
    } catch (error) {
      console.error('Error fetching requests:', error);
    }
  };

  const handleLeaveSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post('/api/student-portal/requests/leave', leaveForm, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('Leave request submitted successfully!');
      setShowLeaveForm(false);
      fetchRequests();
      setLeaveForm({
        leave_type: 'sick',
        start_date: '',
        end_date: '',
        reason: '',
        supporting_document: ''
      });
    } catch (error) {
      alert('Error submitting leave request');
    }
  };

  const handleWithdrawalSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post('/api/student-portal/requests/withdrawal', withdrawalForm, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('Withdrawal request submitted successfully!');
      setShowWithdrawalForm(false);
      fetchRequests();
      setWithdrawalForm({
        reason: '',
        withdrawal_date: '',
        supporting_document: ''
      });
    } catch (error) {
      alert('Error submitting withdrawal request');
    }
  };

  const handleFileUpload = async (e, type) => {
    const file = e.target.files[0];
    if (file && file.type === 'application/pdf') {
      // In production, upload to server and get URL
      const reader = new FileReader();
      reader.onloadend = () => {
        if (type === 'leave') {
          setLeaveForm({ ...leaveForm, supporting_document: reader.result });
        } else {
          setWithdrawalForm({ ...withdrawalForm, supporting_document: reader.result });
        }
      };
      reader.readAsDataURL(file);
    } else {
      alert('Please upload a PDF file only');
    }
  };

  return (
    <div className="requests-container">
      <div className="requests-tabs">
        <button
          className={`tab ${activeTab === 'leave' ? 'active' : ''}`}
          onClick={() => setActiveTab('leave')}
        >
          Leave Requests
        </button>
        <button
          className={`tab ${activeTab === 'withdrawal' ? 'active' : ''}`}
          onClick={() => setActiveTab('withdrawal')}
        >
          Withdrawal Requests
        </button>
      </div>

      <div className="tab-content">
        {activeTab === 'leave' && (
          <div className="leave-section">
            <div className="section-header">
              <h3>Leave Requests</h3>
              <button className="btn btn-primary" onClick={() => setShowLeaveForm(true)}>
                + New Leave Request
              </button>
            </div>

            {showLeaveForm && (
              <div className="request-form">
                <h4>Submit Leave Request</h4>
                <form onSubmit={handleLeaveSubmit}>
                  <div className="form-group">
                    <label>Leave Type *</label>
                    <select
                      value={leaveForm.leave_type}
                      onChange={(e) => setLeaveForm({ ...leaveForm, leave_type: e.target.value })}
                      required
                    >
                      <option value="sick">Sick Leave</option>
                      <option value="maternity">Maternity Leave</option>
                      <option value="personal">Personal Leave</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Start Date *</label>
                      <input
                        type="date"
                        value={leaveForm.start_date}
                        onChange={(e) => setLeaveForm({ ...leaveForm, start_date: e.target.value })}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>End Date *</label>
                      <input
                        type="date"
                        value={leaveForm.end_date}
                        onChange={(e) => setLeaveForm({ ...leaveForm, end_date: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Reason *</label>
                    <textarea
                      value={leaveForm.reason}
                      onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })}
                      required
                      rows="4"
                    />
                  </div>

                  <div className="form-group">
                    <label>Supporting Document (PDF only)</label>
                    <input
                      type="file"
                      accept=".pdf"
                      onChange={(e) => handleFileUpload(e, 'leave')}
                    />
                    <small>Upload medical certificate or other supporting documents</small>
                  </div>

                  <div className="form-actions">
                    <button type="submit" className="btn btn-primary">Submit Request</button>
                    <button type="button" className="btn btn-secondary" onClick={() => setShowLeaveForm(false)}>
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            <div className="requests-list">
              <h4>My Leave Requests</h4>
              {leaveRequests.length > 0 ? (
                <table>
                  <thead>
                    <tr>
                      <th>Leave Type</th>
                      <th>Start Date</th>
                      <th>End Date</th>
                      <th>Reason</th>
                      <th>Status</th>
                      <th>Submitted</th>
                      <th>Admin Response</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leaveRequests.map((request, index) => (
                      <tr key={index}>
                        <td style={{ textTransform: 'capitalize' }}>{request.leave_type}</td>
                        <td>{new Date(request.start_date).toLocaleDateString()}</td>
                        <td>{new Date(request.end_date).toLocaleDateString()}</td>
                        <td style={{ maxWidth: '200px' }}>{request.reason}</td>
                        <td>
                          <span className={`badge badge-${request.status}`}>
                            {request.status}
                          </span>
                        </td>
                        <td>{new Date(request.created_at).toLocaleDateString()}</td>
                        <td>
                          {request.status !== 'pending' && request.admin_notes ? (
                            <div style={{ fontSize: '12px' }}>
                              <strong>Notes:</strong> {request.admin_notes}
                              {request.reviewed_at && (
                                <div style={{ fontSize: '11px', color: '#6b7280', marginTop: '4px' }}>
                                  Reviewed: {new Date(request.reviewed_at).toLocaleDateString()}
                                </div>
                              )}
                            </div>
                          ) : request.status !== 'pending' ? (
                            <span style={{ fontSize: '12px', color: '#6b7280' }}>No notes</span>
                          ) : (
                            <span style={{ fontSize: '12px', color: '#f59e0b' }}>Awaiting review</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p>No leave requests submitted yet.</p>
              )}
            </div>
          </div>
        )}

        {activeTab === 'withdrawal' && (
          <div className="withdrawal-section">
            <div className="section-header">
              <h3>Withdrawal Requests</h3>
              <button className="btn btn-primary" onClick={() => setShowWithdrawalForm(true)}>
                + New Withdrawal Request
              </button>
            </div>

            {showWithdrawalForm && (
              <div className="request-form">
                <h4>Submit Withdrawal Request</h4>
                <form onSubmit={handleWithdrawalSubmit}>
                  <div className="form-group">
                    <label>Withdrawal Date</label>
                    <input
                      type="date"
                      value={withdrawalForm.withdrawal_date}
                      onChange={(e) => setWithdrawalForm({ ...withdrawalForm, withdrawal_date: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label>Reason for Withdrawal *</label>
                    <textarea
                      value={withdrawalForm.reason}
                      onChange={(e) => setWithdrawalForm({ ...withdrawalForm, reason: e.target.value })}
                      required
                      rows="4"
                    />
                  </div>

                  <div className="form-group">
                    <label>Supporting Document (PDF only)</label>
                    <input
                      type="file"
                      accept=".pdf"
                      onChange={(e) => handleFileUpload(e, 'withdrawal')}
                    />
                    <small>Upload any supporting documents</small>
                  </div>

                  <div className="form-actions">
                    <button type="submit" className="btn btn-primary">Submit Request</button>
                    <button type="button" className="btn btn-secondary" onClick={() => setShowWithdrawalForm(false)}>
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            <div className="requests-list">
              <h4>My Withdrawal Requests</h4>
              {withdrawalRequests.length > 0 ? (
                <table>
                  <thead>
                    <tr>
                      <th>Reason</th>
                      <th>Withdrawal Date</th>
                      <th>Status</th>
                      <th>Submitted</th>
                      <th>Admin Response</th>
                    </tr>
                  </thead>
                  <tbody>
                    {withdrawalRequests.map((request, index) => (
                      <tr key={index}>
                        <td style={{ maxWidth: '250px' }}>{request.reason}</td>
                        <td>{request.withdrawal_date ? new Date(request.withdrawal_date).toLocaleDateString() : 'N/A'}</td>
                        <td>
                          <span className={`badge badge-${request.status}`}>
                            {request.status}
                          </span>
                        </td>
                        <td>{new Date(request.created_at).toLocaleDateString()}</td>
                        <td>
                          {request.status !== 'pending' && request.admin_notes ? (
                            <div style={{ fontSize: '12px' }}>
                              <strong>Notes:</strong> {request.admin_notes}
                              {request.reviewed_at && (
                                <div style={{ fontSize: '11px', color: '#6b7280', marginTop: '4px' }}>
                                  Reviewed: {new Date(request.reviewed_at).toLocaleDateString()}
                                </div>
                              )}
                            </div>
                          ) : request.status !== 'pending' ? (
                            <span style={{ fontSize: '12px', color: '#6b7280' }}>No notes</span>
                          ) : (
                            <span style={{ fontSize: '12px', color: '#f59e0b' }}>Awaiting review</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p>No withdrawal requests submitted yet.</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default StudentRequests;
