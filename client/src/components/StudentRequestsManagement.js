import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Dashboard.css';

function StudentRequestsManagement() {
  const [activeTab, setActiveTab] = useState('leave');
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [withdrawalRequests, setWithdrawalRequests] = useState([]);
  const [statistics, setStatistics] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewForm, setReviewForm] = useState({
    status: 'approved',
    admin_notes: ''
  });

  useEffect(() => {
    fetchData();
  }, [activeTab, filterStatus]);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      const statsRes = await axios.get('/api/student-requests/statistics', { headers });
      setStatistics(statsRes.data);

      if (activeTab === 'leave') {
        const params = filterStatus !== 'all' ? { status: filterStatus } : {};
        const res = await axios.get('/api/student-requests/leave', { headers, params });
        setLeaveRequests(res.data);
      } else {
        const params = filterStatus !== 'all' ? { status: filterStatus } : {};
        const res = await axios.get('/api/student-requests/withdrawal', { headers, params });
        setWithdrawalRequests(res.data);
      }
    } catch (error) {
      console.error('Error fetching requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReview = (request) => {
    setSelectedRequest(request);
    setReviewForm({
      status: 'approved',
      admin_notes: ''
    });
    setShowReviewModal(true);
  };

  const submitReview = async () => {
    if (!selectedRequest) return;

    try {
      const token = localStorage.getItem('token');
      const endpoint = activeTab === 'leave' 
        ? `/api/student-requests/leave/${selectedRequest.id}`
        : `/api/student-requests/withdrawal/${selectedRequest.id}`;

      await axios.put(endpoint, reviewForm, {
        headers: { Authorization: `Bearer ${token}` }
      });

      alert(`Request ${reviewForm.status} successfully!`);
      setShowReviewModal(false);
      setSelectedRequest(null);
      fetchData();
    } catch (error) {
      alert('Error processing request');
      console.error(error);
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'pending': return 'badge-pending';
      case 'approved': return 'badge-approved';
      case 'rejected': return 'badge-rejected';
      default: return '';
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="container">
      <div className="page-header">
        <h2>📝 Student Requests Management</h2>
        <p>Review and manage student leave and withdrawal requests</p>
      </div>

      {/* Statistics Cards */}
      {statistics && (
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
          gap: '15px', 
          marginBottom: '20px' 
        }}>
          <div className="card" style={{ padding: '15px', textAlign: 'center', background: '#fff3cd' }}>
            <h3 style={{ margin: '0 0 5px 0', fontSize: '24px', color: '#856404' }}>
              {statistics.pending_leave + statistics.pending_withdrawal}
            </h3>
            <p style={{ margin: 0, fontSize: '12px', color: '#856404' }}>Pending Requests</p>
          </div>
          <div className="card" style={{ padding: '15px', textAlign: 'center', background: '#d1fae5' }}>
            <h3 style={{ margin: '0 0 5px 0', fontSize: '24px', color: '#065f46' }}>
              {statistics.approved_leave + statistics.approved_withdrawal}
            </h3>
            <p style={{ margin: 0, fontSize: '12px', color: '#065f46' }}>Approved</p>
          </div>
          <div className="card" style={{ padding: '15px', textAlign: 'center', background: '#fee2e2' }}>
            <h3 style={{ margin: '0 0 5px 0', fontSize: '24px', color: '#991b1b' }}>
              {statistics.rejected_leave + statistics.rejected_withdrawal}
            </h3>
            <p style={{ margin: 0, fontSize: '12px', color: '#991b1b' }}>Rejected</p>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="tabs">
        <button
          className={`tab ${activeTab === 'leave' ? 'active' : ''}`}
          onClick={() => setActiveTab('leave')}
        >
          Leave Requests {statistics && `(${statistics.pending_leave} pending)`}
        </button>
        <button
          className={`tab ${activeTab === 'withdrawal' ? 'active' : ''}`}
          onClick={() => setActiveTab('withdrawal')}
        >
          Withdrawal Requests {statistics && `(${statistics.pending_withdrawal} pending)`}
        </button>
      </div>

      {/* Filter */}
      <div className="card" style={{ padding: '15px', marginBottom: '20px' }}>
        <label style={{ marginRight: '10px', fontWeight: '600' }}>Filter by Status:</label>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ddd' }}
        >
          <option value="all">All Requests</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {/* Leave Requests Table */}
      {activeTab === 'leave' && (
        <div className="card">
          <h3>Leave Requests</h3>
          {leaveRequests.length > 0 ? (
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Admission No.</th>
                  <th>Class</th>
                  <th>Leave Type</th>
                  <th>Start Date</th>
                  <th>End Date</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th>Submitted</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {leaveRequests.map((request) => (
                  <tr key={request.id}>
                    <td>{request.student_name}</td>
                    <td>{request.admission_number}</td>
                    <td>{request.class_name}</td>
                    <td style={{ textTransform: 'capitalize' }}>{request.leave_type}</td>
                    <td>{new Date(request.start_date).toLocaleDateString()}</td>
                    <td>{new Date(request.end_date).toLocaleDateString()}</td>
                    <td style={{ maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {request.reason}
                    </td>
                    <td>
                      <span className={`status-badge ${getStatusBadgeClass(request.status)}`}>
                        {request.status}
                      </span>
                    </td>
                    <td>{new Date(request.created_at).toLocaleDateString()}</td>
                    <td>
                      {request.status === 'pending' ? (
                        <button
                          className="btn btn-sm btn-primary"
                          onClick={() => handleReview(request)}
                        >
                          Review
                        </button>
                      ) : (
                        <button
                          className="btn btn-sm btn-secondary"
                          onClick={() => {
                            alert(`Reviewed by: ${request.reviewed_by_username || 'N/A'}\nReviewed at: ${request.reviewed_at ? new Date(request.reviewed_at).toLocaleString() : 'N/A'}\nAdmin Notes: ${request.admin_notes || 'None'}`);
                          }}
                        >
                          View Details
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p>No leave requests found.</p>
          )}
        </div>
      )}

      {/* Withdrawal Requests Table */}
      {activeTab === 'withdrawal' && (
        <div className="card">
          <h3>Withdrawal Requests</h3>
          {withdrawalRequests.length > 0 ? (
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Admission No.</th>
                  <th>Class</th>
                  <th>Reason</th>
                  <th>Withdrawal Date</th>
                  <th>Status</th>
                  <th>Submitted</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {withdrawalRequests.map((request) => (
                  <tr key={request.id}>
                    <td>{request.student_name}</td>
                    <td>{request.admission_number}</td>
                    <td>{request.class_name}</td>
                    <td style={{ maxWidth: '250px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {request.reason}
                    </td>
                    <td>{request.withdrawal_date ? new Date(request.withdrawal_date).toLocaleDateString() : 'N/A'}</td>
                    <td>
                      <span className={`status-badge ${getStatusBadgeClass(request.status)}`}>
                        {request.status}
                      </span>
                    </td>
                    <td>{new Date(request.created_at).toLocaleDateString()}</td>
                    <td>
                      {request.status === 'pending' ? (
                        <button
                          className="btn btn-sm btn-primary"
                          onClick={() => handleReview(request)}
                        >
                          Review
                        </button>
                      ) : (
                        <button
                          className="btn btn-sm btn-secondary"
                          onClick={() => {
                            alert(`Reviewed by: ${request.reviewed_by_username || 'N/A'}\nReviewed at: ${request.reviewed_at ? new Date(request.reviewed_at).toLocaleString() : 'N/A'}\nAdmin Notes: ${request.admin_notes || 'None'}`);
                          }}
                        >
                          View Details
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p>No withdrawal requests found.</p>
          )}
        </div>
      )}

      {/* Review Modal */}
      {showReviewModal && selectedRequest && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: 'white',
            borderRadius: '8px',
            padding: '30px',
            maxWidth: '600px',
            width: '90%',
            maxHeight: '90vh',
            overflow: 'auto'
          }}>
            <h3>Review {activeTab === 'leave' ? 'Leave' : 'Withdrawal'} Request</h3>
            
            <div style={{ marginBottom: '20px', padding: '15px', background: '#f9fafb', borderRadius: '6px' }}>
              <p><strong>Student:</strong> {selectedRequest.student_name}</p>
              <p><strong>Admission No:</strong> {selectedRequest.admission_number}</p>
              <p><strong>Class:</strong> {selectedRequest.class_name}</p>
              {activeTab === 'leave' && (
                <>
                  <p><strong>Leave Type:</strong> {selectedRequest.leave_type}</p>
                  <p><strong>Duration:</strong> {new Date(selectedRequest.start_date).toLocaleDateString()} to {new Date(selectedRequest.end_date).toLocaleDateString()}</p>
                </>
              )}
              {activeTab === 'withdrawal' && selectedRequest.withdrawal_date && (
                <p><strong>Withdrawal Date:</strong> {new Date(selectedRequest.withdrawal_date).toLocaleDateString()}</p>
              )}
              <p><strong>Reason:</strong></p>
              <p style={{ whiteSpace: 'pre-wrap', background: 'white', padding: '10px', borderRadius: '4px' }}>
                {selectedRequest.reason}
              </p>
            </div>

            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
                Decision *
              </label>
              <select
                value={reviewForm.status}
                onChange={(e) => setReviewForm({ ...reviewForm, status: e.target.value })}
                style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ddd' }}
              >
                <option value="approved">Approve</option>
                <option value="rejected">Reject</option>
              </select>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
                Admin Notes (Optional)
              </label>
              <textarea
                value={reviewForm.admin_notes}
                onChange={(e) => setReviewForm({ ...reviewForm, admin_notes: e.target.value })}
                rows="4"
                placeholder="Add any notes or comments about this decision..."
                style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ddd' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
              <button
                className="btn btn-secondary"
                onClick={() => {
                  setShowReviewModal(false);
                  setSelectedRequest(null);
                }}
              >
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={submitReview}
              >
                Submit Decision
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default StudentRequestsManagement;
