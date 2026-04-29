import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Common.css';

function SupportingStaff({ user }) {
  const [staff, setStaff] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);
  const [message, setMessage] = useState('');
  const [filters, setFilters] = useState({
    status: 'active',
    department: '',
    search: ''
  });
  const [formData, setFormData] = useState({
    staff_number: '',
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    id_number: '',
    position: '',
    department: '',
    date_of_birth: '',
    gender: '',
    address: '',
    hire_date: '',
    salary: '',
    profile_image: null
  });

  useEffect(() => {
    fetchStaff();
    fetchDepartments();
  }, [filters]);

  const fetchStaff = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      const params = new URLSearchParams();
      if (filters.status) params.append('status', filters.status);
      if (filters.department) params.append('department', filters.department);
      if (filters.search) params.append('search', filters.search);

      const response = await axios.get(`/api/supporting-staff?${params}`, { headers });
      setStaff(response.data);
      setMessage(''); // Clear any previous messages
    } catch (error) {
      console.error('Error fetching staff:', error);
      // Don't show error message on initial load, only log it
      if (staff.length > 0) {
        setMessage('Error loading staff');
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchDepartments = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      const response = await axios.get('/api/supporting-staff/meta/departments', { headers });
      setDepartments(response.data);
    } catch (error) {
      console.error('Error fetching departments:', error);
      // Silently fail - departments dropdown will just show predefined list
    }
  };

  const handleOpenModal = (staffMember = null) => {
    if (staffMember) {
      setEditingStaff(staffMember);
      setFormData({
        staff_number: staffMember.staff_number || '',
        first_name: staffMember.first_name || '',
        last_name: staffMember.last_name || '',
        email: staffMember.email || '',
        phone: staffMember.phone || '',
        id_number: staffMember.id_number || '',
        position: staffMember.position || '',
        department: staffMember.department || '',
        date_of_birth: staffMember.date_of_birth || '',
        gender: staffMember.gender || '',
        address: staffMember.address || '',
        hire_date: staffMember.hire_date || '',
        salary: staffMember.salary || '',
        profile_image: null
      });
    } else {
      setEditingStaff(null);
      resetForm();
    }
    setShowModal(true);
    setMessage('');
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingStaff(null);
    resetForm();
    setMessage('');
  };

  const resetForm = () => {
    setFormData({
      staff_number: '',
      first_name: '',
      last_name: '',
      email: '',
      phone: '',
      id_number: '',
      position: '',
      department: '',
      date_of_birth: '',
      gender: '',
      address: '',
      hire_date: '',
      salary: '',
      profile_image: null
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem('token');
    const formDataToSend = new FormData();

    Object.keys(formData).forEach(key => {
      if (formData[key] !== null && formData[key] !== '') {
        formDataToSend.append(key, formData[key]);
      }
    });

    // Add status for updates
    if (editingStaff) {
      formDataToSend.append('status', editingStaff.status);
    }

    try {
      if (editingStaff) {
        await axios.put(`/api/supporting-staff/${editingStaff.id}`, formDataToSend, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        });
        setMessage('✓ Staff member updated successfully!');
      } else {
        await axios.post('/api/supporting-staff', formDataToSend, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        });
        setMessage('✓ Staff member added successfully!');
      }

      handleCloseModal();
      fetchStaff();
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Error saving staff:', error);
      setMessage(error.response?.data?.error || 'Error saving staff member');
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete ${name}? This action cannot be undone.`)) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`/api/supporting-staff/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setMessage('✓ Staff member deleted successfully!');
      fetchStaff();
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Error deleting staff:', error);
      setMessage('Error deleting staff member');
    }
  };

  const handleStatusChange = async (id, currentStatus) => {
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
    
    try {
      const token = localStorage.getItem('token');
      const staffMember = staff.find(s => s.id === id);
      
      const formDataToSend = new FormData();
      Object.keys(staffMember).forEach(key => {
        if (key !== 'profile_image' && staffMember[key] !== null) {
          formDataToSend.append(key, staffMember[key]);
        }
      });
      formDataToSend.set('status', newStatus);

      await axios.put(`/api/supporting-staff/${id}`, formDataToSend, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });

      setMessage(`✓ Staff status changed to ${newStatus}!`);
      fetchStaff();
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Error updating status:', error);
      setMessage('Error updating staff status');
    }
  };

  if (loading) {
    return <div className="loading">Loading supporting staff...</div>;
  }

  return (
    <div className="main-content">
      <div className="container">
        <div className="page-header">
          <h1>👥 Supporting Staff Management</h1>
          <button className="btn btn-primary" onClick={() => handleOpenModal()}>
            Add New Staff
          </button>
        </div>

        {message && (
          <div className={`alert ${message.includes('Error') ? 'alert-error' : 'alert-success'}`}>
            {message}
          </div>
        )}

        {/* Filters */}
        <div className="card" style={{ maxWidth: '1100px', margin: '0 auto 15px', padding: '15px' }}>
          <h3 style={{ fontSize: '14px', marginBottom: '10px' }}>Filters</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label style={{ fontSize: '12px', marginBottom: '4px' }}>Status</label>
              <select
                value={filters.status}
                onChange={(e) => setFilters({...filters, status: e.target.value})}
                style={{ fontSize: '12px', padding: '6px 10px' }}
              >
                <option value="">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label style={{ fontSize: '12px', marginBottom: '4px' }}>Department</label>
              <select
                value={filters.department}
                onChange={(e) => setFilters({...filters, department: e.target.value})}
                style={{ fontSize: '12px', padding: '6px 10px' }}
              >
                <option value="">All Departments</option>
                <option value="Security">Security</option>
                <option value="Maintenance">Maintenance</option>
                <option value="Cleaning">Cleaning</option>
                <option value="Transport">Transport</option>
                <option value="Catering">Catering</option>
                <option value="Gardening">Gardening</option>
                <option value="Library">Library</option>
                <option value="Laboratory">Laboratory</option>
                <option value="Administration">Administration</option>
                <option value="Health">Health</option>
                <option value="ICT Support">ICT Support</option>
                <option value="Sports">Sports</option>
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label style={{ fontSize: '12px', marginBottom: '4px' }}>Search</label>
              <input
                type="text"
                placeholder="Name, staff number, position..."
                value={filters.search}
                onChange={(e) => setFilters({...filters, search: e.target.value})}
                style={{ fontSize: '12px', padding: '6px 10px' }}
              />
            </div>
          </div>
        </div>

        {/* Staff List */}
        <div className="card" style={{ maxWidth: '1100px', margin: '0 auto', padding: '15px' }}>
          <h3 style={{ fontSize: '16px', marginBottom: '12px' }}>
            Staff Members ({staff.length})
          </h3>

          {staff.length === 0 ? (
            <p className="no-data">No supporting staff found. Click "Add New Staff" to add one.</p>
          ) : (
            <div className="table-responsive">
              <table style={{ fontSize: '13px' }}>
                <thead>
                  <tr>
                    <th style={{ padding: '8px 10px', fontSize: '12px' }}>Photo</th>
                    <th style={{ padding: '8px 10px', fontSize: '12px' }}>Staff No.</th>
                    <th style={{ padding: '8px 10px', fontSize: '12px' }}>Name</th>
                    <th style={{ padding: '8px 10px', fontSize: '12px' }}>Position</th>
                    <th style={{ padding: '8px 10px', fontSize: '12px' }}>Department</th>
                    <th style={{ padding: '8px 10px', fontSize: '12px' }}>Phone</th>
                    <th style={{ padding: '8px 10px', fontSize: '12px' }}>Email</th>
                    <th style={{ padding: '8px 10px', fontSize: '12px' }}>Status</th>
                    <th style={{ padding: '8px 10px', fontSize: '12px' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {staff.map(member => (
                    <tr key={member.id}>
                      <td style={{ padding: '6px 10px' }}>
                        {member.profile_image ? (
                          <img
                            src={`/uploads/staff/${member.profile_image}`}
                            alt={`${member.first_name} ${member.last_name}`}
                            style={{
                              width: '40px',
                              height: '40px',
                              borderRadius: '50%',
                              objectFit: 'cover'
                            }}
                          />
                        ) : (
                          <div style={{
                            width: '40px',
                            height: '40px',
                            borderRadius: '50%',
                            background: '#667eea',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'white',
                            fontSize: '16px',
                            fontWeight: 'bold'
                          }}>
                            {member.first_name.charAt(0)}{member.last_name.charAt(0)}
                          </div>
                        )}
                      </td>
                      <td style={{ padding: '6px 10px', fontSize: '12px' }}>
                        <strong style={{ color: '#667eea' }}>{member.staff_number}</strong>
                      </td>
                      <td style={{ padding: '6px 10px', fontSize: '12px' }}>
                        {member.first_name} {member.last_name}
                      </td>
                      <td style={{ padding: '6px 10px', fontSize: '12px' }}>{member.position}</td>
                      <td style={{ padding: '6px 10px', fontSize: '12px' }}>{member.department || '-'}</td>
                      <td style={{ padding: '6px 10px', fontSize: '12px' }}>{member.phone || '-'}</td>
                      <td style={{ padding: '6px 10px', fontSize: '12px' }}>{member.email || '-'}</td>
                      <td style={{ padding: '6px 10px', fontSize: '12px' }}>
                        <span className={`badge ${member.status === 'active' ? 'badge-active' : 'badge-inactive'}`}
                          style={{ fontSize: '11px', padding: '3px 8px' }}>
                          {member.status}
                        </span>
                      </td>
                      <td style={{ padding: '6px 10px' }}>
                        <button
                          className="btn btn-sm btn-primary"
                          onClick={() => handleOpenModal(member)}
                          style={{ marginRight: '5px', fontSize: '11px', padding: '4px 8px' }}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-sm btn-secondary"
                          onClick={() => handleStatusChange(member.id, member.status)}
                          style={{ marginRight: '5px', fontSize: '11px', padding: '4px 8px' }}
                        >
                          {member.status === 'active' ? 'Deactivate' : 'Activate'}
                        </button>
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => handleDelete(member.id, `${member.first_name} ${member.last_name}`)}
                          style={{ fontSize: '11px', padding: '4px 8px' }}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Add/Edit Modal */}
        {showModal && (
          <div className="modal-overlay">
            <div className="modal" style={{ maxWidth: '700px', maxHeight: '90vh', overflowY: 'auto' }}>
              <div className="modal-header" style={{ padding: '12px 15px' }}>
                <h2 style={{ fontSize: '16px', margin: 0 }}>
                  {editingStaff ? 'Edit Staff Member' : 'Add New Staff Member'}
                </h2>
                <button className="close-btn" onClick={handleCloseModal}>×</button>
              </div>

              <form onSubmit={handleSubmit} style={{ padding: '15px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div className="form-group" style={{ marginBottom: '12px' }}>
                    <label style={{ fontSize: '13px', marginBottom: '5px' }}>Staff Number *</label>
                    <input
                      type="text"
                      value={formData.staff_number}
                      onChange={(e) => setFormData({...formData, staff_number: e.target.value})}
                      required
                      style={{ fontSize: '12px', padding: '6px 10px' }}
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: '12px' }}>
                    <label style={{ fontSize: '13px', marginBottom: '5px' }}>Position *</label>
                    <input
                      type="text"
                      value={formData.position}
                      onChange={(e) => setFormData({...formData, position: e.target.value})}
                      required
                      placeholder="e.g., Security Guard, Cleaner, Driver"
                      style={{ fontSize: '12px', padding: '6px 10px' }}
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: '12px' }}>
                    <label style={{ fontSize: '13px', marginBottom: '5px' }}>First Name *</label>
                    <input
                      type="text"
                      value={formData.first_name}
                      onChange={(e) => setFormData({...formData, first_name: e.target.value})}
                      required
                      style={{ fontSize: '12px', padding: '6px 10px' }}
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: '12px' }}>
                    <label style={{ fontSize: '13px', marginBottom: '5px' }}>Last Name *</label>
                    <input
                      type="text"
                      value={formData.last_name}
                      onChange={(e) => setFormData({...formData, last_name: e.target.value})}
                      required
                      style={{ fontSize: '12px', padding: '6px 10px' }}
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: '12px' }}>
                    <label style={{ fontSize: '13px', marginBottom: '5px' }}>Email</label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      style={{ fontSize: '12px', padding: '6px 10px' }}
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: '12px' }}>
                    <label style={{ fontSize: '13px', marginBottom: '5px' }}>Phone</label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      style={{ fontSize: '12px', padding: '6px 10px' }}
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: '12px' }}>
                    <label style={{ fontSize: '13px', marginBottom: '5px' }}>ID Number</label>
                    <input
                      type="text"
                      value={formData.id_number}
                      onChange={(e) => setFormData({...formData, id_number: e.target.value})}
                      style={{ fontSize: '12px', padding: '6px 10px' }}
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: '12px' }}>
                    <label style={{ fontSize: '13px', marginBottom: '5px' }}>Department</label>
                    <select
                      value={formData.department}
                      onChange={(e) => setFormData({...formData, department: e.target.value})}
                      style={{ fontSize: '12px', padding: '6px 10px' }}
                    >
                      <option value="">Select Department</option>
                      <option value="Security">Security</option>
                      <option value="Maintenance">Maintenance</option>
                      <option value="Cleaning">Cleaning</option>
                      <option value="Transport">Transport</option>
                      <option value="Catering">Catering</option>
                      <option value="Gardening">Gardening</option>
                      <option value="Library">Library</option>
                      <option value="Laboratory">Laboratory</option>
                      <option value="Administration">Administration</option>
                      <option value="Health">Health</option>
                      <option value="ICT Support">ICT Support</option>
                      <option value="Sports">Sports</option>
                    </select>
                  </div>

                  <div className="form-group" style={{ marginBottom: '12px' }}>
                    <label style={{ fontSize: '13px', marginBottom: '5px' }}>Gender</label>
                    <select
                      value={formData.gender}
                      onChange={(e) => setFormData({...formData, gender: e.target.value})}
                      style={{ fontSize: '12px', padding: '6px 10px' }}
                    >
                      <option value="">Select Gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div className="form-group" style={{ marginBottom: '12px' }}>
                    <label style={{ fontSize: '13px', marginBottom: '5px' }}>Date of Birth</label>
                    <input
                      type="date"
                      value={formData.date_of_birth}
                      onChange={(e) => setFormData({...formData, date_of_birth: e.target.value})}
                      style={{ fontSize: '12px', padding: '6px 10px' }}
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: '12px' }}>
                    <label style={{ fontSize: '13px', marginBottom: '5px' }}>Hire Date *</label>
                    <input
                      type="date"
                      value={formData.hire_date}
                      onChange={(e) => setFormData({...formData, hire_date: e.target.value})}
                      required
                      style={{ fontSize: '12px', padding: '6px 10px' }}
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: '12px' }}>
                    <label style={{ fontSize: '13px', marginBottom: '5px' }}>Salary (KSh)</label>
                    <input
                      type="number"
                      value={formData.salary}
                      onChange={(e) => setFormData({...formData, salary: e.target.value})}
                      placeholder="Monthly salary"
                      style={{ fontSize: '12px', padding: '6px 10px' }}
                    />
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: '12px' }}>
                  <label style={{ fontSize: '13px', marginBottom: '5px' }}>Address</label>
                  <textarea
                    value={formData.address}
                    onChange={(e) => setFormData({...formData, address: e.target.value})}
                    rows="2"
                    style={{ fontSize: '12px', padding: '6px 10px' }}
                  />
                </div>

                <div className="form-group" style={{ marginBottom: '12px' }}>
                  <label style={{ fontSize: '13px', marginBottom: '5px' }}>Profile Image</label>
                  <input
                    type="file"
                    accept="image/jpeg,image/jpg,image/png"
                    onChange={(e) => setFormData({...formData, profile_image: e.target.files[0]})}
                    style={{ fontSize: '12px' }}
                  />
                  <small style={{ fontSize: '11px' }}>Accepted: JPG, JPEG, PNG (Max 5MB)</small>
                </div>

                <div className="form-actions" style={{ marginTop: '15px', gap: '8px' }}>
                  <button type="submit" className="btn btn-primary" style={{ fontSize: '13px', padding: '8px 16px' }}>
                    {editingStaff ? 'Update Staff' : 'Add Staff'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handleCloseModal}
                    style={{ fontSize: '13px', padding: '8px 16px' }}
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

export default SupportingStaff;
