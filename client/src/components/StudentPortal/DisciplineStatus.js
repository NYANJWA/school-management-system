import React, { useState, useEffect } from 'react';
import axios from 'axios';
import config from '../../config';

function DisciplineStatus({ onStatusChange }) {
  const [disciplineStatus, setDisciplineStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAppealForm, setShowAppealForm] = useState(false);
  const [appealMessage, setAppealMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    fetchDisciplineStatus();
  }, []);

  const fetchDisciplineStatus = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/discipline/my-status', {
        headers: { Authorization: `Bearer ${token}` }
      });

      // Only set discipline status if there are active actions
      // Revoked actions are deleted from the database
      if (response.data.hasDiscipline && response.data.actions && response.data.actions.length > 0) {
        // Get the most recent active action
        const activeAction = response.data.actions.find(action => action.status === 'active');
        setDisciplineStatus(activeAction || null);
      } else {
        setDisciplineStatus(null);
      }
      
      // Notify parent component of status change
      if (onStatusChange) {
        onStatusChange();
      }
    } catch (error) {
      console.error('Error fetching discipline status:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitAppeal = async (e) => {
    e.preventDefault();
    if (!appealMessage.trim()) {
      alert('Please enter your appeal message');
      return;
    }

    setSubmitting(true);

    try {
      const token = localStorage.getItem('token');
      await axios.post('/api/discipline/appeal', {
        discipline_action_id: disciplineStatus.id,
        appeal_message: appealMessage
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      alert('Appeal submitted successfully! Admin will review your appeal.');
      setShowAppealForm(false);
      setAppealMessage('');
      fetchDisciplineStatus();
    } catch (error) {
      console.error('Error submitting appeal:', error);
      alert(error.response?.data?.error || 'Error submitting appeal');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownloadDocument = async () => {
    if (!disciplineStatus.supporting_document) return;
    
    setDownloading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `/api/discipline/document/${disciplineStatus.supporting_document}`,
        {
          headers: { Authorization: `Bearer ${token}` },
          responseType: 'blob'
        }
      );

      // Create a blob URL and trigger download
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', disciplineStatus.supporting_document);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading document:', error);
      alert('Error downloading document. Please try again or contact administration.');
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!disciplineStatus) {
    return (
      <div style={{
        padding: '25px',
        background: '#d4edda',
        border: '2px solid #c3e6cb',
        borderRadius: '8px',
        color: '#155724'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '15px' }}>
          <span style={{ fontSize: '48px', marginRight: '15px' }}>✅</span>
          <div>
            <h2 style={{ margin: 0 }}>No Active Discipline Actions</h2>
            <p style={{ margin: '5px 0 0 0', fontSize: '14px' }}>
              Your account is in good standing
            </p>
          </div>
        </div>
        <div style={{
          background: 'white',
          padding: '15px',
          borderRadius: '6px'
        }}>
          <p style={{ margin: 0 }}>
            You have no active discipline actions. You have full access to all portal features and activities. Keep up the good behavior!
          </p>
        </div>
      </div>
    );
  }

  const isExpulsion = disciplineStatus.action_type === 'expulsion';
  const isSuspension = disciplineStatus.action_type === 'suspension';

  return (
    <div>
      {/* Discipline Notice */}
      <div style={{
        padding: '25px',
        background: isExpulsion ? '#f8d7da' : '#fff3cd',
        border: `2px solid ${isExpulsion ? '#f5c6cb' : '#ffeaa7'}`,
        borderRadius: '8px',
        marginBottom: '20px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '15px' }}>
          <span style={{ fontSize: '48px', marginRight: '15px' }}>
            {isExpulsion ? '🚫' : '⚠️'}
          </span>
          <div>
            <h2 style={{ margin: 0, color: isExpulsion ? '#721c24' : '#856404' }}>
              {isExpulsion ? 'EXPELLED' : 'SUSPENDED'}
            </h2>
            <p style={{ margin: '5px 0 0 0', fontSize: '14px' }}>
              Issued on: {new Date(disciplineStatus.issued_date).toLocaleDateString()}
            </p>
          </div>
        </div>

        <div style={{
          background: 'white',
          padding: '15px',
          borderRadius: '6px',
          marginBottom: '15px'
        }}>
          <h4 style={{ marginTop: 0 }}>Reason:</h4>
          <p style={{ whiteSpace: 'pre-wrap' }}>{disciplineStatus.reason}</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
          <div>
            <strong>Start Date:</strong>
            <p>{new Date(disciplineStatus.start_date).toLocaleDateString()}</p>
          </div>
          {isSuspension && disciplineStatus.end_date && (
            <div>
              <strong>End Date:</strong>
              <p>{new Date(disciplineStatus.end_date).toLocaleDateString()}</p>
            </div>
          )}
        </div>

        {/* Supporting Document */}
        {disciplineStatus.supporting_document ? (
          <div style={{
            marginTop: '15px',
            padding: '15px',
            background: 'white',
            borderRadius: '6px',
            border: '2px solid #667eea'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <strong style={{ fontSize: '14px', color: '#495057' }}>📎 Supporting Document:</strong>
                <p style={{ margin: '5px 0 0 0', fontSize: '12px', color: '#6c757d' }}>
                  Review the official document related to this action
                </p>
              </div>
              <button
                onClick={handleDownloadDocument}
                disabled={downloading}
                style={{
                  padding: '10px 20px',
                  background: downloading ? '#9ca3af' : '#667eea',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  fontWeight: '600',
                  fontSize: '14px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  cursor: downloading ? 'not-allowed' : 'pointer'
                }}
              >
                {downloading ? '⏳ Downloading...' : '📥 Download Document'}
              </button>
            </div>
          </div>
        ) : (
          <div style={{
            marginTop: '15px',
            padding: '15px',
            background: '#fff3cd',
            borderRadius: '6px',
            border: '1px solid #ffc107'
          }}>
            <p style={{ margin: 0, fontSize: '13px', color: '#856404' }}>
              ⚠️ No supporting document was uploaded for this action.
            </p>
          </div>
        )}
      </div>

      {/* Appeal Section */}
      <div style={{
        padding: '20px',
        background: '#f8f9fa',
        borderRadius: '8px',
        border: '1px solid #dee2e6'
      }}>
        <h3>📝 Appeal This Decision</h3>
        
        {disciplineStatus.my_appeals_count > 0 ? (
          <div style={{
            padding: '15px',
            background: '#fff3cd',
            border: '1px solid #ffeaa7',
            borderRadius: '6px'
          }}>
            <p style={{ margin: 0 }}>
              ⏳ You have already submitted an appeal. Admin will review it soon.
            </p>
          </div>
        ) : showAppealForm ? (
          <form onSubmit={handleSubmitAppeal}>
            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
                Your Appeal Message *
              </label>
              <textarea
                value={appealMessage}
                onChange={(e) => setAppealMessage(e.target.value)}
                rows="6"
                required
                placeholder="Explain why you believe this decision should be reconsidered..."
                style={{
                  width: '100%',
                  padding: '10px',
                  borderRadius: '6px',
                  border: '1px solid #ced4da',
                  fontSize: '14px'
                }}
              />
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="submit"
                disabled={submitting}
                style={{
                  padding: '10px 20px',
                  background: '#667eea',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: submitting ? 'not-allowed' : 'pointer',
                  fontWeight: '600'
                }}
              >
                {submitting ? 'Submitting...' : 'Submit Appeal'}
              </button>
              <button
                type="button"
                onClick={() => setShowAppealForm(false)}
                style={{
                  padding: '10px 20px',
                  background: '#6c757d',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div>
            <p>If you believe this decision was made in error or you have additional information to provide, you can submit an appeal.</p>
            <button
              onClick={() => setShowAppealForm(true)}
              style={{
                padding: '10px 20px',
                background: '#667eea',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: '600'
              }}
            >
              Submit Appeal
            </button>
          </div>
        )}
      </div>

      {/* Restrictions Notice */}
      <div style={{
        marginTop: '20px',
        padding: '15px',
        background: '#e7f3ff',
        border: '1px solid #b3d9ff',
        borderRadius: '8px'
      }}>
        <h4 style={{ marginTop: 0 }}>ℹ️ Current Restrictions</h4>
        <ul style={{ marginBottom: 0 }}>
          {isSuspension && (
            <>
              <li>You can view your academic information</li>
              <li>Subject registration is temporarily disabled</li>
              <li>You cannot submit assignments or participate in activities</li>
              <li>Access will be fully restored after {new Date(disciplineStatus.end_date).toLocaleDateString()}</li>
            </>
          )}
          {isExpulsion && (
            <>
              <li>You can view your academic records</li>
              <li>All academic activities are disabled</li>
              <li>You cannot register for subjects or submit work</li>
              <li>Contact administration for further information</li>
            </>
          )}
        </ul>
      </div>
    </div>
  );
}

export default DisciplineStatus;
