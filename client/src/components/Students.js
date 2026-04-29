import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Common.css';

function Students({ user }) {
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [editingStudent, setEditingStudent] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    class_id: '',
    gender: '',
    status: '',
    grade_level: ''
  });
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    date_of_birth: '',
    gender: '',
    address: '',
    phone: '',
    parent_name: '',
    parent_phone: '',
    parent_email: '',
    admission_date: '',
    admission_term_id: '',
    class_id: '',
    roll_number: '',
    blood_group: '',
    status: 'active',
    admission_number: '',
    password: ''
  });
  const [showCredentials, setShowCredentials] = useState(false);
  const [studentCredentials, setStudentCredentials] = useState(null);
  const [academicTerms, setAcademicTerms] = useState([]);

  useEffect(() => {
    fetchStudents();
    fetchClasses();
    fetchAcademicTerms();
  }, []);

  const fetchStudents = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/students', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStudents(response.data);
    } catch (error) {
      console.error('Error fetching students:', error);
    } finally {
      setLoading(false);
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

  const fetchAcademicTerms = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/academic-terms', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAcademicTerms(response.data);
    } catch (error) {
      console.error('Error fetching academic terms:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');

    try {
      if (editingStudent) {
        await axios.put(`/api/students/${editingStudent.id}`, formData, {
          headers: { Authorization: `Bearer ${token}` }
        });
        alert('Student updated successfully!');
      } else {
        // Creating new student - require admission number and password
        if (!formData.admission_number || !formData.password) {
          alert('Please provide admission number and password for student portal access');
          return;
        }

        const response = await axios.post('/api/students', formData, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        // Show credentials to admin
        if (response.data.credentials) {
          setStudentCredentials({
            studentName: `${formData.first_name} ${formData.last_name}`,
            ...response.data.credentials
          });
          setShowCredentials(true);
        }
        
        alert('Student created successfully with portal access!');
      }
      
      fetchStudents();
      setShowModal(false);
      resetForm();
    } catch (error) {
      console.error('Error saving student:', error);
      alert(error.response?.data?.error || 'Error saving student');
    }
  };

  const handleEdit = (student) => {
    setEditingStudent(student);
    setFormData(student);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this student?')) return;

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`/api/students/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchStudents();
    } catch (error) {
      console.error('Error deleting student:', error);
      alert('Error deleting student');
    }
  };

  const resetForm = () => {
    setFormData({
      first_name: '',
      last_name: '',
      date_of_birth: '',
      gender: '',
      address: '',
      phone: '',
      parent_name: '',
      parent_phone: '',
      parent_email: '',
      admission_date: '',
      admission_term_id: '',
      class_id: '',
      roll_number: '',
      blood_group: '',
      status: 'active',
      admission_number: '',
      password: ''
    });
    setEditingStudent(null);
  };

  const generateAdmissionNumber = () => {
    const year = new Date().getFullYear();
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `STU${year}${random}`;
  };

  const generatePassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
    let password = '';
    for (let i = 0; i < 8; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
  };

  const filteredStudents = students.filter(student => {
    // Text search filter
    const matchesSearch = 
      student.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.roll_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.admission_number?.toLowerCase().includes(searchTerm.toLowerCase());
    
    // Class filter
    const matchesClass = !filters.class_id || student.class_id === parseInt(filters.class_id);
    
    // Gender filter
    const matchesGender = !filters.gender || student.gender === filters.gender;
    
    // Status filter
    const matchesStatus = !filters.status || student.status === filters.status;
    
    // Grade level filter
    const matchesGrade = !filters.grade_level || student.grade_level === filters.grade_level;
    
    return matchesSearch && matchesClass && matchesGender && matchesStatus && matchesGrade;
  });

  const handleViewProfile = (student) => {
    setSelectedStudent(student);
    setShowProfileModal(true);
  };

  const clearFilters = () => {
    setFilters({
      class_id: '',
      gender: '',
      status: '',
      grade_level: ''
    });
    setSearchTerm('');
  };

  if (loading) {
    return <div className="loading">Loading students...</div>;
  }

  return (
    <div className="main-content">
      <div className="container">
        <div className="page-header">
          <h1>Students Management</h1>
          {(user.role === 'admin' || user.role === 'teacher') && (
            <button 
              className="btn btn-primary"
              onClick={() => {
                resetForm();
                setShowModal(true);
              }}
            >
              Add Student
            </button>
          )}
        </div>

        <div className="search-bar">
          <input
            type="text"
            placeholder="Search by name, roll number, or admission number..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ flex: 1 }}
          />
        </div>

        <div className="card">
          <h3>🔍 Filter Students</h3>
          <div className="form-row" style={{ marginBottom: '15px' }}>
            <div className="form-group">
              <label>Class</label>
              <select
                value={filters.class_id}
                onChange={(e) => setFilters({...filters, class_id: e.target.value})}
              >
                <option value="">All Classes</option>
                {classes.map(cls => (
                  <option key={cls.id} value={cls.id}>
                    {cls.name} {cls.section}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Grade Level</label>
              <select
                value={filters.grade_level}
                onChange={(e) => setFilters({...filters, grade_level: e.target.value})}
              >
                <option value="">All Grades</option>
                <option value="PP">PP - Pre-Primary</option>
                <option value="LP">LP - Lower Primary</option>
                <option value="UP">UP - Upper Primary</option>
                <option value="JS">JS - Junior Secondary</option>
              </select>
            </div>

            <div className="form-group">
              <label>Gender</label>
              <select
                value={filters.gender}
                onChange={(e) => setFilters({...filters, gender: e.target.value})}
              >
                <option value="">All Genders</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label>Status</label>
              <select
                value={filters.status}
                onChange={(e) => setFilters({...filters, status: e.target.value})}
              >
                <option value="">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>

            <div className="form-group" style={{ display: 'flex', alignItems: 'flex-end' }}>
              <button 
                className="btn btn-secondary"
                onClick={clearFilters}
                style={{ width: '100%' }}
              >
                Clear Filters
              </button>
            </div>
          </div>
          
          <div style={{ fontSize: '13px', color: '#666' }}>
            Showing <strong>{filteredStudents.length}</strong> of <strong>{students.length}</strong> students
          </div>
        </div>

        <div className="card">
          <table>
            <thead>
              <tr>
                <th>Admission No</th>
                <th>Roll No</th>
                <th>Name</th>
                <th>Class</th>
                <th>Gender</th>
                <th>Parent Contact</th>
                <th>Status</th>
                {(user.role === 'admin' || user.role === 'teacher') && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '30px', color: '#999' }}>
                    No students found matching your filters
                  </td>
                </tr>
              ) : (
                filteredStudents.map(student => (
                  <tr 
                    key={student.id}
                    style={{ cursor: 'pointer' }}
                    onClick={() => handleViewProfile(student)}
                  >
                    <td>
                      <strong style={{ color: '#667eea' }}>
                        {student.admission_number || 'N/A'}
                      </strong>
                    </td>
                    <td>{student.roll_number}</td>
                    <td>{student.first_name} {student.last_name}</td>
                    <td>{student.class_name} {student.section}</td>
                    <td>{student.gender}</td>
                    <td>{student.parent_phone}</td>
                    <td>
                      <span className={`badge badge-${student.status}`}>
                        {student.status}
                      </span>
                    </td>
                    {(user.role === 'admin' || user.role === 'teacher') && (
                      <td onClick={(e) => e.stopPropagation()}>
                        <button 
                          className="btn btn-sm btn-secondary"
                          onClick={() => handleEdit(student)}
                        >
                          Edit
                        </button>
                        {user.role === 'admin' && (
                          <button 
                            className="btn btn-sm btn-danger"
                            onClick={() => handleDelete(student.id)}
                            style={{ marginLeft: '5px' }}
                          >
                            Delete
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {showModal && (
          <div className="modal-overlay">
            <div className="modal">
              <div className="modal-header">
                <h2>{editingStudent ? 'Edit Student' : 'Add Student'}</h2>
                <button className="close-btn" onClick={() => setShowModal(false)}>×</button>
              </div>
              
              <form onSubmit={handleSubmit}>
                <div className="form-row">
                  <div className="form-group">
                    <label>First Name *</label>
                    <input
                      type="text"
                      value={formData.first_name}
                      onChange={(e) => setFormData({...formData, first_name: e.target.value})}
                      required
                    />
                  </div>
                  
                  <div className="form-group">
                    <label>Last Name *</label>
                    <input
                      type="text"
                      value={formData.last_name}
                      onChange={(e) => setFormData({...formData, last_name: e.target.value})}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Date of Birth</label>
                    <input
                      type="date"
                      value={formData.date_of_birth}
                      onChange={(e) => setFormData({...formData, date_of_birth: e.target.value})}
                    />
                  </div>
                  
                  <div className="form-group">
                    <label>Gender</label>
                    <select
                      value={formData.gender}
                      onChange={(e) => setFormData({...formData, gender: e.target.value})}
                    >
                      <option value="">Select Gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Roll Number</label>
                    <input
                      type="text"
                      value={formData.roll_number}
                      onChange={(e) => setFormData({...formData, roll_number: e.target.value})}
                    />
                  </div>
                  
                  <div className="form-group">
                    <label>Class</label>
                    <select
                      value={formData.class_id}
                      onChange={(e) => setFormData({...formData, class_id: e.target.value})}
                    >
                      <option value="">Select Class</option>
                      {classes.map(cls => (
                        <option key={cls.id} value={cls.id}>
                          {cls.name} {cls.section}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label>Address</label>
                  <textarea
                    value={formData.address}
                    onChange={(e) => setFormData({...formData, address: e.target.value})}
                    rows="2"
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Phone</label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    />
                  </div>
                  
                  <div className="form-group">
                    <label>Blood Group</label>
                    <input
                      type="text"
                      value={formData.blood_group}
                      onChange={(e) => setFormData({...formData, blood_group: e.target.value})}
                    />
                  </div>
                </div>

                <h3>Parent Information</h3>
                
                <div className="form-group">
                  <label>Parent Name</label>
                  <input
                    type="text"
                    value={formData.parent_name}
                    onChange={(e) => setFormData({...formData, parent_name: e.target.value})}
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Parent Phone</label>
                    <input
                      type="tel"
                      value={formData.parent_phone}
                      onChange={(e) => setFormData({...formData, parent_phone: e.target.value})}
                    />
                  </div>
                  
                  <div className="form-group">
                    <label>Parent Email</label>
                    <input
                      type="email"
                      value={formData.parent_email}
                      onChange={(e) => setFormData({...formData, parent_email: e.target.value})}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Admission Date *</label>
                    <input
                      type="date"
                      value={formData.admission_date}
                      onChange={(e) => setFormData({...formData, admission_date: e.target.value})}
                      required
                    />
                  </div>
                  
                  <div className="form-group">
                    <label>Admission Term *</label>
                    <select
                      value={formData.admission_term_id}
                      onChange={(e) => setFormData({...formData, admission_term_id: e.target.value})}
                      required
                    >
                      <option value="">Select Term</option>
                      {academicTerms.map(term => (
                        <option key={term.id} value={term.id}>
                          {term.name} ({term.academic_year}) {term.is_current ? '- Current' : ''}
                        </option>
                      ))}
                    </select>
                    <small style={{ fontSize: '11px', color: '#6b7280' }}>
                      Fees will be generated starting from this term
                    </small>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Status</label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({...formData, status: e.target.value})}
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>
                </div>

                {!editingStudent && (
                  <>
                    <h3 style={{ marginTop: '20px', color: '#007bff' }}>🔐 Student Portal Access</h3>
                    <p style={{ fontSize: '13px', color: '#666', marginBottom: '15px' }}>
                      Create login credentials for the student to access their portal
                    </p>

                    <div className="form-row">
                      <div className="form-group">
                        <label>Admission Number (Username) *</label>
                        <div style={{ display: 'flex', gap: '10px' }}>
                          <input
                            type="text"
                            value={formData.admission_number}
                            onChange={(e) => setFormData({...formData, admission_number: e.target.value})}
                            required
                            placeholder="e.g., STU20240001"
                          />
                          <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={() => setFormData({...formData, admission_number: generateAdmissionNumber()})}
                            style={{ whiteSpace: 'nowrap' }}
                          >
                            Generate
                          </button>
                        </div>
                        <small style={{ color: '#666' }}>This will be the student's username for login</small>
                      </div>
                      
                      <div className="form-group">
                        <label>Password *</label>
                        <div style={{ display: 'flex', gap: '10px' }}>
                          <input
                            type="text"
                            value={formData.password}
                            onChange={(e) => setFormData({...formData, password: e.target.value})}
                            required
                            placeholder="Enter password"
                          />
                          <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={() => setFormData({...formData, password: generatePassword()})}
                            style={{ whiteSpace: 'nowrap' }}
                          >
                            Generate
                          </button>
                        </div>
                        <small style={{ color: '#666' }}>Student will use this to login to their portal</small>
                      </div>
                    </div>

                    <div style={{ 
                      padding: '15px', 
                      background: '#fff3cd', 
                      border: '1px solid #ffc107',
                      borderRadius: '4px',
                      marginTop: '10px'
                    }}>
                      <strong>⚠️ Important:</strong> Save these credentials! Share them with the student/parent after registration.
                    </div>
                  </>
                )}

                <div className="form-actions">
                  <button type="submit" className="btn btn-primary">
                    {editingStudent ? 'Update' : 'Create'}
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

        {showCredentials && studentCredentials && (
          <div className="modal-overlay">
            <div className="modal">
              <div className="modal-header">
                <h2>✅ Student Portal Credentials</h2>
                <button className="close-btn" onClick={() => setShowCredentials(false)}>×</button>
              </div>
              
              <div style={{ padding: '20px' }}>
                <div style={{ 
                  background: '#d4edda', 
                  border: '1px solid #28a745',
                  borderRadius: '8px',
                  padding: '20px',
                  marginBottom: '20px'
                }}>
                  <h3 style={{ margin: '0 0 15px 0', color: '#155724' }}>
                    Student: {studentCredentials.studentName}
                  </h3>
                  
                  <div style={{ marginBottom: '15px' }}>
                    <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px', color: '#155724' }}>
                      Admission Number (Username):
                    </label>
                    <div style={{ 
                      background: 'white', 
                      padding: '10px', 
                      borderRadius: '4px',
                      fontSize: '18px',
                      fontFamily: 'monospace',
                      border: '2px solid #28a745'
                    }}>
                      {studentCredentials.admission_number}
                    </div>
                  </div>

                  <div style={{ marginBottom: '15px' }}>
                    <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px', color: '#155724' }}>
                      Password:
                    </label>
                    <div style={{ 
                      background: 'white', 
                      padding: '10px', 
                      borderRadius: '4px',
                      fontSize: '18px',
                      fontFamily: 'monospace',
                      border: '2px solid #28a745'
                    }}>
                      {studentCredentials.password}
                    </div>
                  </div>
                </div>

                <div style={{ 
                  background: '#fff3cd', 
                  border: '1px solid #ffc107',
                  borderRadius: '4px',
                  padding: '15px',
                  marginBottom: '20px'
                }}>
                  <strong>⚠️ Important Instructions:</strong>
                  <ul style={{ marginTop: '10px', paddingLeft: '20px' }}>
                    <li>Save these credentials securely</li>
                    <li>Share them with the student and parent</li>
                    <li>Student can login at the portal with these credentials</li>
                    <li>Password can be reset later if needed</li>
                  </ul>
                </div>

                <div style={{ textAlign: 'center' }}>
                  <button 
                    className="btn btn-primary"
                    onClick={() => {
                      // Copy to clipboard
                      const text = `Student Portal Login\nAdmission Number: ${studentCredentials.admission_number}\nPassword: ${studentCredentials.password}`;
                      navigator.clipboard.writeText(text);
                      alert('Credentials copied to clipboard!');
                    }}
                  >
                    📋 Copy Credentials
                  </button>
                  <button 
                    className="btn btn-secondary"
                    onClick={() => setShowCredentials(false)}
                    style={{ marginLeft: '10px' }}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {showProfileModal && selectedStudent && (
          <div className="modal-overlay">
            <div className="modal" style={{ maxWidth: '800px' }}>
              <div className="modal-header">
                <h2>👤 Student Profile</h2>
                <button className="close-btn" onClick={() => setShowProfileModal(false)}>×</button>
              </div>
              
              <div style={{ padding: '20px' }}>
                {/* Student Header */}
                <div style={{ 
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                  padding: '25px',
                  borderRadius: '8px',
                  marginBottom: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '20px'
                }}>
                  {/* Profile Image */}
                  <div style={{
                    width: '100px',
                    height: '100px',
                    borderRadius: '50%',
                    overflow: 'hidden',
                    border: '4px solid white',
                    flexShrink: 0,
                    background: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    {selectedStudent.photo_url ? (
                      <img 
                        src={selectedStudent.photo_url} 
                        alt={`${selectedStudent.first_name} ${selectedStudent.last_name}`}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover'
                        }}
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.nextSibling.style.display = 'flex';
                        }}
                      />
                    ) : null}
                    <div style={{
                      display: selectedStudent.photo_url ? 'none' : 'flex',
                      width: '100%',
                      height: '100%',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '40px',
                      color: '#667eea',
                      fontWeight: 'bold',
                      background: '#f0f0f0'
                    }}>
                      {selectedStudent.first_name.charAt(0)}{selectedStudent.last_name.charAt(0)}
                    </div>
                  </div>

                  {/* Student Info */}
                  <div style={{ flex: 1 }}>
                    <h2 style={{ margin: '0 0 10px 0', fontSize: '24px' }}>
                      {selectedStudent.first_name} {selectedStudent.last_name}
                    </h2>
                    <div style={{ fontSize: '14px', opacity: 0.9 }}>
                      <span style={{ marginRight: '20px' }}>
                        📚 {selectedStudent.class_name} {selectedStudent.section}
                      </span>
                      <span style={{ marginRight: '20px' }}>
                        🎓 {selectedStudent.grade_level}
                      </span>
                      <span className={`badge badge-${selectedStudent.status}`}>
                        {selectedStudent.status}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Profile Details Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                  {/* Personal Information */}
                  <div className="card" style={{ padding: '15px' }}>
                    <h3 style={{ marginTop: 0, color: '#667eea', fontSize: '16px' }}>
                      📋 Personal Information
                    </h3>
                    <div style={{ fontSize: '13px', lineHeight: '2' }}>
                      <div><strong>Admission Number:</strong> {selectedStudent.admission_number || 'N/A'}</div>
                      <div><strong>Roll Number:</strong> {selectedStudent.roll_number || 'N/A'}</div>
                      <div><strong>Date of Birth:</strong> {selectedStudent.date_of_birth ? new Date(selectedStudent.date_of_birth).toLocaleDateString() : 'N/A'}</div>
                      <div><strong>Gender:</strong> {selectedStudent.gender || 'N/A'}</div>
                      <div><strong>Blood Group:</strong> {selectedStudent.blood_group || 'N/A'}</div>
                      <div><strong>Admission Date:</strong> {selectedStudent.admission_date ? new Date(selectedStudent.admission_date).toLocaleDateString() : 'N/A'}</div>
                    </div>
                  </div>

                  {/* Contact Information */}
                  <div className="card" style={{ padding: '15px' }}>
                    <h3 style={{ marginTop: 0, color: '#667eea', fontSize: '16px' }}>
                      📞 Contact Information
                    </h3>
                    <div style={{ fontSize: '13px', lineHeight: '2' }}>
                      <div><strong>Phone:</strong> {selectedStudent.phone || 'N/A'}</div>
                      <div><strong>Address:</strong> {selectedStudent.address || 'N/A'}</div>
                    </div>
                  </div>

                  {/* Parent Information */}
                  <div className="card" style={{ padding: '15px' }}>
                    <h3 style={{ marginTop: 0, color: '#667eea', fontSize: '16px' }}>
                      👨‍👩‍👧 Parent/Guardian Information
                    </h3>
                    <div style={{ fontSize: '13px', lineHeight: '2' }}>
                      <div><strong>Parent Name:</strong> {selectedStudent.parent_name || 'N/A'}</div>
                      <div><strong>Parent Phone:</strong> {selectedStudent.parent_phone || 'N/A'}</div>
                      <div><strong>Parent Email:</strong> {selectedStudent.parent_email || 'N/A'}</div>
                    </div>
                  </div>

                  {/* Academic Information */}
                  <div className="card" style={{ padding: '15px' }}>
                    <h3 style={{ marginTop: 0, color: '#667eea', fontSize: '16px' }}>
                      🎓 Academic Information
                    </h3>
                    <div style={{ fontSize: '13px', lineHeight: '2' }}>
                      <div><strong>Class:</strong> {selectedStudent.class_name} {selectedStudent.section}</div>
                      <div><strong>Grade Level:</strong> {selectedStudent.grade_level}</div>
                      <div><strong>Status:</strong> 
                        <span className={`badge badge-${selectedStudent.status}`} style={{ marginLeft: '10px' }}>
                          {selectedStudent.status}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div style={{ marginTop: '20px', textAlign: 'center', display: 'flex', gap: '10px', justifyContent: 'center' }}>
                  {(user.role === 'admin' || user.role === 'teacher') && (
                    <button 
                      className="btn btn-primary"
                      onClick={() => {
                        setShowProfileModal(false);
                        handleEdit(selectedStudent);
                      }}
                    >
                      ✏️ Edit Profile
                    </button>
                  )}
                  <button 
                    className="btn btn-secondary"
                    onClick={() => setShowProfileModal(false)}
                  >
                    Close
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

export default Students;
