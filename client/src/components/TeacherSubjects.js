import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Common.css';

function TeacherSubjects({ user }) {
  const [mySubjects, setMySubjects] = useState([]);
  const [availableSubjects, setAvailableSubjects] = useState([]);
  const [filteredMySubjects, setFilteredMySubjects] = useState([]);
  const [filteredAvailableSubjects, setFilteredAvailableSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [activeTab, setActiveTab] = useState('my-subjects');
  
  // Filter states
  const [gradeFilter, setGradeFilter] = useState('');
  const [classFilter, setClassFilter] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      const [mySubjectsRes, availableRes] = await Promise.all([
        axios.get('/api/teacher-subjects/my-subjects', { headers }),
        axios.get('/api/teacher-subjects/available-subjects', { headers })
      ]);

      setMySubjects(mySubjectsRes.data);
      setAvailableSubjects(availableRes.data);
      setFilteredMySubjects(mySubjectsRes.data);
      setFilteredAvailableSubjects(availableRes.data);
    } catch (error) {
      console.error('Error fetching subjects:', error);
      setMessage('Error loading subjects');
    } finally {
      setLoading(false);
    }
  };

  // Filter function
  const applyFilters = () => {
    let filteredMy = mySubjects;
    let filteredAvailable = availableSubjects;

    // Apply grade level filter
    if (gradeFilter) {
      filteredMy = filteredMy.filter(subject => subject.grade_level === gradeFilter);
      filteredAvailable = filteredAvailable.filter(subject => subject.grade_level === gradeFilter);
    }

    // Apply class filter
    if (classFilter) {
      const classFilterLower = classFilter.toLowerCase();
      filteredMy = filteredMy.filter(subject => 
        (subject.class_name + ' ' + (subject.class_section || '')).toLowerCase().includes(classFilterLower)
      );
      filteredAvailable = filteredAvailable.filter(subject => 
        (subject.class_name + ' ' + (subject.class_section || '')).toLowerCase().includes(classFilterLower)
      );
    }

    setFilteredMySubjects(filteredMy);
    setFilteredAvailableSubjects(filteredAvailable);
  };

  // Apply filters when filter values change
  useEffect(() => {
    applyFilters();
  }, [gradeFilter, classFilter, mySubjects, availableSubjects]);

  // Get unique grade levels for filter dropdown
  const getUniqueGradeLevels = () => {
    const allSubjects = [...mySubjects, ...availableSubjects];
    const gradeLevels = [...new Set(allSubjects.map(subject => subject.grade_level))];
    return gradeLevels.sort();
  };

  // Get unique classes for filter dropdown
  const getUniqueClasses = () => {
    const allSubjects = [...mySubjects, ...availableSubjects];
    const classes = [...new Set(allSubjects.map(subject => 
      subject.class_name + (subject.class_section ? ' ' + subject.class_section : '')
    ))];
    return classes.sort();
  };

  // Clear filters
  const clearFilters = () => {
    setGradeFilter('');
    setClassFilter('');
  };

  const handleSelfAssign = async (assignmentId) => {
    if (!window.confirm('Are you sure you want to assign yourself to this subject?')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      await axios.post(
        '/api/teacher-subjects/self-assign',
        { assignmentId },
        { headers }
      );

      setMessage('✓ Successfully assigned to subject!');
      fetchData();
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Error assigning subject:', error);
      setMessage(error.response?.data?.error || 'Error assigning subject');
    }
  };

  const handleUnassign = async (assignmentId) => {
    if (!window.confirm('Are you sure you want to unassign yourself from this subject?')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      await axios.post(
        '/api/teacher-subjects/unassign',
        { assignmentId },
        { headers }
      );

      setMessage('✓ Successfully unassigned from subject!');
      fetchData();
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Error unassigning subject:', error);
      setMessage(error.response?.data?.error || 'Error unassigning subject');
    }
  };

  if (loading) {
    return <div className="loading">Loading subjects...</div>;
  }

  return (
    <div className="main-content">
      <div className="container">
        <div className="dashboard-header">
          <h1>📚 My Teaching Subjects</h1>
          <p className="welcome-text">Manage the subjects you teach</p>
        </div>

        {message && (
          <div className={`alert ${message.includes('Error') ? 'alert-error' : 'alert-success'}`}>
            {message}
          </div>
        )}

        <div className="elearning-tabs">
          <button
            className={`tab ${activeTab === 'my-subjects' ? 'active' : ''}`}
            onClick={() => setActiveTab('my-subjects')}
          >
            📖 My Assigned Subjects ({filteredMySubjects.length})
          </button>
          <button
            className={`tab ${activeTab === 'available' ? 'active' : ''}`}
            onClick={() => setActiveTab('available')}
          >
            ➕ All Subjects ({filteredAvailableSubjects.length})
          </button>
        </div>

        {/* Filter Controls */}
        <div className="card" style={{ marginBottom: '20px', backgroundColor: '#f8f9fa' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px', flexWrap: 'wrap' }}>
            <h3 style={{ margin: '0', color: '#667eea', fontSize: '16px' }}>🔍 Filters:</h3>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <label style={{ fontSize: '14px', fontWeight: 'bold' }}>Grade Level:</label>
              <select
                value={gradeFilter}
                onChange={(e) => setGradeFilter(e.target.value)}
                style={{
                  padding: '5px 8px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '14px'
                }}
              >
                <option value="">All Grades</option>
                {getUniqueGradeLevels().map(grade => (
                  <option key={grade} value={grade}>
                    {grade === 'PP' ? 'PP - Pre-Primary' :
                     grade === 'LP' ? 'LP - Lower Primary' :
                     grade === 'UP' ? 'UP - Upper Primary' :
                     grade === 'JS' ? 'JS - Junior Secondary' : grade}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <label style={{ fontSize: '14px', fontWeight: 'bold' }}>Class:</label>
              <select
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value)}
                style={{
                  padding: '5px 8px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '14px'
                }}
              >
                <option value="">All Classes</option>
                {getUniqueClasses().map(className => (
                  <option key={className} value={className}>{className}</option>
                ))}
              </select>
            </div>

            {(gradeFilter || classFilter) && (
              <button
                onClick={clearFilters}
                style={{
                  padding: '5px 12px',
                  backgroundColor: '#6c757d',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  fontSize: '12px',
                  cursor: 'pointer'
                }}
              >
                Clear Filters
              </button>
            )}

            <div style={{ fontSize: '12px', color: '#666', marginLeft: 'auto' }}>
              {activeTab === 'my-subjects' 
                ? `Showing ${filteredMySubjects.length} of ${mySubjects.length} subjects`
                : `Showing ${filteredAvailableSubjects.length} of ${availableSubjects.length} subjects`
              }
            </div>
          </div>
        </div>

        {activeTab === 'my-subjects' && (
          <div className="card">
            <h2>Subjects I'm Teaching</h2>
            {filteredMySubjects.length === 0 ? (
              <div className="no-data">
                {mySubjects.length === 0 ? (
                  <>
                    <p>📚 You are not assigned to any subjects yet.</p>
                    <p>Check the "Available Subjects" tab to self-assign to subjects, or wait for admin to assign you.</p>
                  </>
                ) : (
                  <>
                    <p>🔍 No subjects match your current filters.</p>
                    <p>Try adjusting the grade level or class filters above.</p>
                  </>
                )}
              </div>
            ) : (
              <div className="table-responsive">
                <table>
                  <thead>
                    <tr>
                      <th>Code</th>
                      <th>Subject</th>
                      <th>Class</th>
                      <th className="mobile-hide">Grade</th>
                      <th className="mobile-hide">Periods</th>
                      <th>Students</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredMySubjects.map((subject) => (
                      <tr key={subject.assignment_id}>
                        <td>
                          <strong style={{ color: '#667eea' }}>
                            {subject.subject_code}
                          </strong>
                        </td>
                        <td className="wide-column">{subject.subject_name}</td>
                        <td>{subject.class_name}</td>
                        <td className="mobile-hide">{subject.grade_level}</td>
                        <td className="mobile-hide">{subject.periods_per_week}</td>
                        <td>
                          <span className="badge badge-active">
                            {subject.enrolled_students}
                          </span>
                        </td>
                        <td>
                          <button
                            className="btn btn-sm btn-danger"
                            onClick={() => handleUnassign(subject.assignment_id)}
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'available' && (
          <div className="card">
            <h2>All Subjects - Assign Yourself</h2>
            <p style={{ marginBottom: '20px', color: '#666' }}>
              View all subjects across all classes. You can assign yourself to any subject that doesn't have a teacher yet.
            </p>
            {filteredAvailableSubjects.length === 0 ? (
              <div className="no-data">
                {availableSubjects.length === 0 ? (
                  <div style={{ padding: '30px', textAlign: 'center' }}>
                    <h3 style={{ color: '#667eea', marginBottom: '15px' }}>📅 No Subjects Available Yet</h3>
                    <p style={{ fontSize: '16px', marginBottom: '20px' }}>
                      Subjects will appear here once the admin generates timetables for classes.
                    </p>
                    <div style={{ 
                      backgroundColor: '#fff3cd', 
                      border: '1px solid #ffc107',
                      borderRadius: '8px',
                      padding: '20px',
                      marginTop: '20px',
                      textAlign: 'left'
                    }}>
                      <p style={{ fontWeight: 'bold', marginBottom: '10px', color: '#856404' }}>
                        ℹ️ How to get started:
                      </p>
                      <ol style={{ paddingLeft: '20px', color: '#856404', lineHeight: '1.8' }}>
                        <li>Ask your admin to go to <strong>Timetable Generator</strong></li>
                        <li>Admin should select a class and click <strong>"Generate CBC Timetable"</strong></li>
                        <li>Once timetables are generated, all subjects will appear here</li>
                        <li>You can then assign yourself to any subject that doesn't have a teacher</li>
                      </ol>
                    </div>
                  </div>
                ) : (
                  <div style={{ padding: '30px', textAlign: 'center' }}>
                    <h3 style={{ color: '#667eea', marginBottom: '15px' }}>🔍 No Subjects Match Your Filters</h3>
                    <p style={{ fontSize: '16px', marginBottom: '20px' }}>
                      Try adjusting the grade level or class filters above to see more subjects.
                    </p>
                    <button
                      onClick={clearFilters}
                      style={{
                        padding: '8px 16px',
                        backgroundColor: '#667eea',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer'
                      }}
                    >
                      Clear All Filters
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="table-responsive">
                <table>
                  <thead>
                    <tr>
                      <th>Code</th>
                      <th>Subject</th>
                      <th>Class</th>
                      <th className="mobile-hide">Grade</th>
                      <th className="mobile-hide">Periods</th>
                      <th>Teacher</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAvailableSubjects.map((subject) => (
                      <tr key={subject.assignment_id} style={{
                        backgroundColor: subject.is_my_subject ? '#e8f5e9' : 
                                        subject.has_teacher ? '#f5f5f5' : 'white'
                      }}>
                        <td>
                          <strong style={{ color: '#667eea' }}>
                            {subject.subject_code}
                          </strong>
                        </td>
                        <td className="wide-column">{subject.subject_name}</td>
                        <td>{subject.class_name}</td>
                        <td className="mobile-hide">{subject.grade_level}</td>
                        <td className="mobile-hide">{subject.periods_per_week}</td>
                        <td>
                          {subject.is_my_subject ? (
                            <span className="badge badge-active">You</span>
                          ) : subject.assigned_teacher_name ? (
                            <span style={{ color: '#666', fontSize: '9px' }}>
                              {subject.assigned_teacher_name.split(' ')[0]}
                            </span>
                          ) : (
                            <span style={{ color: '#999', fontStyle: 'italic', fontSize: '9px' }}>None</span>
                          )}
                        </td>
                        <td>
                          {subject.is_my_subject ? (
                            <button
                              className="btn btn-sm btn-danger"
                              onClick={() => handleUnassign(subject.assignment_id)}
                            >
                              Remove
                            </button>
                          ) : !subject.has_teacher ? (
                            <button
                              className="btn btn-sm btn-primary"
                              onClick={() => handleSelfAssign(subject.assignment_id)}
                            >
                              Assign
                            </button>
                          ) : (
                            <span style={{ color: '#999', fontSize: '8px' }}>Taken</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default TeacherSubjects;
