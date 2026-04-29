import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import './Common.css';

function Timetable({ user }) {
  const [timetable, setTimetable] = useState([]);
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  const [selectedClass, setSelectedClass] = useState('');
  const [teacherInfo, setTeacherInfo] = useState(null);
  const [formData, setFormData] = useState({
    class_id: '',
    subject_id: '',
    teacher_id: '',
    day_of_week: '',
    start_time: '',
    end_time: '',
    room_number: '',
    academic_year: new Date().getFullYear().toString()
  });

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

  useEffect(() => {
    if (user.role === 'teacher') {
      fetchTeacherInfo();
      fetchTeacherTimetable();
    } else {
      fetchClasses();
      fetchSubjects();
      fetchTeachers();
    }
  }, []);

  useEffect(() => {
    if (selectedClass && user.role !== 'teacher') {
      fetchTimetable();
    }
  }, [selectedClass]);

  const fetchTeacherInfo = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/teacher-settings/profile', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTeacherInfo(response.data);
    } catch (error) {
      console.error('Error fetching teacher info:', error);
    }
  };

  const fetchTeacherTimetable = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/timetable/teacher-schedule', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTimetable(response.data);
    } catch (error) {
      console.error('Error fetching teacher timetable:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTimetable = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/timetable', {
        params: { class_id: selectedClass },
        headers: { Authorization: `Bearer ${token}` }
      });
      setTimetable(response.data);
    } catch (error) {
      console.error('Error fetching timetable:', error);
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
      if (editingEntry) {
        await axios.put(`/api/timetable/${editingEntry.id}`, formData, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        await axios.post('/api/timetable', formData, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }
      
      fetchTimetable();
      setShowModal(false);
      resetForm();
    } catch (error) {
      console.error('Error saving timetable entry:', error);
      alert('Error saving timetable entry');
    }
  };

  const handleEdit = (entry) => {
    setEditingEntry(entry);
    setFormData({
      class_id: entry.class_id,
      subject_id: entry.subject_id,
      teacher_id: entry.teacher_id,
      day_of_week: entry.day_of_week,
      start_time: entry.start_time,
      end_time: entry.end_time,
      room_number: entry.room_number || '',
      academic_year: entry.academic_year || new Date().getFullYear().toString()
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this timetable entry?')) return;

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`/api/timetable/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchTimetable();
    } catch (error) {
      console.error('Error deleting timetable entry:', error);
      alert('Error deleting timetable entry');
    }
  };

  const resetForm = () => {
    setFormData({
      class_id: selectedClass || '',
      subject_id: '',
      teacher_id: '',
      day_of_week: '',
      start_time: '',
      end_time: '',
      room_number: '',
      academic_year: new Date().getFullYear().toString()
    });
    setEditingEntry(null);
  };

  const groupByDay = () => {
    const grouped = {};
    daysOfWeek.forEach(day => {
      grouped[day] = timetable.filter(entry => entry.day_of_week === day)
        .sort((a, b) => a.start_time.localeCompare(b.start_time));
    });
    return grouped;
  };

  const timetableByDay = groupByDay();

  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.width;
    
    // Header
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text('SCHOOL MANAGEMENT SYSTEM', pageWidth / 2, 20, { align: 'center' });
    
    doc.setFontSize(16);
    doc.text('TEACHER TIMETABLE', pageWidth / 2, 30, { align: 'center' });
    
    // Teacher Information
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    if (teacherInfo) {
      doc.text(`Teacher: ${teacherInfo.first_name} ${teacherInfo.last_name}`, pageWidth / 2, 40, { align: 'center' });
      doc.text(`Teaching Number: ${user.username}`, pageWidth / 2, 47, { align: 'center' });
    }
    
    // Academic Year
    doc.setFontSize(10);
    doc.text(`Academic Year: ${new Date().getFullYear()}`, pageWidth / 2, 54, { align: 'center' });
    
    // Generation date
    const genDate = new Date().toLocaleString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    doc.text(`Generated on: ${genDate}`, pageWidth - 15, 61, { align: 'right' });
    
    let startY = 68;
    
    // Create timetable for each day
    daysOfWeek.forEach((day, index) => {
      const daySchedule = timetableByDay[day];
      
      if (daySchedule.length > 0) {
        // Day header
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.setFillColor(102, 126, 234);
        doc.rect(15, startY, pageWidth - 30, 8, 'F');
        doc.setTextColor(255, 255, 255);
        doc.text(day, pageWidth / 2, startY + 5.5, { align: 'center' });
        doc.setTextColor(0, 0, 0);
        
        startY += 10;
        
        // Table data
        const tableData = daySchedule.map(entry => [
          `${entry.start_time} - ${entry.end_time}`,
          entry.subject_name,
          entry.class_name + (entry.class_section ? ' ' + entry.class_section : ''),
          entry.room_number || 'N/A'
        ]);
        
        autoTable(doc, {
          startY: startY,
          head: [['Time', 'Subject', 'Class', 'Room']],
          body: tableData,
          theme: 'grid',
          headStyles: {
            fillColor: [102, 126, 234],
            textColor: 255,
            fontStyle: 'bold',
            fontSize: 9
          },
          bodyStyles: {
            fontSize: 8
          },
          columnStyles: {
            0: { cellWidth: 35 },
            1: { cellWidth: 50 },
            2: { cellWidth: 40 },
            3: { cellWidth: 30 }
          },
          margin: { left: 15, right: 15 }
        });
        
        startY = doc.lastAutoTable ? doc.lastAutoTable.finalY + 8 : startY + 30;
        
        // Check if we need a new page
        if (startY > 250 && index < daysOfWeek.length - 1) {
          doc.addPage();
          startY = 20;
        }
      }
    });
    
    // Summary at the end
    const totalLessons = timetable.length;
    const uniqueClasses = [...new Set(timetable.map(t => t.class_id))].length;
    const uniqueSubjects = [...new Set(timetable.map(t => t.subject_id))].length;
    
    if (startY > 240) {
      doc.addPage();
      startY = 20;
    }
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text('Summary:', 15, startY);
    doc.setFont('helvetica', 'normal');
    doc.text(`Total Lessons per Week: ${totalLessons}`, 15, startY + 7);
    doc.text(`Classes Teaching: ${uniqueClasses}`, 15, startY + 14);
    doc.text(`Subjects Teaching: ${uniqueSubjects}`, 15, startY + 21);
    
    // Page numbers
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.text(`Page ${i} of ${pageCount}`, pageWidth / 2, doc.internal.pageSize.height - 10, { align: 'center' });
    }
    
    // Save PDF
    const fileName = teacherInfo 
      ? `${teacherInfo.first_name}-${teacherInfo.last_name}-Timetable.pdf`
      : 'My-Timetable.pdf';
    doc.save(fileName);
  };

  if (loading) {
    return <div className="loading">Loading timetable...</div>;
  }

  // Teacher View
  if (user.role === 'teacher') {
    return (
      <div className="main-content">
        <div className="container">
          <div className="page-header">
            <h1>📅 My Teaching Timetable</h1>
            <button 
              className="btn btn-primary"
              onClick={handleDownloadPDF}
              disabled={timetable.length === 0}
            >
              📄 Download PDF
            </button>
          </div>

          {timetable.length === 0 ? (
            <div className="card">
              <div className="no-data">
                <h3>📚 No Timetable Available</h3>
                <p>You don't have any scheduled lessons yet.</p>
                <p>Please assign yourself to subjects in the "My Subjects" page, or wait for the admin to generate timetables.</p>
              </div>
            </div>
          ) : (
            <>
              <div className="card" style={{ marginBottom: '20px', backgroundColor: '#f0f4ff' }}>
                <h3>📊 Summary</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
                  <div>
                    <strong>Total Lessons per Week:</strong> {timetable.length}
                  </div>
                  <div>
                    <strong>Classes Teaching:</strong> {[...new Set(timetable.map(t => t.class_id))].length}
                  </div>
                  <div>
                    <strong>Subjects Teaching:</strong> {[...new Set(timetable.map(t => t.subject_id))].length}
                  </div>
                </div>
              </div>

              <div className="card">
                <h2>Weekly Schedule</h2>
                {daysOfWeek.map(day => (
                  <div key={day} style={{ marginBottom: '30px' }}>
                    <h3 style={{ 
                      backgroundColor: '#667eea', 
                      color: 'white',
                      padding: '10px', 
                      borderRadius: '4px',
                      marginBottom: '10px'
                    }}>
                      {day}
                    </h3>
                    {timetableByDay[day].length > 0 ? (
                      <table>
                        <thead>
                          <tr>
                            <th>Time</th>
                            <th>Subject</th>
                            <th>Class</th>
                            <th>Room</th>
                          </tr>
                        </thead>
                        <tbody>
                          {timetableByDay[day].map(entry => (
                            <tr key={entry.id}>
                              <td><strong>{entry.start_time} - {entry.end_time}</strong></td>
                              <td>{entry.subject_name} ({entry.subject_code})</td>
                              <td>{entry.class_name} {entry.class_section}</td>
                              <td>{entry.room_number || 'N/A'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    ) : (
                      <p style={{ color: '#666', fontStyle: 'italic', padding: '10px' }}>No classes scheduled</p>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  // Admin View (existing code)
  return (
    <div className="main-content">
      <div className="container">
        <div className="page-header">
          <h1>Timetable Management</h1>
          {user.role === 'admin' && (
            <button 
              className="btn btn-primary"
              onClick={() => {
                resetForm();
                setShowModal(true);
              }}
            >
              Add Entry
            </button>
          )}
        </div>

        <div className="card">
          <div className="form-group">
            <label>Select Class</label>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
            >
              <option value="">Choose a class</option>
              {classes.map(cls => (
                <option key={cls.id} value={cls.id}>
                  {cls.name} {cls.section}
                </option>
              ))}
            </select>
          </div>
        </div>

        {selectedClass && (
          <div className="card">
            <h2>Weekly Schedule</h2>
            {daysOfWeek.map(day => (
              <div key={day} style={{ marginBottom: '30px' }}>
                <h3 style={{ 
                  backgroundColor: '#f8f9fa', 
                  padding: '10px', 
                  borderRadius: '4px',
                  marginBottom: '10px'
                }}>
                  {day}
                </h3>
                {timetableByDay[day].length > 0 ? (
                  <table>
                    <thead>
                      <tr>
                        <th>Time</th>
                        <th>Subject</th>
                        <th>Teacher</th>
                        <th>Room</th>
                        {user.role === 'admin' && <th>Actions</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {timetableByDay[day].map(entry => (
                        <tr key={entry.id}>
                          <td>{entry.start_time} - {entry.end_time}</td>
                          <td>{entry.subject_name}</td>
                          <td>{entry.teacher_name}</td>
                          <td>{entry.room_number}</td>
                          {user.role === 'admin' && (
                            <td>
                              <button 
                                className="btn btn-sm btn-secondary"
                                onClick={() => handleEdit(entry)}
                              >
                                Edit
                              </button>
                              <button 
                                className="btn btn-sm btn-danger"
                                onClick={() => handleDelete(entry.id)}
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
                ) : (
                  <p style={{ color: '#666', fontStyle: 'italic' }}>No classes scheduled</p>
                )}
              </div>
            ))}
          </div>
        )}

        {showModal && (
          <div className="modal-overlay">
            <div className="modal">
              <div className="modal-header">
                <h2>{editingEntry ? 'Edit Timetable Entry' : 'Add Timetable Entry'}</h2>
                <button className="close-btn" onClick={() => setShowModal(false)}>×</button>
              </div>
              
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>Class *</label>
                  <select
                    value={formData.class_id}
                    onChange={(e) => setFormData({...formData, class_id: e.target.value})}
                    required
                  >
                    <option value="">Select Class</option>
                    {classes.map(cls => (
                      <option key={cls.id} value={cls.id}>
                        {cls.name} {cls.section}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Subject *</label>
                    <select
                      value={formData.subject_id}
                      onChange={(e) => setFormData({...formData, subject_id: e.target.value})}
                      required
                    >
                      <option value="">Select Subject</option>
                      {subjects.map(subject => (
                        <option key={subject.id} value={subject.id}>
                          {subject.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="form-group">
                    <label>Teacher *</label>
                    <select
                      value={formData.teacher_id}
                      onChange={(e) => setFormData({...formData, teacher_id: e.target.value})}
                      required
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
                  <label>Day of Week *</label>
                  <select
                    value={formData.day_of_week}
                    onChange={(e) => setFormData({...formData, day_of_week: e.target.value})}
                    required
                  >
                    <option value="">Select Day</option>
                    {daysOfWeek.map(day => (
                      <option key={day} value={day}>{day}</option>
                    ))}
                  </select>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Start Time *</label>
                    <input
                      type="time"
                      value={formData.start_time}
                      onChange={(e) => setFormData({...formData, start_time: e.target.value})}
                      required
                    />
                  </div>
                  
                  <div className="form-group">
                    <label>End Time *</label>
                    <input
                      type="time"
                      value={formData.end_time}
                      onChange={(e) => setFormData({...formData, end_time: e.target.value})}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Room Number</label>
                  <input
                    type="text"
                    value={formData.room_number}
                    onChange={(e) => setFormData({...formData, room_number: e.target.value})}
                  />
                </div>

                <div className="form-actions">
                  <button type="submit" className="btn btn-primary">
                    {editingEntry ? 'Update' : 'Create'}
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

export default Timetable;
