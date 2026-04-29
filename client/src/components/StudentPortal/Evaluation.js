import React, { useState, useEffect } from 'react';
import axios from 'axios';

function StudentEvaluation({ studentInfo }) {
  const [registeredSubjects, setRegisteredSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [teacherName, setTeacherName] = useState('');
  const [responses, setResponses] = useState({});
  const [evaluationHistory, setEvaluationHistory] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [allEvaluationsComplete, setAllEvaluationsComplete] = useState(false);

  const evaluationQuestions = [
    { id: 1, question: "The teacher explains concepts clearly and effectively" },
    { id: 2, question: "The teacher is well-prepared for each class" },
    { id: 3, question: "The teacher uses appropriate teaching methods and materials" },
    { id: 4, question: "The teacher encourages student participation and questions" },
    { id: 5, question: "The teacher provides helpful feedback on assignments" },
    { id: 6, question: "The teacher is fair and respectful to all students" },
    { id: 7, question: "The teacher maintains good classroom discipline" },
    { id: 8, question: "The teacher is available for consultation outside class hours" },
    { id: 9, question: "The teacher responds to student queries promptly" },
    { id: 10, question: "The teacher demonstrates strong knowledge of the subject" },
    { id: 11, question: "The teacher makes the subject interesting and engaging" },
    { id: 12, question: "The teacher provides clear instructions for assignments" },
    { id: 13, question: "The teacher grades assignments fairly and consistently" },
    { id: 14, question: "The teacher returns graded work in a timely manner" },
    { id: 15, question: "The teacher uses class time effectively" },
    { id: 16, question: "The teacher creates a positive learning environment" },
    { id: 17, question: "The teacher relates subject content to real-world applications" },
    { id: 18, question: "The teacher encourages critical thinking and problem-solving" },
    { id: 19, question: "The teacher is punctual and maintains regular attendance" },
    { id: 20, question: "Overall, I would recommend this teacher to other students" }
  ];

  const responseOptions = ['Better', 'Good', 'Fair', 'Poor'];

  useEffect(() => {
    if (studentInfo) {
      fetchRegisteredSubjects();
      fetchEvaluationHistory();
    }
  }, [studentInfo]);

  // Remove the auto-refresh interval to prevent excessive API calls
  // useEffect(() => {
  //   if (studentInfo && registeredSubjects.length > 0) {
  //     const interval = setInterval(() => {
  //       fetchRegisteredSubjects();
  //     }, 30000); // Refresh every 30 seconds
  //
  //     return () => clearInterval(interval);
  //   }
  // }, [studentInfo, registeredSubjects.length]);

  const fetchRegisteredSubjects = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      // First get current term
      const currentTermRes = await axios.get('/api/subject-registrations/current-term', { headers });
      const currentTerm = currentTermRes.data;

      if (!currentTerm || !studentInfo) {
        setRegisteredSubjects([]);
        setLoading(false);
        return;
      }

      // Fetch registered subjects for current term
      const response = await axios.get(
        `/api/subject-registrations/student/${studentInfo.id}?termId=${currentTerm.id}`,
        { headers }
      );
      
      console.log('Registered subjects response:', response.data);
      console.log('Student ID:', studentInfo.id);
      console.log('Current term ID:', currentTerm.id);
      
      // Fetch teacher assignments for each registered subject
      const subjectsWithTeachers = await Promise.all(
        response.data.map(async (subject) => {
          try {
            const teacherRes = await axios.get(
              `/api/student-portal/evaluation/subject-teacher/${subject.subject_id}`,
              { headers }
            );
            
            const hasTeacher = teacherRes.data.teacher_id !== null;
            const teacherName = hasTeacher ? teacherRes.data.teacher_name : 'No teacher assigned';
            
            return {
              ...subject,
              has_teacher: hasTeacher,
              teacher_name: teacherName
            };
          } catch (error) {
            console.error(`Error fetching teacher for subject ${subject.subject_code}:`, error);
            return {
              ...subject,
              has_teacher: false,
              teacher_name: 'No teacher assigned'
            };
          }
        })
      );

      setRegisteredSubjects(subjectsWithTeachers);
    } catch (error) {
      console.error('Error fetching registered subjects:', error);
      setRegisteredSubjects([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchEvaluationHistory = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      
      const response = await axios.get('/api/student-portal/evaluation/history', { headers });
      setEvaluationHistory(response.data);
      
      // Check if all registered subjects have been evaluated
      checkEvaluationCompleteness(response.data);
    } catch (error) {
      console.error('Error fetching evaluation history:', error);
    }
  };

  const checkEvaluationCompleteness = (history) => {
    if (registeredSubjects.length === 0) {
      setAllEvaluationsComplete(false);
      return;
    }

    // Get subject IDs that have been evaluated
    const evaluatedSubjectIds = history.map(evaluation => evaluation.subject_id);
    
    // Get subject IDs that are registered and have teachers
    const evaluableSubjectIds = registeredSubjects
      .filter(subject => subject.has_teacher)
      .map(subject => subject.subject_id);

    // Check if all evaluable subjects have been evaluated
    const allEvaluated = evaluableSubjectIds.length > 0 && 
                        evaluableSubjectIds.every(id => evaluatedSubjectIds.includes(id));
    
    setAllEvaluationsComplete(allEvaluated);
  };

  // Re-check evaluation completeness when registered subjects change
  useEffect(() => {
    if (registeredSubjects.length > 0 && evaluationHistory.length >= 0) {
      checkEvaluationCompleteness(evaluationHistory);
    }
  }, [registeredSubjects, evaluationHistory]);

  const handleSubjectSelect = (e) => {
    const subjectId = parseInt(e.target.value);
    const subject = registeredSubjects.find(s => s.subject_id === subjectId);
    
    if (subject) {
      setSelectedSubject(subject);
      setTeacherName(subject.teacher_name || 'No teacher assigned');
      setResponses({});
      
      // Only show form if there's a teacher assigned
      if (subject.has_teacher) {
        setShowForm(true);
      } else {
        setShowForm(false);
      }
    } else {
      setSelectedSubject(null);
      setTeacherName('');
      setShowForm(false);
    }
  };

  const handleResponseChange = (questionId, response) => {
    setResponses({
      ...responses,
      [questionId]: response
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Check if all questions are answered
    if (Object.keys(responses).length < evaluationQuestions.length) {
      alert('Please answer all questions before submitting');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      
      // Get teacher ID for this subject
      const teacherRes = await axios.get(
        `/api/student-portal/evaluation/subject-teacher/${selectedSubject.subject_id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      if (!teacherRes.data.teacher_id) {
        alert('No teacher assigned to this subject. Cannot submit evaluation.');
        return;
      }
      
      await axios.post(
        '/api/student-portal/evaluation/submit',
        {
          subject_id: selectedSubject.subject_id,
          teacher_id: teacherRes.data.teacher_id,
          responses: responses
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      alert('Evaluation submitted successfully! Thank you for your feedback.');
      setShowForm(false);
      setSelectedSubject(null);
      setTeacherName('');
      setResponses({});
      fetchEvaluationHistory(); // Refresh evaluation history
      fetchRegisteredSubjects(); // Refresh to update completion status
    } catch (error) {
      alert('Error submitting evaluation: ' + (error.response?.data?.error || 'Unknown error'));
    }
  };

  if (loading) return <div>Loading evaluation data...</div>;

  return (
    <div className="evaluation-container">
      {/* Dynamic message based on student progress */}
      {registeredSubjects.length === 0 && (
        // Red message: No subjects registered
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          marginBottom: '20px'
        }}>
          <div style={{
            backgroundColor: '#dc3545',
            color: 'white',
            padding: '12px 20px',
            borderRadius: '25px',
            overflow: 'hidden',
            position: 'relative',
            border: '2px solid #b02a37',
            width: '60%',
            maxWidth: '600px',
            minWidth: '300px'
          }}>
            <div style={{
              display: 'inline-block',
              whiteSpace: 'nowrap',
              animation: 'scrollMessage 25s linear infinite',
              fontSize: '16px',
              fontWeight: 'bold'
            }}>
              🚨 NO UNITS FOUND FOR EVALUATION! PLEASE REGISTER SUBJECTS FIRST TO ENHANCE YOUR PERSONAL EVALUATION AND PREVENT EVALUATING SUBJECTS YOU ARE NOT DOING! 🚨 &nbsp;&nbsp;&nbsp; 🚨 NO UNITS FOUND FOR EVALUATION! PLEASE REGISTER SUBJECTS FIRST TO ENHANCE YOUR PERSONAL EVALUATION AND PREVENT EVALUATING SUBJECTS YOU ARE NOT DOING! 🚨
            </div>
          </div>
        </div>
      )}

      {registeredSubjects.length > 0 && !allEvaluationsComplete && (
        // Green message: Subjects registered but evaluations not complete
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          marginBottom: '20px'
        }}>
          <div style={{
            backgroundColor: '#28a745',
            color: 'white',
            padding: '12px 20px',
            borderRadius: '25px',
            overflow: 'hidden',
            position: 'relative',
            border: '2px solid #1e7e34',
            width: '60%',
            maxWidth: '600px',
            minWidth: '300px'
          }}>
            <div style={{
              display: 'inline-block',
              whiteSpace: 'nowrap',
              animation: 'scrollGreenMessage 20s linear infinite',
              fontSize: '16px',
              fontWeight: 'bold'
            }}>
              ✅ KINDLY DO SUBJECT EVALUATION TO HELP IMPROVE TEACHING QUALITY AND ENHANCE YOUR LEARNING EXPERIENCE! ✅ &nbsp;&nbsp;&nbsp; ✅ KINDLY DO SUBJECT EVALUATION TO HELP IMPROVE TEACHING QUALITY AND ENHANCE YOUR LEARNING EXPERIENCE! ✅
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes scrollMessage {
          0% { 
            transform: translateX(0%); 
          }
          100% { 
            transform: translateX(-50%); 
          }
        }
        @keyframes scrollGreenMessage {
          0% { 
            transform: translateX(0%); 
          }
          100% { 
            transform: translateX(-50%); 
          }
        }
        .form-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 10px;
        }
        .refresh-btn {
          background: #007bff;
          color: white;
          border: none;
          padding: 5px 10px;
          border-radius: 4px;
          cursor: pointer;
          font-size: 12px;
        }
        .refresh-btn:hover {
          background: #0056b3;
        }
        .teacher-status {
          font-weight: bold;
        }
        .status-assigned {
          color: #28a745;
        }
        .status-not-assigned {
          color: #dc3545;
        }
        .legend-item {
          margin-right: 15px;
          font-weight: bold;
        }
      `}</style>

      <div className="evaluation-header">
        <h3>Subject Evaluation</h3>
        <p>Evaluate your registered subjects to help improve teaching quality</p>
      </div>

      {registeredSubjects.length > 0 ? (
        <>
          <div className="evaluation-form-section">
            <div className="form-group">
              <div className="form-header">
                <label>Select Your Registered Subject to Evaluate</label>
                <button 
                  type="button" 
                  className="refresh-btn"
                  onClick={fetchRegisteredSubjects}
                  title="Refresh teacher assignments"
                >
                  🔄 Refresh
                </button>
              </div>
              <select onChange={handleSubjectSelect} value={selectedSubject?.subject_id || ''}>
                <option value="">-- Choose from your registered subjects --</option>
                {registeredSubjects.map((subject, index) => (
                  <option key={index} value={subject.subject_id}>
                    {subject.subject_code} - {subject.subject_name} 
                    {subject.has_teacher ? ' ✅ Teacher Assigned' : ' ❌ No Teacher'}
                  </option>
                ))}
              </select>
              
              <div className="subject-legend">
                <small>
                  <span className="legend-item">✅ = Teacher assigned (Can evaluate)</span>
                  <span className="legend-item">❌ = No teacher assigned (Cannot evaluate)</span>
                </small>
              </div>
            </div>

            {selectedSubject && (
              <div className="teacher-info">
                <div className="subject-evaluation-details">
                  <div className="detail-row">
                    <span className="detail-label">Subject Code:</span>
                    <span className="detail-value">{selectedSubject.subject_code}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Subject Name:</span>
                    <span className="detail-value">{selectedSubject.subject_name}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Teacher Status:</span>
                    <span className={`detail-value teacher-status ${selectedSubject.has_teacher ? 'assigned' : 'not-assigned'}`}>
                      {selectedSubject.has_teacher ? (
                        <span className="status-assigned">
                          ✅ Assigned: {teacherName}
                        </span>
                      ) : (
                        <span className="status-not-assigned">
                          ❌ Not Assigned
                        </span>
                      )}
                    </span>
                  </div>
                  {!selectedSubject.has_teacher && (
                    <div className="no-teacher-message">
                      <p>⚠️ This subject is not currently assigned to a teacher in your class.</p>
                      <p>📝 You cannot evaluate this subject until a teacher is assigned.</p>
                      <p>🔄 Teacher assignments are checked automatically every 30 seconds, or click the Refresh button above.</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {showForm && (
            <form onSubmit={handleSubmit} className="evaluation-form">
              <div className="evaluation-instructions">
                <h4>Evaluation Instructions</h4>
                <p>Please rate each statement based on your experience with this teacher:</p>
                <ul>
                  <li><strong>Better:</strong> Exceeds expectations</li>
                  <li><strong>Good:</strong> Meets expectations</li>
                  <li><strong>Fair:</strong> Needs improvement</li>
                  <li><strong>Poor:</strong> Significantly below expectations</li>
                </ul>
              </div>

              <div className="questions-list">
                {evaluationQuestions.map((q) => (
                  <div key={q.id} className="question-item">
                    <div className="question-text">
                      <span className="question-number">{q.id}.</span>
                      <span>{q.question}</span>
                    </div>
                    <div className="response-options">
                      {responseOptions.map((option) => (
                        <label key={option} className="response-option">
                          <input
                            type="radio"
                            name={`question-${q.id}`}
                            value={option}
                            checked={responses[q.id] === option}
                            onChange={() => handleResponseChange(q.id, option)}
                            required
                          />
                          <span className={`option-label ${option.toLowerCase()}`}>{option}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="form-actions">
                <button type="submit" className="btn btn-primary">
                  Submit Evaluation
                </button>
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={() => {
                    setShowForm(false);
                    setSelectedSubject(null);
                    setResponses({});
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="evaluation-history">
            <h4>My Evaluation History</h4>
            {evaluationHistory.length > 0 ? (
              <table>
                <thead>
                  <tr>
                    <th>Subject Code</th>
                    <th>Subject Name</th>
                    <th>Teacher</th>
                    <th>Academic Year</th>
                    <th>Submitted On</th>
                  </tr>
                </thead>
                <tbody>
                  {evaluationHistory.map((evaluation, index) => (
                    <tr key={index}>
                      <td><span className="subject-code-badge">{evaluation.subject_code || 'N/A'}</span></td>
                      <td>{evaluation.subject_name}</td>
                      <td>{evaluation.teacher_name}</td>
                      <td>{evaluation.academic_year}</td>
                      <td>{new Date(evaluation.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p>No evaluations submitted yet.</p>
            )}
          </div>
        </>
      ) : (
        <div style={{
          textAlign: 'center',
          padding: '40px',
          backgroundColor: '#f8f9fa',
          borderRadius: '8px',
          border: '2px dashed #dc3545'
        }}>
          <h4 style={{ color: '#dc3545', marginBottom: '15px' }}>📚 No Registered Subjects Found</h4>
          <p style={{ fontSize: '16px', marginBottom: '20px' }}>
            You need to register for subjects before you can evaluate them.
          </p>
          <p style={{ fontSize: '14px', color: '#666' }}>
            Please go to <strong>Subject Registration</strong> to register for your subjects first.
          </p>
        </div>
      )}
    </div>
  );
}

export default StudentEvaluation;
