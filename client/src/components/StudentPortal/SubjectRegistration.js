import React, { useState, useEffect } from 'react';
import axios from 'axios';

function SubjectRegistration({ studentInfo }) {
  const [currentTerm, setCurrentTerm] = useState(null);
  const [allTerms, setAllTerms] = useState([]);
  const [selectedTerm, setSelectedTerm] = useState(null);
  const [registeredSubjects, setRegisteredSubjects] = useState([]);
  const [availableSubjects, setAvailableSubjects] = useState([]);
  const [selectedSubjects, setSelectedSubjects] = useState([]); // For new registration
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);
  const [message, setMessage] = useState('');
  const [showConfirmation, setShowConfirmation] = useState(false);

  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    if (selectedTerm && studentInfo) {
      fetchRegistrations();
    }
  }, [selectedTerm, studentInfo]);

  const fetchInitialData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      // Fetch current term and all terms
      const [currentTermRes, allTermsRes, availableSubjectsRes] = await Promise.all([
        axios.get('/api/subject-registrations/current-term', { headers }),
        axios.get('/api/subject-registrations/terms', { headers }),
        studentInfo?.class_id ? 
          axios.get(`/api/subject-registrations/available/${studentInfo.class_id}`, { headers }) :
          Promise.resolve({ data: [] })
      ]);

      setCurrentTerm(currentTermRes.data);
      setAllTerms(allTermsRes.data);
      setSelectedTerm(currentTermRes.data.id);
      setAvailableSubjects(availableSubjectsRes.data);

    } catch (error) {
      console.error('Error fetching initial data:', error);
      setMessage('Error loading registration data');
    } finally {
      setLoading(false);
    }
  };

  const fetchRegistrations = async () => {
    if (!studentInfo || !selectedTerm) return;

    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      const response = await axios.get(
        `/api/subject-registrations/student/${studentInfo.id}?termId=${selectedTerm}`,
        { headers }
      );

      setRegisteredSubjects(response.data);
    } catch (error) {
      console.error('Error fetching registrations:', error);
      setMessage('Error loading registered subjects');
    }
  };

  const handleSubjectToggle = (subjectId) => {
    setSelectedSubjects(prev => {
      if (prev.includes(subjectId)) {
        return prev.filter(id => id !== subjectId);
      } else {
        return [...prev, subjectId];
      }
    });
  };

  const handleShowConfirmation = () => {
    if (selectedSubjects.length === 0) {
      setMessage('Please select at least one subject to register');
      return;
    }
    setShowConfirmation(true);
    setMessage('');
  };

  const handleConfirmRegistration = async () => {
    if (!studentInfo || !selectedTerm || selectedSubjects.length === 0) return;

    setRegistering(true);
    setMessage('');

    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      // Register each selected subject
      const registrationPromises = selectedSubjects.map(subjectId =>
        axios.post('/api/subject-registrations/register', {
          studentId: studentInfo.id,
          subjectId: subjectId,
          classId: studentInfo.class_id,
          academicTermId: selectedTerm
        }, { headers })
      );

      await Promise.all(registrationPromises);

      setMessage(`Successfully registered for ${selectedSubjects.length} subject(s)!`);
      setSelectedSubjects([]);
      setShowConfirmation(false);
      fetchRegistrations(); // Refresh the list
    } catch (error) {
      console.error('Error registering for subjects:', error);
      setMessage(error.response?.data?.error || 'Error registering for subjects');
    } finally {
      setRegistering(false);
    }
  };

  const handleCancelConfirmation = () => {
    setShowConfirmation(false);
    setMessage('');
  };

  const handleUnregister = async (registrationId, subjectName, isMandatory) => {
    // Allow unregistering from any subject now
    const confirmMessage = isMandatory 
      ? `Are you sure you want to unregister from ${subjectName}? This is a mandatory subject.`
      : `Are you sure you want to unregister from ${subjectName}?`;
    
    if (!window.confirm(confirmMessage)) {
      return;
    }

    setRegistering(true);
    setMessage('');

    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      await axios.delete(`/api/subject-registrations/unregister/${registrationId}`, { headers });

      setMessage('Successfully unregistered from subject!');
      fetchRegistrations(); // Refresh the list
    } catch (error) {
      console.error('Error unregistering from subject:', error);
      setMessage(error.response?.data?.error || 'Error unregistering from subject');
    } finally {
      setRegistering(false);
    }
  };

  const getRegisteredSubjectIds = () => {
    return registeredSubjects.map(reg => reg.subject_id);
  };

  const getUnregisteredSubjects = () => {
    const registeredIds = getRegisteredSubjectIds();
    return availableSubjects.filter(subject => !registeredIds.includes(subject.id));
  };

  const getSelectedSubjectDetails = () => {
    return availableSubjects.filter(subject => selectedSubjects.includes(subject.id));
  };

  if (loading) {
    return <div className="loading">Loading subject registration data...</div>;
  }

  if (!studentInfo) {
    return <div className="error">Student information not available</div>;
  }

  return (
    <div className="subject-registration-container">
      <div className="registration-header">
        <h3>Subject Registration</h3>
        <p>Select and register for subjects available in your class</p>
      </div>

      {message && (
        <div className={`alert ${message.includes('Error') || message.includes('Please') ? 'alert-error' : 'alert-success'}`}>
          {message}
        </div>
      )}

      {/* Term Selection */}
      <div className="term-selection">
        <h4>Select Academic Term</h4>
        <div className="term-selector">
          {allTerms.map(term => (
            <button
              key={term.id}
              className={`term-btn ${selectedTerm === term.id ? 'active' : ''}`}
              onClick={() => setSelectedTerm(term.id)}
            >
              <div className="term-name">{term.name}</div>
              <div className="term-year">{term.academic_year}</div>
              {currentTerm && term.id === currentTerm.id && (
                <span className="current-badge">Current</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {selectedTerm && (
        <>
          {/* Registered Subjects Dashboard */}
          <div className="registered-subjects-section">
            <h4>Your Registered Subjects</h4>
            {registeredSubjects.length === 0 ? (
              <div className="no-subjects">
                <p>📚 You have not registered for any subjects in this term yet.</p>
                <p>Please select subjects from the available list below and click "Register Selected Subjects".</p>
              </div>
            ) : (
              <div className="subjects-grid">
                {registeredSubjects.map(registration => (
                  <div key={registration.id} className="subject-card registered">
                    <div className="subject-header">
                      <h5>{registration.subject_name}</h5>
                      <span className="subject-code">{registration.subject_code}</span>
                      {registration.is_mandatory && (
                        <span className="mandatory-badge">Mandatory</span>
                      )}
                    </div>
                    <div className="subject-body">
                      <div className="subject-info">
                        <p><strong>Teacher:</strong> {registration.teacher_name || 'Not assigned'}</p>
                        <p><strong>Registered:</strong> {new Date(registration.registration_date).toLocaleDateString()}</p>
                        <p><strong>Status:</strong> 
                          <span className={`status-badge ${registration.status}`}>
                            {registration.status}
                          </span>
                        </p>
                      </div>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleUnregister(registration.id, registration.subject_name, registration.is_mandatory)}
                        disabled={registering}
                      >
                        Unregister
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Available Subjects for Registration */}
          {getUnregisteredSubjects().length > 0 && !showConfirmation && (
            <div className="available-subjects-section">
              <h4>Available Subjects - Select to Register</h4>
              <p className="instruction-text">
                ✓ Check the boxes next to the subjects you want to register for, then click "Register Selected Subjects"
              </p>
              <div className="subjects-grid">
                {getUnregisteredSubjects().map(subject => (
                  <div 
                    key={subject.id} 
                    className={`subject-card available ${selectedSubjects.includes(subject.id) ? 'selected' : ''}`}
                    onClick={() => handleSubjectToggle(subject.id)}
                  >
                    <div className="subject-checkbox">
                      <input
                        type="checkbox"
                        checked={selectedSubjects.includes(subject.id)}
                        onChange={() => handleSubjectToggle(subject.id)}
                        onClick={(e) => e.stopPropagation()}
                      />
                    </div>
                    <div className="subject-header">
                      <h5>{subject.name}</h5>
                      <span className="subject-code">{subject.code}</span>
                      {subject.is_mandatory && (
                        <span className="mandatory-badge">Mandatory</span>
                      )}
                    </div>
                    <div className="subject-body">
                      <div className="subject-info">
                        <p><strong>Teacher:</strong> {subject.teacher_name || 'Not assigned'}</p>
                        <p><strong>Grade Level:</strong> {subject.grade_level}</p>
                        {!subject.has_teacher && (
                          <p className="no-teacher-warning">
                            ⚠️ No teacher assigned yet
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              {selectedSubjects.length > 0 && (
                <div className="registration-actions">
                  <button
                    className="btn btn-primary btn-large"
                    onClick={handleShowConfirmation}
                    disabled={registering}
                  >
                    Register Selected Subjects ({selectedSubjects.length})
                  </button>
                  <button
                    className="btn btn-secondary"
                    onClick={() => setSelectedSubjects([])}
                    disabled={registering}
                  >
                    Clear Selection
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Confirmation Modal */}
          {showConfirmation && (
            <div className="modal-overlay">
              <div className="modal" style={{ maxWidth: '600px' }}>
                <div className="modal-header" style={{ padding: '12px 15px', background: '#e7f3ff', borderBottom: '2px solid #667eea' }}>
                  <h2 style={{ fontSize: '16px', margin: 0, color: '#495057' }}>✓ Confirm Subject Registration</h2>
                  <button className="close-btn" onClick={handleCancelConfirmation} disabled={registering}>×</button>
                </div>

                <div style={{ padding: '20px' }}>
                  <p style={{ fontSize: '14px', marginBottom: '15px', color: '#495057', fontWeight: 'bold' }}>
                    Please review the subjects you are about to register for:
                  </p>

                  <div style={{ 
                    background: '#f8f9fa', 
                    padding: '15px', 
                    borderRadius: '6px',
                    border: '1px solid #dee2e6',
                    marginBottom: '20px',
                    maxHeight: '300px',
                    overflowY: 'auto'
                  }}>
                    <div style={{ marginBottom: '10px' }}>
                      <strong style={{ fontSize: '13px', color: '#495057' }}>Academic Term:</strong>
                      <p style={{ fontSize: '13px', margin: '4px 0 0 0', color: '#212529' }}>
                        {allTerms.find(t => t.id === selectedTerm)?.name} - {allTerms.find(t => t.id === selectedTerm)?.academic_year}
                      </p>
                    </div>

                    <div style={{ marginBottom: '10px' }}>
                      <strong style={{ fontSize: '13px', color: '#495057' }}>Number of Subjects:</strong>
                      <p style={{ fontSize: '13px', margin: '4px 0 0 0', color: '#212529' }}>
                        {selectedSubjects.length} subject(s)
                      </p>
                    </div>

                    <div style={{ marginTop: '15px' }}>
                      <strong style={{ fontSize: '13px', color: '#495057', display: 'block', marginBottom: '8px' }}>
                        Selected Subjects:
                      </strong>
                      {getSelectedSubjectDetails().map((subject, index) => (
                        <div 
                          key={subject.id} 
                          style={{ 
                            background: 'white',
                            padding: '10px',
                            marginBottom: '8px',
                            borderRadius: '4px',
                            border: '1px solid #dee2e6',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px'
                          }}
                        >
                          <span style={{ 
                            fontSize: '14px', 
                            fontWeight: 'bold', 
                            color: '#667eea',
                            minWidth: '25px'
                          }}>
                            {index + 1}.
                          </span>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontSize: '13px', fontWeight: 'bold', color: '#212529' }}>
                              {subject.name}
                            </div>
                            <div style={{ fontSize: '12px', color: '#6c757d', marginTop: '2px' }}>
                              Code: {subject.code} | Teacher: {subject.teacher_name || 'Not assigned'}
                            </div>
                          </div>
                          {subject.is_mandatory && (
                            <span style={{
                              padding: '3px 8px',
                              background: '#ffc107',
                              color: '#856404',
                              fontSize: '10px',
                              fontWeight: 'bold',
                              borderRadius: '3px'
                            }}>
                              MANDATORY
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div style={{ 
                    background: '#e7f3ff', 
                    padding: '12px', 
                    borderRadius: '4px',
                    marginBottom: '20px',
                    border: '1px solid #b3d9ff'
                  }}>
                    <p style={{ fontSize: '12px', margin: 0, color: '#004085' }}>
                      ℹ️ <strong>Note:</strong> Once registered, these subjects will appear in your dashboard. You can unregister from subjects if needed before the registration deadline.
                    </p>
                  </div>

                  <div className="form-actions" style={{ gap: '10px', justifyContent: 'center' }}>
                    <button 
                      type="button"
                      className="btn btn-primary"
                      onClick={handleConfirmRegistration}
                      disabled={registering}
                      style={{ fontSize: '14px', padding: '10px 24px', fontWeight: 'bold' }}
                    >
                      {registering ? '⏳ Registering...' : '✓ Confirm & Register'}
                    </button>
                    <button 
                      type="button" 
                      className="btn btn-secondary"
                      onClick={handleCancelConfirmation}
                      disabled={registering}
                      style={{ fontSize: '14px', padding: '10px 24px' }}
                    >
                      ← Back to Selection
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Registration Summary */}
          <div className="registration-summary">
            <h4>Registration Summary</h4>
            <div className="summary-stats">
              <div className="stat-item">
                <span className="stat-number">{registeredSubjects.length}</span>
                <span className="stat-label">Registered Subjects</span>
              </div>
              <div className="stat-item">
                <span className="stat-number">
                  {registeredSubjects.filter(r => r.is_mandatory).length}
                </span>
                <span className="stat-label">Mandatory Subjects</span>
              </div>
              <div className="stat-item">
                <span className="stat-number">
                  {registeredSubjects.filter(r => !r.is_mandatory).length}
                </span>
                <span className="stat-label">Optional Subjects</span>
              </div>
              <div className="stat-item">
                <span className="stat-number">{getUnregisteredSubjects().length}</span>
                <span className="stat-label">Available to Register</span>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default SubjectRegistration;