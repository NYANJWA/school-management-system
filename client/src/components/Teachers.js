import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Common.css';

function Teachers({ user }) {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [editingTeacher, setEditingTeacher] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    gender: '',
    status: '',
    subject_specialization: ''
  });
  const [showCredentials, setShowCredentials] = useState(false);
  const [teacherCredentials, setTeacherCredentials] = useState(null);
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    date_of_birth: '',
    gender: '',
    address: '',
    phone: '',
    email: '',
    qualification: '',
    experience_years: '',
    joining_date: '',
    subject_specialization: '',
    salary: '',
    status: 'active'
  });

  useEffect(() => {
    fetchTeachers();
  }, []);

  const fetchTeachers = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/teachers', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTeachers(response.data);
    } catch (error) {
      console.error('Error fetching teachers:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');

    try {
      if (editingTeacher) {
        await axios.put(`/api/teachers/${editingTeacher.id}`, formData, {
          headers: { Authorization: `Bearer ${token}` }
        });
        alert('Teacher updated successfully');
        fetchTeachers();
        setShowModal(false);
        resetForm();
      } else {
        const response = await axios.post('/api/teachers', formData, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        // Close the form modal first
        setShowModal(false);
        resetForm();
        
        // Then show credentials modal to admin (stays open until manually closed)
        if (response.data.loginCredentials) {
          setTeacherCredentials({
            teacherName: `${formData.first_name} ${formData.last_name}`,
            ...response.data.loginCredentials
          });
          setShowCredentials(true);
        }
        
        // Refresh the teachers list
        fetchTeachers();
      }
    } catch (error) {
      console.error('Error saving teacher:', error);
      alert(error.response?.data?.error || 'Error saving teacher');
    }
  };

  const handleEdit = (teacher) => {
    setEditingTeacher(teacher);
    setFormData(teacher);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this teacher?')) return;

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`/api/teachers/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchTeachers();
    } catch (error) {
      console.error('Error deleting teacher:', error);
      alert('Error deleting teacher');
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
      email: '',
      qualification: '',
      experience_years: '',
      joining_date: '',
      subject_specialization: '',
      salary: '',
      status: 'active'
    });
    setEditingTeacher(null);
  };

  const filteredTeachers = teachers.filter(teacher => {
    // Text search filter
    const matchesSearch = 
      teacher.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      teacher.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      teacher.subject_specialization?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      teacher.teaching_number?.toLowerCase().includes(searchTerm.toLowerCase());
    
    // Gender filter
    const matchesGender = !filters.gender || teacher.gender === filters.gender;
    
    // Status filter
    const matchesStatus = !filters.status || teacher.status === filters.status;
    
    // Subject specialization filter
    const matchesSubject = !filters.subject_specialization || 
      teacher.subject_specialization?.toLowerCase().includes(filters.subject_specialization.toLowerCase());
    
    return matchesSearch && matchesGender && matchesStatus && matchesSubject;
  });

  const handleViewProfile = (teacher) => {
    setSelectedTeacher(teacher);
    setShowProfileModal(true);
    // Fetch teacher's subjects
    fetchTeacherSubjects(teacher.id);
  };

  const [teacherSubjects, setTeacherSubjects] = useState([]);
  const [loadingSubjects, setLoadingSubjects] = useState(false);

  const fetchTeacherSubjects = async (teacherId) => {
    setLoadingSubjects(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`/api/teachers/${teacherId}/subjects`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTeacherSubjects(response.data);
    } catch (error) {
      console.error('Error fetching teacher subjects:', error);
      setTeacherSubjects([]);
    } finally {
      setLoadingSubjects(false);
    }
  };

  const getUniqueSubjects = () => {
    const subjects = [...new Set(teachers.map(t => t.subject_specialization).filter(Boolean))];
    return subjects.sort();
  };

  const clearFilters = () => {
    setFilters({
      gender: '',
      status: '',
      subject_specialization: ''
    });
    setSearchTerm('');
  };

  if (loading) {
    return <div className="loading">Loading teachers...</div>;
  }

  return (
    <div className="main-content">
      <div className="container">
        <div className="page-header">
          <h1>Teachers Management</h1>
          {user.role === 'admin' && (
            <button 
              className="btn btn-primary"
              onClick={() => {
                resetForm();
                setShowModal(true);
              }}
            >
              Add Teacher
            </button>
          )}
        </div>

        <div className="search-bar">
          <input
            type="text"
            placeholder="Search by name, teaching number, or subject..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ flex: 1 }}
          />
        </div>

        <div className="card">
          <h3>🔍 Filter Teachers</h3>
          <div className="form-row" style={{ marginBottom: '15px' }}>
            <div className="form-group">
              <label>Subject Specialization</label>
              <select
                value={filters.subject_specialization}
                onChange={(e) => setFilters({...filters, subject_specialization: e.target.value})}
              >
                <option value="">All Subjects</option>
                {getUniqueSubjects().map(subject => (
                  <option key={subject} value={subject}>{subject}</option>
                ))}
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
            Showing <strong>{filteredTeachers.length}</strong> of <strong>{teachers.length}</strong> teachers
          </div>
        </div>

        <div className="card">
          <table>
            <thead>
              <tr>
                <th>Teaching Number</th>
                <th>Name</th>
                <th>Subject</th>
                <th>Qualification</th>
                <th>Experience</th>
                <th>Phone</th>
                <th>Status</th>
                {user.role === 'admin' && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filteredTeachers.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '30px', color: '#999' }}>
                    No teachers found matching your filters
                  </td>
                </tr>
              ) : (
                filteredTeachers.map(teacher => (
                  <tr 
                    key={teacher.id}
                    style={{ cursor: 'pointer' }}
                    onClick={() => handleViewProfile(teacher)}
                  >
                    <td>
                      <strong style={{ color: '#667eea' }}>
                        {teacher.teaching_number || 'N/A'}
                      </strong>
                    </td>
                    <td>{teacher.first_name} {teacher.last_name}</td>
                    <td>{teacher.subject_specialization}</td>
                    <td>{teacher.qualification}</td>
                    <td>{teacher.experience_years} years</td>
                    <td>{teacher.phone}</td>
                    <td>
                      <span className={`badge badge-${teacher.status}`}>
                        {teacher.status}
                      </span>
                    </td>
                    {user.role === 'admin' && (
                      <td onClick={(e) => e.stopPropagation()}>
                        <button 
                          className="btn btn-sm btn-secondary"
                          onClick={() => handleEdit(teacher)}
                        >
                          Edit
                        </button>
                        <button 
                          className="btn btn-sm btn-danger"
                          onClick={() => handleDelete(teacher.id)}
                          style={{ marginLeft: '5px' }}
                        >
                          Delete
                        </button>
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
                <h2>{editingTeacher ? 'Edit Teacher' : 'Add Teacher'}</h2>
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
                    <label>Phone *</label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      required
                    />
                  </div>
                  
                  <div className="form-group">
                    <label>Email</label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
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
                    <label>Qualification</label>
                    <input
                      type="text"
                      value={formData.qualification}
                      onChange={(e) => setFormData({...formData, qualification: e.target.value})}
                    />
                  </div>
                  
                  <div className="form-group">
                    <label>Subject Specialization</label>
                    <input
                      type="text"
                      value={formData.subject_specialization}
                      onChange={(e) => setFormData({...formData, subject_specialization: e.target.value})}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Experience (Years)</label>
                    <input
                      type="number"
                      value={formData.experience_years}
                      onChange={(e) => setFormData({...formData, experience_years: e.target.value})}
                    />
                  </div>
                  
                  <div className="form-group">
                    <label>Joining Date</label>
                    <input
                      type="date"
                      value={formData.joining_date}
                      onChange={(e) => setFormData({...formData, joining_date: e.target.value})}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Salary</label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.salary}
                      onChange={(e) => setFormData({...formData, salary: e.target.value})}
                    />
                  </div>
                  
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

                <div className="form-actions">
                  <button type="submit" className="btn btn-primary">
                    {editingTeacher ? 'Update' : 'Create'}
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

        {/* Teacher Profile Modal */}
        {showProfileModal && selectedTeacher && (
          <div className="modal-overlay">
            <div className="modal" style={{ maxWidth: '800px' }}>
              <div className="modal-header">
                <h2>👨‍🏫 Teacher Profile</h2>
                <button className="close-btn" onClick={() => setShowProfileModal(false)}>×</button>
              </div>
              
              <div style={{ padding: '20px' }}>
                {/* Teacher Header */}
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
                    {selectedTeacher.profile_image ? (
                      <img 
                        src={selectedTeacher.profile_image} 
                        alt={`${selectedTeacher.first_name} ${selectedTeacher.last_name}`}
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
                      display: selectedTeacher.profile_image ? 'none' : 'flex',
                      width: '100%',
                      height: '100%',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '40px',
                      color: '#667eea',
                      fontWeight: 'bold',
                      background: '#f0f0f0'
                    }}>
                      {selectedTeacher.first_name.charAt(0)}{selectedTeacher.last_name.charAt(0)}
                    </div>
                  </div>

                  {/* Teacher Info */}
                  <div style={{ flex: 1 }}>
                    <h2 style={{ margin: '0 0 10px 0', fontSize: '24px' }}>
                      {selectedTeacher.first_name} {selectedTeacher.last_name}
                    </h2>
                    <div style={{ fontSize: '14px', opacity: 0.9 }}>
                      <span style={{ marginRight: '20px' }}>
                        📚 {selectedTeacher.subject_specialization || 'No specialization'}
                      </span>
                      <span style={{ marginRight: '20px' }}>
                        🎓 {selectedTeacher.qualification || 'N/A'}
                      </span>
                      <span className={`badge badge-${selectedTeacher.status}`}>
                        {selectedTeacher.status}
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
                      <div><strong>Teaching Number:</strong> {selectedTeacher.teaching_number || 'N/A'}</div>
                      <div><strong>Date of Birth:</strong> {selectedTeacher.date_of_birth ? new Date(selectedTeacher.date_of_birth).toLocaleDateString() : 'N/A'}</div>
                      <div><strong>Gender:</strong> {selectedTeacher.gender || 'N/A'}</div>
                      <div><strong>Joining Date:</strong> {selectedTeacher.joining_date ? new Date(selectedTeacher.joining_date).toLocaleDateString() : 'N/A'}</div>
                    </div>
                  </div>

                  {/* Contact Information */}
                  <div className="card" style={{ padding: '15px' }}>
                    <h3 style={{ marginTop: 0, color: '#667eea', fontSize: '16px' }}>
                      📞 Contact Information
                    </h3>
                    <div style={{ fontSize: '13px', lineHeight: '2' }}>
                      <div><strong>Phone:</strong> {selectedTeacher.phone || 'N/A'}</div>
                      <div><strong>Email:</strong> {selectedTeacher.email || 'N/A'}</div>
                      <div><strong>Address:</strong> {selectedTeacher.address || 'N/A'}</div>
                    </div>
                  </div>

                  {/* Professional Information */}
                  <div className="card" style={{ padding: '15px' }}>
                    <h3 style={{ marginTop: 0, color: '#667eea', fontSize: '16px' }}>
                      🎓 Professional Information
                    </h3>
                    <div style={{ fontSize: '13px', lineHeight: '2' }}>
                      <div><strong>Qualification:</strong> {selectedTeacher.qualification || 'N/A'}</div>
                      <div><strong>Subject Specialization:</strong> {selectedTeacher.subject_specialization || 'N/A'}</div>
                      <div><strong>Experience:</strong> {selectedTeacher.experience_years ? `${selectedTeacher.experience_years} years` : 'N/A'}</div>
                    </div>
                  </div>

                  {/* Employment Information */}
                  <div className="card" style={{ padding: '15px' }}>
                    <h3 style={{ marginTop: 0, color: '#667eea', fontSize: '16px' }}>
                      💼 Employment Information
                    </h3>
                    <div style={{ fontSize: '13px', lineHeight: '2' }}>
                      <div><strong>Status:</strong> 
                        <span className={`badge badge-${selectedTeacher.status}`} style={{ marginLeft: '10px' }}>
                          {selectedTeacher.status}
                        </span>
                      </div>
                      <div><strong>Salary:</strong> {selectedTeacher.salary ? `KES ${parseFloat(selectedTeacher.salary).toLocaleString()}` : 'N/A'}</div>
                      <div><strong>Joining Date:</strong> {selectedTeacher.joining_date ? new Date(selectedTeacher.joining_date).toLocaleDateString() : 'N/A'}</div>
                    </div>
                  </div>
                </div>

                {/* Teaching Assignments Section */}
                <div className="card" style={{ padding: '15px', marginTop: '20px' }}>
                  <h3 style={{ marginTop: 0, color: '#667eea', fontSize: '16px', marginBottom: '15px' }}>
                    📚 Teaching Assignments
                  </h3>
                  {loadingSubjects ? (
                    <div style={{ textAlign: 'center', padding: '20px', color: '#666' }}>
                      Loading subjects...
                    </div>
                  ) : teacherSubjects.length === 0 ? (
                    <div style={{ 
                      textAlign: 'center', 
                      padding: '30px', 
                      backgroundColor: '#f8f9fa',
                      borderRadius: '8px',
                      color: '#666'
                    }}>
                      <p style={{ margin: 0, fontSize: '14px' }}>
                        📋 No subjects assigned yet
                      </p>
                      <p style={{ margin: '10px 0 0 0', fontSize: '12px' }}>
                        This teacher has not been assigned to any subjects or classes yet.
                      </p>
                    </div>
                  ) : (
                    <div style={{ 
                      display: 'grid', 
                      gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', 
                      gap: '15px' 
                    }}>
                      {teacherSubjects.map((assignment, index) => (
                        <div 
                          key={`${assignment.class_id}-${assignment.subject_id}`}
                          style={{
                            padding: '15px',
                            backgroundColor: '#f8f9fa',
                            borderRadius: '8px',
                            border: '2px solid #e9ecef',
                            transition: 'all 0.2s',
                            cursor: 'default'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.borderColor = '#667eea';
                            e.currentTarget.style.backgroundColor = '#f0f4ff';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.borderColor = '#e9ecef';
                            e.currentTarget.style.backgroundColor = '#f8f9fa';
                          }}
                        >
                          <div style={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            justifyContent: 'space-between',
                            marginBottom: '10px'
                          }}>
                            <span style={{ 
                              fontSize: '12px', 
                              fontWeight: 'bold',
                              color: '#667eea',
                              backgroundColor: '#e0e7ff',
                              padding: '4px 8px',
                              borderRadius: '4px'
                            }}>
                              {assignment.subject_code}
                            </span>
                            <span style={{ 
                              fontSize: '11px', 
                              color: '#666',
                              backgroundColor: '#fff',
                              padding: '3px 6px',
                              borderRadius: '3px',
                              border: '1px solid #ddd'
                            }}>
                              {assignment.periods_per_week} periods/week
                            </span>
                          </div>
                          <div style={{ 
                            fontSize: '14px', 
                            fontWeight: 'bold',
                            color: '#333',
                            marginBottom: '8px'
                          }}>
                            {assignment.subject_name}
                          </div>
                          <div style={{ 
                            fontSize: '13px', 
                            color: '#666',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '5px'
                          }}>
                            <span>🏫</span>
                            <span>
                              {assignment.class_name} {assignment.class_section}
                            </span>
                            <span style={{ 
                              fontSize: '11px',
                              color: '#999',
                              marginLeft: '5px'
                            }}>
                              ({assignment.grade_level})
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  {teacherSubjects.length > 0 && (
                    <div style={{ 
                      marginTop: '15px', 
                      padding: '12px',
                      backgroundColor: '#e8f5e9',
                      borderRadius: '6px',
                      fontSize: '13px',
                      color: '#2e7d32'
                    }}>
                      <strong>Total:</strong> Teaching {teacherSubjects.length} subject{teacherSubjects.length !== 1 ? 's' : ''} across {new Set(teacherSubjects.map(s => s.class_id)).size} class{new Set(teacherSubjects.map(s => s.class_id)).size !== 1 ? 'es' : ''}
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div style={{ marginTop: '20px', textAlign: 'center', display: 'flex', gap: '10px', justifyContent: 'center' }}>
                  {user.role === 'admin' && (
                    <button 
                      className="btn btn-primary"
                      onClick={() => {
                        setShowProfileModal(false);
                        handleEdit(selectedTeacher);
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

        {/* Credentials Modal - Stays open until manually closed */}
        {showCredentials && teacherCredentials && (
          <div className="modal-overlay" style={{ zIndex: 9999 }}>
            <div className="modal" style={{ maxWidth: '600px', animation: 'slideDown 0.3s ease-out' }}>
              <div className="modal-header" style={{ backgroundColor: '#28a745', color: 'white' }}>
                <h2 style={{ margin: 0 }}>✅ Teacher Account Created Successfully!</h2>
              </div>
              <div className="modal-body">
                <div style={{
                  padding: '25px',
                  backgroundColor: '#d4edda',
                  border: '3px solid #28a745',
                  borderRadius: '10px',
                  marginBottom: '20px',
                  boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                }}>
                  <h3 style={{ 
                    margin: '0 0 20px 0', 
                    color: '#155724',
                    fontSize: '20px',
                    textAlign: 'center',
                    borderBottom: '2px solid #28a745',
                    paddingBottom: '10px'
                  }}>
                    👤 Teacher: {teacherCredentials.teacherName}
                  </h3>
                  
                  <div style={{ marginBottom: '20px' }}>
                    <label style={{
                      display: 'block',
                      fontWeight: 'bold',
                      marginBottom: '8px',
                      color: '#155724',
                      fontSize: '16px'
                    }}>
                      🔑 Teaching Number (Username):
                    </label>
                    <div style={{
                      padding: '15px',
                      backgroundColor: 'white',
                      borderRadius: '8px',
                      fontSize: '22px',
                      fontWeight: 'bold',
                      fontFamily: 'monospace',
                      border: '3px solid #28a745',
                      textAlign: 'center',
                      letterSpacing: '1px',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                    }}>
                      {teacherCredentials.teachingNumber}
                    </div>
                  </div>

                  <div style={{ marginBottom: '20px' }}>
                    <label style={{
                      display: 'block',
                      fontWeight: 'bold',
                      marginBottom: '8px',
                      color: '#155724',
                      fontSize: '16px'
                    }}>
                      🔐 Password:
                    </label>
                    <div style={{
                      padding: '15px',
                      backgroundColor: 'white',
                      borderRadius: '8px',
                      fontSize: '22px',
                      fontWeight: 'bold',
                      fontFamily: 'monospace',
                      border: '3px solid #28a745',
                      textAlign: 'center',
                      letterSpacing: '1px',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                    }}>
                      {teacherCredentials.password}
                    </div>
                  </div>

                  <div style={{
                    padding: '20px',
                    backgroundColor: '#fff3cd',
                    border: '2px solid #ffc107',
                    borderRadius: '8px',
                    marginTop: '20px'
                  }}>
                    <p style={{ 
                      margin: '0 0 12px 0', 
                      fontWeight: 'bold', 
                      color: '#856404',
                      fontSize: '16px'
                    }}>
                      ⚠️ IMPORTANT INSTRUCTIONS:
                    </p>
                    <ul style={{ 
                      margin: '0', 
                      paddingLeft: '25px', 
                      color: '#856404',
                      fontSize: '14px',
                      lineHeight: '1.8'
                    }}>
                      <li><strong>Save these credentials immediately</strong></li>
                      <li>Share them securely with the teacher</li>
                      <li>Teacher should use <strong>Teaching Number</strong> as username</li>
                      <li>Teacher should change password after first login</li>
                      <li><strong style={{ color: '#d9534f' }}>These credentials will NOT be shown again!</strong></li>
                    </ul>
                  </div>
                </div>

                <div className="form-actions" style={{ gap: '10px', display: 'flex' }}>
                  <button
                    className="btn btn-success"
                    style={{ 
                      flex: 1,
                      padding: '12px',
                      fontSize: '16px',
                      fontWeight: 'bold'
                    }}
                    onClick={() => {
                      // Copy to clipboard
                      const text = `Teacher Portal Login\nTeaching Number: ${teacherCredentials.teachingNumber}\nPassword: ${teacherCredentials.password}`;
                      navigator.clipboard.writeText(text);
                      alert('✅ Credentials copied to clipboard!');
                    }}
                  >
                    📋 Copy Credentials
                  </button>
                  <button
                    className="btn btn-primary"
                    style={{ 
                      flex: 1,
                      padding: '12px',
                      fontSize: '16px',
                      fontWeight: 'bold'
                    }}
                    onClick={() => {
                      setShowCredentials(false);
                      setTeacherCredentials(null);
                    }}
                  >
                    ✓ I Have Saved the Credentials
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

export default Teachers;
