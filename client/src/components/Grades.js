import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Common.css';

function Grades({ user }) {
  const [grades, setGrades] = useState([]);
  const [students, setStudents] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [classes, setClasses] = useState([]);
  const [filteredSubjects, setFilteredSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingGrade, setEditingGrade] = useState(null);
  const [filters, setFilters] = useState({
    student_id: '',
    class_id: '',
    subject_id: ''
  });
  const [formData, setFormData] = useState({
    student_id: '',
    subject_id: '',
    class_id: '',
    exam_type: '',
    marks_obtained: '',
    total_marks: '',
    grade: '',
    remarks: '',
    exam_date: '',
    academic_year: new Date().getFullYear().toString()
  });

  useEffect(() => {
    fetchGrades();
    fetchStudents();
    fetchSubjects();
    fetchClasses();
  }, []);

  useEffect(() => {
    fetchGrades();
  }, [filters]);

  // Handle student selection - automatically set class
  const handleStudentChange = (studentId) => {
    const selectedStudent = students.find(s => s.id === parseInt(studentId));
    const newFilters = {
      ...filters,
      student_id: studentId,
      class_id: selectedStudent ? selectedStudent.class_id.toString() : ''
    };
    setFilters(newFilters);
    
    // Filter subjects based on the student's class
    if (selectedStudent) {
      filterSubjectsByClass(selectedStudent.class_id);
    } else {
      setFilteredSubjects(subjects);
    }
  };

  // Handle class selection - filter subjects
  const handleClassChange = (classId) => {
    setFilters({...filters, class_id: classId});
    filterSubjectsByClass(parseInt(classId));
  };

  // Filter subjects by class grade level
  const filterSubjectsByClass = async (classId) => {
    if (!classId) {
      setFilteredSubjects(subjects);
      return;
    }

    try {
      const selectedClass = classes.find(c => c.id === parseInt(classId));
      if (selectedClass) {
        // Filter subjects by grade level
        const classSubjects = subjects.filter(subject => 
          subject.grade_level === selectedClass.grade_level
        );
        setFilteredSubjects(classSubjects);
      } else {
        setFilteredSubjects(subjects);
      }
    } catch (error) {
      console.error('Error filtering subjects:', error);
      setFilteredSubjects(subjects);
    }
  };

  // Update filtered subjects when subjects or classes change
  useEffect(() => {
    if (filters.class_id) {
      filterSubjectsByClass(parseInt(filters.class_id));
    } else {
      setFilteredSubjects(subjects);
    }
  }, [subjects, classes, filters.class_id]);

  const fetchGrades = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/grades', {
        params: filters,
        headers: { Authorization: `Bearer ${token}` }
      });
      setGrades(response.data);
    } catch (error) {
      console.error('Error fetching grades:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStudents = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/students', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStudents(response.data);
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  };

  const fetchSubjects = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/subjects', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSubjects(response.data || []);
    } catch (error) {
      console.error('Error fetching subjects:', error);
    }
  };

  const fetchClasses = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/classes', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setClasses(response.data);
    } catch (error) {
      console.error('Error fetching classes:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');

    try {
      if (editingGrade) {
        await axios.put(`/api/grades/${editingGrade.id}`, formData, {
          headers: { Authorization: `Bearer ${token}` }
        });
        alert('Grade updated successfully!');
      } else {
        await axios.post('/api/grades', formData, {
          headers: { Authorization: `Bearer ${token}` }
        });
        alert('Grade added successfully!');
      }
      
      fetchGrades();
      setShowModal(false);
      resetForm();
    } catch (error) {
      console.error('Error saving grade:', error);
      const errorMessage = error.response?.data?.error || 'Error saving grade';
      alert(errorMessage);
    }
  };

  const handleEdit = (grade) => {
    setEditingGrade(grade);
    setFormData({
      student_id: grade.student_id,
      subject_id: grade.subject_id,
      class_id: grade.class_id || '',
      exam_type: grade.exam_type || '',
      marks_obtained: grade.marks_obtained,
      total_marks: grade.total_marks,
      grade: grade.grade || '',
      remarks: grade.remarks || '',
      exam_date: grade.exam_date || '',
      academic_year: grade.academic_year || new Date().getFullYear().toString()
    });
    
    // Filter subjects based on the grade's class
    if (grade.class_id) {
      filterSubjectsByClass(grade.class_id);
    }
    
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this grade?')) return;

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`/api/grades/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('Grade deleted successfully!');
      fetchGrades();
    } catch (error) {
      console.error('Error deleting grade:', error);
      const errorMessage = error.response?.data?.error || 'Error deleting grade';
      alert(errorMessage);
    }
  };

  // Handle form student selection - automatically set class and filter subjects
  const handleFormStudentChange = (studentId) => {
    const selectedStudent = students.find(s => s.id === parseInt(studentId));
    setFormData({
      ...formData,
      student_id: studentId,
      class_id: selectedStudent ? selectedStudent.class_id.toString() : '',
      subject_id: '' // Reset subject when student changes
    });
    
    // Filter subjects based on the student's class
    if (selectedStudent) {
      filterSubjectsByClass(selectedStudent.class_id);
    } else {
      setFilteredSubjects(subjects);
    }
  };

  // Handle form class selection - filter subjects
  const handleFormClassChange = (classId) => {
    setFormData({
      ...formData,
      class_id: classId,
      subject_id: '' // Reset subject when class changes
    });
    filterSubjectsByClass(parseInt(classId));
  };

  const resetForm = () => {
    setFormData({
      student_id: '',
      subject_id: '',
      class_id: '',
      exam_type: '',
      marks_obtained: '',
      total_marks: '',
      grade: '',
      remarks: '',
      exam_date: '',
      academic_year: new Date().getFullYear().toString()
    });
    setEditingGrade(null);
    setFilteredSubjects(subjects); // Reset filtered subjects
  };

  const calculatePercentage = (obtained, total) => {
    if (!total || total === 0) return 0;
    return ((obtained / total) * 100).toFixed(2);
  };

  if (loading) {
    return <div className="loading">Loading grades...</div>;
  }

  return (
    <div className="main-content">
      <div className="container">
        <div className="page-header">
          <h1>Grades Management</h1>
          {(user.role === 'admin' || user.role === 'teacher') && (
            <button 
              className="btn btn-primary"
              onClick={() => {
                resetForm();
                setShowModal(true);
              }}
            >
              Add Grade
            </button>
          )}
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
            <h3 style={{ margin: 0 }}>Filters</h3>
            {(filters.student_id || filters.class_id || filters.subject_id) && (
              <button
                onClick={() => {
                  setFilters({ student_id: '', class_id: '', subject_id: '' });
                  setFilteredSubjects(subjects);
                }}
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
                Clear All Filters
              </button>
            )}
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Student</label>
              <select
                value={filters.student_id}
                onChange={(e) => handleStudentChange(e.target.value)}
              >
                <option value="">All Students</option>
                {students.map(student => (
                  <option key={student.id} value={student.id}>
                    {student.first_name} {student.last_name} ({student.roll_number})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Class {filters.student_id && '(Auto-selected)'}</label>
              <select
                value={filters.class_id}
                onChange={(e) => handleClassChange(e.target.value)}
                disabled={!!filters.student_id}
                style={{
                  backgroundColor: filters.student_id ? '#f8f9fa' : 'white',
                  cursor: filters.student_id ? 'not-allowed' : 'pointer'
                }}
              >
                <option value="">All Classes</option>
                {classes.map(cls => (
                  <option key={cls.id} value={cls.id}>
                    {cls.name} {cls.section} ({cls.grade_level})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Subject {filters.class_id && '(Filtered by Class)'}</label>
              <select
                value={filters.subject_id}
                onChange={(e) => setFilters({...filters, subject_id: e.target.value})}
              >
                <option value="">All Subjects</option>
                {filteredSubjects.map(subject => (
                  <option key={subject.id} value={subject.id}>
                    {subject.code} - {subject.name}
                  </option>
                ))}
              </select>
              {filters.class_id && (
                <small style={{ color: '#666', fontSize: '11px', marginTop: '5px', display: 'block' }}>
                  Showing subjects for selected class grade level
                </small>
              )}
            </div>
          </div>
        </div>

        <div className="card">
          <div className="table-responsive">
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Subject</th>
                  <th className="mobile-hide">Exam</th>
                  <th>Marks</th>
                  <th className="mobile-hide">%</th>
                  <th>Grade</th>
                  <th className="mobile-hide">Date</th>
                  {(user.role === 'admin' || user.role === 'teacher') && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {grades.map(grade => (
                  <tr key={grade.id}>
                    <td className="wide-column">
                      {grade.student_name}
                      <br />
                      <span style={{ fontSize: '8px', color: '#666' }}>({grade.roll_number})</span>
                    </td>
                    <td>
                      <strong style={{ color: '#667eea', fontSize: '9px' }}>{grade.subject_code}</strong>
                      <br />
                      <span style={{ fontSize: '8px', color: '#666' }}>{grade.subject_name}</span>
                    </td>
                    <td className="mobile-hide">{grade.exam_type}</td>
                    <td>{grade.marks_obtained}/{grade.total_marks}</td>
                    <td className="mobile-hide">{calculatePercentage(grade.marks_obtained, grade.total_marks)}%</td>
                    <td>
                      <span className="badge badge-active" style={{ fontSize: '8px' }}>
                        {grade.grade}
                      </span>
                    </td>
                    <td className="mobile-hide">{grade.exam_date}</td>
                    {(user.role === 'admin' || user.role === 'teacher') && (
                      <td>
                        <button 
                          className="btn btn-sm btn-secondary"
                          onClick={() => handleEdit(grade)}
                          style={{ marginBottom: '2px', display: 'block', width: '100%' }}
                        >
                          Edit
                        </button>
                        <button 
                          className="btn btn-sm btn-danger"
                          onClick={() => handleDelete(grade.id)}
                          style={{ display: 'block', width: '100%' }}
                        >
                          Del
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {showModal && (
          <div className="modal-overlay">
            <div className="modal">
              <div className="modal-header">
                <h2>{editingGrade ? 'Edit Grade' : 'Add Grade'}</h2>
                <button className="close-btn" onClick={() => setShowModal(false)}>×</button>
              </div>
              
              <form onSubmit={handleSubmit}>
                <div className="form-row">
                  <div className="form-group">
                    <label>Student *</label>
                    <select
                      value={formData.student_id}
                      onChange={(e) => handleFormStudentChange(e.target.value)}
                      required
                    >
                      <option value="">Select Student</option>
                      {students.map(student => (
                        <option key={student.id} value={student.id}>
                          {student.first_name} {student.last_name} ({student.roll_number}) - {student.class_name}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="form-group">
                    <label>Class {formData.student_id && '(Auto-selected)'}</label>
                    <select
                      value={formData.class_id}
                      onChange={(e) => handleFormClassChange(e.target.value)}
                      disabled={!!formData.student_id}
                      style={{
                        backgroundColor: formData.student_id ? '#f8f9fa' : 'white',
                        cursor: formData.student_id ? 'not-allowed' : 'pointer'
                      }}
                    >
                      <option value="">Select Class</option>
                      {classes.map(cls => (
                        <option key={cls.id} value={cls.id}>
                          {cls.name} {cls.section} ({cls.grade_level})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Subject * {formData.class_id && '(Filtered by Class)'}</label>
                    <select
                      value={formData.subject_id}
                      onChange={(e) => setFormData({...formData, subject_id: e.target.value})}
                      required
                    >
                      <option value="">Select Subject</option>
                      {filteredSubjects.map(subject => (
                        <option key={subject.id} value={subject.id}>
                          {subject.code} - {subject.name}
                        </option>
                      ))}
                    </select>
                    {formData.class_id && (
                      <small style={{ color: '#666', fontSize: '11px', marginTop: '5px', display: 'block' }}>
                        Showing subjects for selected class grade level
                      </small>
                    )}
                  </div>
                  
                  <div className="form-group">
                    <label>Exam Type</label>
                    <select
                      value={formData.exam_type}
                      onChange={(e) => setFormData({...formData, exam_type: e.target.value})}
                    >
                      <option value="">Select Exam Type</option>
                      <option value="CAT 1">CAT 1</option>
                      <option value="CAT 2">CAT 2</option>
                      <option value="CAT 3">CAT 3</option>
                      <option value="End Term 1">End Term 1</option>
                      <option value="End Term 2">End Term 2</option>
                      <option value="End Term 3">End Term 3</option>
                      <option value="Assignment">Assignment</option>
                      <option value="Project">Project</option>
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Exam Date</label>
                    <input
                      type="date"
                      value={formData.exam_date}
                      onChange={(e) => setFormData({...formData, exam_date: e.target.value})}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Marks Obtained *</label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.marks_obtained}
                      onChange={(e) => setFormData({...formData, marks_obtained: e.target.value})}
                      required
                    />
                  </div>
                  
                  <div className="form-group">
                    <label>Total Marks *</label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.total_marks}
                      onChange={(e) => setFormData({...formData, total_marks: e.target.value})}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Grade</label>
                    <input
                      type="text"
                      value={formData.grade}
                      onChange={(e) => setFormData({...formData, grade: e.target.value})}
                      placeholder="e.g., A, B+, C"
                    />
                  </div>
                  
                  <div className="form-group">
                    <label>Academic Year</label>
                    <input
                      type="text"
                      value={formData.academic_year}
                      onChange={(e) => setFormData({...formData, academic_year: e.target.value})}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Remarks</label>
                  <textarea
                    value={formData.remarks}
                    onChange={(e) => setFormData({...formData, remarks: e.target.value})}
                    rows="2"
                  />
                </div>

                <div className="form-actions">
                  <button type="submit" className="btn btn-primary">
                    {editingGrade ? 'Update' : 'Create'}
                  </button>
                  <button 
                    type="button" 
                    className="btn btn-secondary"
                    onClick={() => setShowModal(false)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Grades;
