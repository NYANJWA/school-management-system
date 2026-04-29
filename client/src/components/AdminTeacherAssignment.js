import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import './Common.css';

function AdminTeacherAssignment({ user }) {
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchClassSubjects = useCallback(async () => {
    if (!selectedClass) return;
    
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      // Get all subjects for this class from timetable
      const response = await axios.get(`/api/admin/class-subjects/${selectedClass}`, { headers });
      console.log('Subjects received:', response.data);
      console.log('Unique subjects:', response.data.length);
      setSubjects(response.data);
    } catch (error) {
      console.error('Error fetching class subjects:', error);
      setMessage('Error loading subjects for this class');
      setSubjects([]);
    } finally {
      setLoading(false);
    }
  }, [selectedClass]);

  useEffect(() => {
    if (selectedClass) {
      fetchClassSubjects();
    }
  }, [selectedClass, fetchClassSubjects]);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      const [classesRes, teachersRes] = await Promise.all([
        axios.get('/api/classes', { headers }),
        axios.get('/api/teachers', { headers })
      ]);

      setClasses(classesRes.data);
      setTeachers(teachersRes.data.filter(t => t.status === 'active'));
    } catch (error) {
      console.error('Error fetching data:', error);
      setMessage('Error loading data');
    }
  };

  const handleAssignTeacher = async (classId, subjectId, teacherId) => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      await axios.post(
        '/api/admin/assign-teacher',
        { classId, subjectId, teacherId: teacherId || null },
        { headers }
      );

      setMessage(teacherId ? '✓ Teacher assigned successfully!' : '✓ Teacher unassigned successfully!');
      fetchClassSubjects();
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Error assigning teacher:', error);
      const errorMsg = error.response?.data?.error || 'Error assigning teacher';
      setMessage(`❌ ${errorMsg}`);
      setTimeout(() => setMessage(''), 5000);
    }
  };

  const selectedClassInfo = classes.find(c => c.id === parseInt(selectedClass));

  return (
    <div className="main-content">
      <div className="container">
        <div className="dashboard-header">
          <h1>👨‍🏫 Teacher-Subject Assignment</h1>
          <p className="welcome-text">Assign teachers to subjects for each class</p>
        </div>

        {message && (
          <div className={`alert ${message.includes('Error') ? 'alert-error' : 'alert-success'}`}>
            {message}
          </div>
        )}

        <div className="card" style={{ maxWidth: '450px', padding: '15px' }}>
          <div className="form-group" style={{ marginBottom: '0' }}>
            <label style={{ marginBottom: '8px', fontSize: '14px' }}>Select Class</label>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="form-control"
              style={{ maxWidth: '400px', padding: '8px' }}
            >
              <option value="">-- Select a Class --</option>
              {classes.map(cls => (
                <option key={cls.id} value={cls.id}>
                  {cls.name} {cls.section} - {cls.grade_level}
                </option>
              ))}
            </select>
          </div>
        </div>

        {selectedClass && (
          <div className="card">
            <h2>Subjects in {selectedClassInfo?.name} {selectedClassInfo?.section}</h2>
            {loading ? (
              <div className="loading">Loading subjects...</div>
            ) : subjects.length === 0 ? (
              <div className="no-data">
                <div style={{ padding: '30px', textAlign: 'center' }}>
                  <h3 style={{ color: '#667eea', marginBottom: '15px' }}>📚 No Subjects Found</h3>
                  <p style={{ fontSize: '16px', marginBottom: '20px', color: '#dc3545' }}>
                    {message || 'Unable to load subjects for this class.'}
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
                      ⚠️ Troubleshooting:
                    </p>
                    <ul style={{ color: '#856404', marginLeft: '20px' }}>
                      <li>Check browser console (F12) for errors</li>
                      <li>Ensure server is running</li>
                      <li>Verify class has correct grade level (PP, LP, UP, or JS)</li>
                      <li>Contact administrator if issue persists</li>
                    </ul>
                  </div>
                </div>
              </div>
            ) : (
              <div className="table-responsive">
                <table>
                  <thead>
                    <tr>
                      <th>Code</th>
                      <th>Subject</th>
                      <th className="mobile-hide">Periods</th>
                      <th>Teacher</th>
                      <th>Assign</th>
                    </tr>
                  </thead>
                  <tbody>
                    {subjects.map((subject) => (
                      <tr key={`${subject.class_id}-${subject.subject_id}`}>
                        <td>
                          <strong style={{ color: '#667eea' }}>
                            {subject.subject_code}
                          </strong>
                        </td>
                        <td className="wide-column">{subject.subject_name}</td>
                        <td className="mobile-hide">{subject.periods_per_week}</td>
                        <td>
                          {subject.teacher_name ? (
                            <span className="badge badge-active" style={{ fontSize: '9px' }}>
                              {subject.teacher_name.split(' ')[0]}
                            </span>
                          ) : (
                            <span style={{ color: '#999', fontStyle: 'italic', fontSize: '9px' }}>
                              None
                            </span>
                          )}
                        </td>
                        <td>
                          <select
                            value={subject.teacher_id || ''}
                            onChange={(e) => handleAssignTeacher(
                              subject.class_id,
                              subject.subject_id,
                              e.target.value
                            )}
                            className="form-control"
                            style={{ 
                              fontSize: '9px',
                              padding: '2px 4px',
                              width: '100%',
                              maxWidth: '120px'
                            }}
                          >
                            <option value="">-- Select --</option>
                            {teachers.map(teacher => (
                              <option key={teacher.id} value={teacher.id}>
                                {teacher.first_name} {teacher.last_name}
                              </option>
                            ))}
                          </select>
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

export default AdminTeacherAssignment;
