import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import './Common.css';

function Classes({ user }) {
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingClass, setEditingClass] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    section: '',
    grade_level: '',
    class_teacher_id: '',
    academic_year: new Date().getFullYear().toString()
  });

  useEffect(() => {
    fetchClasses();
    fetchTeachers();
  }, []);

  const fetchClasses = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/classes', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setClasses(response.data);
    } catch (error) {
      console.error('Error fetching classes:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTeachers = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/teachers', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTeachers(response.data);
    } catch (error) {
      console.error('Error fetching teachers:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');

    try {
      if (editingClass) {
        await axios.put(`/api/classes/${editingClass.id}`, formData, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        await axios.post('/api/classes', formData, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }
      
      fetchClasses();
      setShowModal(false);
      resetForm();
    } catch (error) {
      console.error('Error saving class:', error);
      alert('Error saving class');
    }
  };

  const handleEdit = (cls) => {
    setEditingClass(cls);
    setFormData({
      name: cls.name,
      section: cls.section || '',
      grade_level: cls.grade_level,
      class_teacher_id: cls.class_teacher_id || '',
      academic_year: cls.academic_year || new Date().getFullYear().toString()
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this class?')) return;

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`/api/classes/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchClasses();
    } catch (error) {
      console.error('Error deleting class:', error);
      alert('Error deleting class');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      section: '',
      grade_level: '',
      class_teacher_id: '',
      academic_year: new Date().getFullYear().toString()
    });
    setEditingClass(null);
  };

  const handleDownloadNominalList = async (classId, className, section) => {
    try {
      const token = localStorage.getItem('token');
      console.log('Fetching nominal list data for class:', classId);
      
      const response = await axios.get(`/api/nominal-list/class/${classId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = response.data;
      console.log('Data received:', data);

      // Generate PDF
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.width;
      
      // Header
      doc.setFontSize(20);
      doc.setFont('helvetica', 'bold');
      doc.text('SCHOOL MANAGEMENT SYSTEM', pageWidth / 2, 20, { align: 'center' });
      
      doc.setFontSize(16);
      doc.text('CLASS NOMINAL LIST', pageWidth / 2, 30, { align: 'center' });
      
      // Class Information
      doc.setFontSize(12);
      doc.setFont('helvetica', 'normal');
      doc.text(`Class: ${data.classInfo.name} ${data.classInfo.section || ''}`, pageWidth / 2, 40, { align: 'center' });
      doc.text(`Grade Level: ${data.classInfo.grade_level}`, pageWidth / 2, 47, { align: 'center' });
      doc.text(`Academic Year: ${data.classInfo.academic_year}`, pageWidth / 2, 54, { align: 'center' });
      doc.text(`Total Students: ${data.totalStudents}`, pageWidth / 2, 61, { align: 'center' });
      
      // Generation date
      doc.setFontSize(10);
      const genDate = new Date(data.generatedAt).toLocaleString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
      doc.text(`Generated on: ${genDate}`, pageWidth - 15, 70, { align: 'right' });
      
      // Table
      const tableData = data.students.map(student => [
        student.no,
        student.admission_number,
        student.full_name,
        student.roll_number,
        student.gender,
        student.parent_name
      ]);
      
      autoTable(doc, {
        startY: 75,
        head: [['No.', 'Adm. No.', 'Student Name', 'Roll', 'Gender', 'Parent Name']],
        body: tableData,
        theme: 'grid',
        headStyles: {
          fillColor: [102, 126, 234],
          textColor: 255,
          fontStyle: 'bold',
          fontSize: 10
        },
        bodyStyles: {
          fontSize: 9,
          cellPadding: 3
        },
        columnStyles: {
          0: { cellWidth: 12, halign: 'center' },
          1: { cellWidth: 35, halign: 'left' },
          2: { cellWidth: 50, halign: 'left' },
          3: { cellWidth: 15, halign: 'center' },
          4: { cellWidth: 20, halign: 'center' },
          5: { cellWidth: 45, halign: 'left' }
        },
        styles: {
          overflow: 'linebreak',
          cellWidth: 'wrap'
        },
        margin: { left: 15, right: 15 },
        didDrawPage: function (data) {
          // This will be called after each page is drawn
        }
      });
      
      // Footer with signatures - get finalY from autoTable
      let finalY = doc.lastAutoTable ? doc.lastAutoTable.finalY : 200;
      if (!finalY || finalY < 100) {
        finalY = 200; // Default position if table is empty
      }
      finalY += 20;
      doc.setFontSize(10);
      doc.text('_________________________', 20, finalY);
      doc.text('Class Teacher Signature', 20, finalY + 7);
      doc.text('_________________________', pageWidth - 70, finalY);
      doc.text('Head Teacher Signature', pageWidth - 70, finalY + 7);
      
      // Page numbers
      const pageCount = doc.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.text(`Page ${i} of ${pageCount}`, pageWidth / 2, doc.internal.pageSize.height - 10, { align: 'center' });
      }
      
      // Save PDF
      doc.save(`${className}-${section || ''}-Nominal-List.pdf`);
      console.log('PDF generated successfully');
      
    } catch (error) {
      console.error('Error downloading nominal list:', error);
      console.error('Error response:', error.response);
      
      let errorMessage = 'Error generating nominal list. ';
      if (error.response) {
        if (error.response.status === 404) {
          errorMessage += 'Class not found.';
        } else if (error.response.status === 403) {
          errorMessage += 'You do not have permission to access this.';
        } else if (error.response.data && error.response.data.error) {
          errorMessage += error.response.data.error;
        } else {
          errorMessage += 'Server error. Please try again.';
        }
      } else if (error.request) {
        errorMessage += 'No response from server. Please check your connection.';
      } else {
        errorMessage += error.message;
      }
      
      alert(errorMessage);
    }
  };

  if (loading) {
    return <div className="loading">Loading classes...</div>;
  }

  return (
    <div className="main-content">
      <div className="container">
        <div className="page-header">
          <h1>Classes Management</h1>
          {user.role === 'admin' && (
            <button 
              className="btn btn-primary"
              onClick={() => {
                resetForm();
                setShowModal(true);
              }}
            >
              Add Class
            </button>
          )}
        </div>

        <div className="card">
          <table>
            <thead>
              <tr>
                <th>Class Name</th>
                <th>Section</th>
                <th>Grade Level</th>
                <th>Class Teacher</th>
                <th>Students</th>
                <th>Academic Year</th>
                <th>Nominal List</th>
                {user.role === 'admin' && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {classes.map(cls => (
                <tr key={cls.id}>
                  <td>{cls.name}</td>
                  <td>{cls.section}</td>
                  <td>{cls.grade_level}</td>
                  <td>{cls.teacher_name || 'Not Assigned'}</td>
                  <td>{cls.student_count}</td>
                  <td>{cls.academic_year}</td>
                  <td>
                    <button 
                      className="btn btn-sm btn-primary"
                      onClick={() => handleDownloadNominalList(cls.id, cls.name, cls.section)}
                      title="Download Class Nominal List PDF"
                    >
                      📄 Download PDF
                    </button>
                  </td>
                  {user.role === 'admin' && (
                    <td>
                      <button 
                        className="btn btn-sm btn-secondary"
                        onClick={() => handleEdit(cls)}
                      >
                        Edit
                      </button>
                      <button 
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDelete(cls.id)}
                        style={{ marginLeft: '5px' }}
                      >
                        Delete
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {showModal && (
          <div className="modal-overlay">
            <div className="modal">
              <div className="modal-header">
                <h2>{editingClass ? 'Edit Class' : 'Add Class'}</h2>
                <button className="close-btn" onClick={() => setShowModal(false)}>×</button>
              </div>
              
              <form onSubmit={handleSubmit}>
                <div className="form-row">
                  <div className="form-group">
                    <label>Class Name *</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      required
                      placeholder="e.g., Grade 10"
                    />
                  </div>
                  
                  <div className="form-group">
                    <label>Section</label>
                    <input
                      type="text"
                      value={formData.section}
                      onChange={(e) => setFormData({...formData, section: e.target.value})}
                      placeholder="e.g., A, B, C"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Grade Level *</label>
                    <select
                      value={formData.grade_level}
                      onChange={(e) => setFormData({...formData, grade_level: e.target.value})}
                      required
                    >
                      <option value="">Select Grade Level</option>
                      <option value="PP">PP - Pre-Primary (Play Group, PP1, PP2)</option>
                      <option value="LP">LP - Lower Primary (Grade 1, 2, 3)</option>
                      <option value="UP">UP - Upper Primary (Grade 4, 5, 6)</option>
                      <option value="JS">JS - Junior Secondary (Grade 7, 8, 9)</option>
                    </select>
                    <small style={{ color: '#666', fontSize: '11px', marginTop: '5px', display: 'block' }}>
                      This determines the fee structure for students in this class
                    </small>
                  </div>
                  
                  <div className="form-group">
                    <label>Class Teacher</label>
                    <select
                      value={formData.class_teacher_id}
                      onChange={(e) => setFormData({...formData, class_teacher_id: e.target.value})}
                    >
                      <option value="">Select Teacher</option>
                      {teachers.map(teacher => (
                        <option key={teacher.id} value={teacher.id}>
                          {teacher.first_name} {teacher.last_name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label>Academic Year</label>
                  <input
                    type="text"
                    value={formData.academic_year}
                    onChange={(e) => setFormData({...formData, academic_year: e.target.value})}
                    placeholder="e.g., 2024"
                  />
                </div>

                <div className="form-actions">
                  <button type="submit" className="btn btn-primary">
                    {editingClass ? 'Update' : 'Create'}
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

export default Classes;
