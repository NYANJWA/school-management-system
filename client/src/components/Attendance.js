import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import './Common.css';

function Attendance({ user }) {
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [morningAttendance, setMorningAttendance] = useState({});
  const [afternoonAttendance, setAfternoonAttendance] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchClasses();
  }, []);

  useEffect(() => {
    if (selectedClass) {
      fetchStudents();
      fetchAttendance();
    }
  }, [selectedClass, selectedDate]);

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

  const fetchStudents = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`/api/classes/${selectedClass}/students`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStudents(response.data);
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  };

  const fetchAttendance = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/attendance', {
        params: { class_id: selectedClass, date: selectedDate },
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const morningMap = {};
      const afternoonMap = {};
      
      response.data.forEach(record => {
        if (record.session === 'morning') {
          morningMap[record.student_id] = record.status;
        } else if (record.session === 'afternoon') {
          afternoonMap[record.student_id] = record.status;
        }
      });
      
      setMorningAttendance(morningMap);
      setAfternoonAttendance(afternoonMap);
    } catch (error) {
      console.error('Error fetching attendance:', error);
    }
  };

  const handleMorningAttendanceChange = (studentId, status) => {
    setMorningAttendance({
      ...morningAttendance,
      [studentId]: status
    });
  };

  const handleAfternoonAttendanceChange = (studentId, status) => {
    setAfternoonAttendance({
      ...afternoonAttendance,
      [studentId]: status
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      
      // Prepare morning attendance records
      const morningRecords = students.map(student => ({
        student_id: student.id,
        session: 'morning',
        status: morningAttendance[student.id] || 'absent'
      }));

      // Prepare afternoon attendance records
      const afternoonRecords = students.map(student => ({
        student_id: student.id,
        session: 'afternoon',
        status: afternoonAttendance[student.id] || 'absent'
      }));

      // Combine both sessions
      const allRecords = [...morningRecords, ...afternoonRecords];

      await axios.post('/api/attendance/bulk', {
        class_id: selectedClass,
        date: selectedDate,
        attendance_records: allRecords
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      alert('Attendance saved successfully!');
    } catch (error) {
      console.error('Error saving attendance:', error);
      alert('Error saving attendance');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = () => {
    if (!selectedClass || students.length === 0) {
      alert('Please select a class with students first');
      return;
    }

    const doc = new jsPDF('landscape'); // Landscape for more columns
    const pageWidth = doc.internal.pageSize.width;

    // Get class info
    const selectedClassInfo = classes.find(c => c.id === parseInt(selectedClass));
    const className = selectedClassInfo ? `${selectedClassInfo.name} ${selectedClassInfo.section || ''}` : 'Class';

    // Header
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('ATTENDANCE REPORT', pageWidth / 2, 15, { align: 'center' });

    // Class and Date Info
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.text(`Class: ${className}`, 14, 25);
    doc.text(`Date: ${new Date(selectedDate).toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    })}`, 14, 31);

    // Summary statistics
    const morningPresent = students.filter(s => morningAttendance[s.id] === 'present').length;
    const morningAbsent = students.filter(s => morningAttendance[s.id] === 'absent').length;
    const morningLate = students.filter(s => morningAttendance[s.id] === 'late').length;
    
    const afternoonPresent = students.filter(s => afternoonAttendance[s.id] === 'present').length;
    const afternoonAbsent = students.filter(s => afternoonAttendance[s.id] === 'absent').length;
    const afternoonLate = students.filter(s => afternoonAttendance[s.id] === 'late').length;
    
    const totalStudents = students.length;

    doc.setFontSize(10);
    doc.text(`Total Students: ${totalStudents}`, 14, 38);
    doc.setFont('helvetica', 'bold');
    doc.text('Morning:', 14, 44);
    doc.setFont('helvetica', 'normal');
    doc.text(`Present: ${morningPresent}  |  Absent: ${morningAbsent}  |  Late: ${morningLate}`, 35, 44);
    doc.setFont('helvetica', 'bold');
    doc.text('Afternoon:', 14, 50);
    doc.setFont('helvetica', 'normal');
    doc.text(`Present: ${afternoonPresent}  |  Absent: ${afternoonAbsent}  |  Late: ${afternoonLate}`, 35, 50);

    // Table data
    const tableData = students.map((student, index) => [
      index + 1,
      student.roll_number,
      `${student.first_name} ${student.last_name}`,
      morningAttendance[student.id] === 'present' ? '✓' : '',
      morningAttendance[student.id] === 'absent' ? '✓' : '',
      morningAttendance[student.id] === 'late' ? '✓' : '',
      afternoonAttendance[student.id] === 'present' ? '✓' : '',
      afternoonAttendance[student.id] === 'absent' ? '✓' : '',
      afternoonAttendance[student.id] === 'late' ? '✓' : ''
    ]);

    autoTable(doc, {
      startY: 57,
      head: [[
        { content: 'No.', rowSpan: 2 },
        { content: 'Roll No.', rowSpan: 2 },
        { content: 'Student Name', rowSpan: 2 },
        { content: 'Morning', colSpan: 3 },
        { content: 'Afternoon', colSpan: 3 }
      ], [
        'Present', 'Absent', 'Late',
        'Present', 'Absent', 'Late'
      ]],
      body: tableData,
      theme: 'grid',
      headStyles: {
        fillColor: [103, 126, 234],
        textColor: 255,
        fontStyle: 'bold',
        fontSize: 9,
        halign: 'center'
      },
      bodyStyles: {
        fontSize: 8,
        cellPadding: 2
      },
      columnStyles: {
        0: { cellWidth: 12, halign: 'center' },
        1: { cellWidth: 20, halign: 'center' },
        2: { cellWidth: 60, halign: 'left' },
        3: { cellWidth: 18, halign: 'center' },
        4: { cellWidth: 18, halign: 'center' },
        5: { cellWidth: 18, halign: 'center' },
        6: { cellWidth: 18, halign: 'center' },
        7: { cellWidth: 18, halign: 'center' },
        8: { cellWidth: 18, halign: 'center' }
      },
      margin: { left: 14, right: 14 }
    });

    // Footer with signatures
    const finalY = doc.lastAutoTable.finalY + 15;
    doc.setFontSize(10);
    doc.text('_________________________', 14, finalY);
    doc.text('Teacher Signature', 14, finalY + 7);
    doc.text('_________________________', pageWidth - 70, finalY);
    doc.text('Head Teacher Signature', pageWidth - 70, finalY + 7);

    // Page number
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.text(
        `Page ${i} of ${pageCount}`,
        pageWidth / 2,
        doc.internal.pageSize.height - 10,
        { align: 'center' }
      );
    }

    // Save PDF
    const formattedDate = selectedDate.replace(/-/g, '');
    doc.save(`Attendance_${className.replace(/\s+/g, '_')}_${formattedDate}.pdf`);
  };


  return (
    <div className="main-content">
      <div className="container">
        <h1>Attendance Management</h1>

        <div className="card">
          <div className="form-row">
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

            <div className="form-group">
              <label>Date</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
              />
            </div>

            {selectedClass && students.length > 0 && (
              <div className="form-group" style={{ display: 'flex', alignItems: 'flex-end' }}>
                <button 
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleDownloadPDF}
                  style={{ marginBottom: '0' }}
                >
                  📄 Download PDF
                </button>
              </div>
            )}
          </div>
        </div>

        {selectedClass && students.length > 0 && (
          <div className="card">
            <h2>Mark Attendance</h2>
            <form onSubmit={handleSubmit}>
              <div style={{ overflowX: 'auto' }}>
                <table>
                  <thead>
                    <tr>
                      <th rowSpan="2">Roll No</th>
                      <th rowSpan="2">Student Name</th>
                      <th colSpan="3" style={{ textAlign: 'center', backgroundColor: '#e3f2fd' }}>Morning</th>
                      <th colSpan="3" style={{ textAlign: 'center', backgroundColor: '#fff3e0' }}>Afternoon</th>
                    </tr>
                    <tr>
                      <th style={{ backgroundColor: '#e3f2fd' }}>Present</th>
                      <th style={{ backgroundColor: '#e3f2fd' }}>Absent</th>
                      <th style={{ backgroundColor: '#e3f2fd' }}>Late</th>
                      <th style={{ backgroundColor: '#fff3e0' }}>Present</th>
                      <th style={{ backgroundColor: '#fff3e0' }}>Absent</th>
                      <th style={{ backgroundColor: '#fff3e0' }}>Late</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map(student => (
                      <tr key={student.id}>
                        <td>{student.roll_number}</td>
                        <td>{student.first_name} {student.last_name}</td>
                        {/* Morning Session */}
                        <td style={{ backgroundColor: '#f5f5f5' }}>
                          <input
                            type="radio"
                            name={`morning-${student.id}`}
                            value="present"
                            checked={morningAttendance[student.id] === 'present'}
                            onChange={() => handleMorningAttendanceChange(student.id, 'present')}
                          />
                        </td>
                        <td style={{ backgroundColor: '#f5f5f5' }}>
                          <input
                            type="radio"
                            name={`morning-${student.id}`}
                            value="absent"
                            checked={morningAttendance[student.id] === 'absent'}
                            onChange={() => handleMorningAttendanceChange(student.id, 'absent')}
                          />
                        </td>
                        <td style={{ backgroundColor: '#f5f5f5' }}>
                          <input
                            type="radio"
                            name={`morning-${student.id}`}
                            value="late"
                            checked={morningAttendance[student.id] === 'late'}
                            onChange={() => handleMorningAttendanceChange(student.id, 'late')}
                          />
                        </td>
                        {/* Afternoon Session */}
                        <td style={{ backgroundColor: '#fffef5' }}>
                          <input
                            type="radio"
                            name={`afternoon-${student.id}`}
                            value="present"
                            checked={afternoonAttendance[student.id] === 'present'}
                            onChange={() => handleAfternoonAttendanceChange(student.id, 'present')}
                          />
                        </td>
                        <td style={{ backgroundColor: '#fffef5' }}>
                          <input
                            type="radio"
                            name={`afternoon-${student.id}`}
                            value="absent"
                            checked={afternoonAttendance[student.id] === 'absent'}
                            onChange={() => handleAfternoonAttendanceChange(student.id, 'absent')}
                          />
                        </td>
                        <td style={{ backgroundColor: '#fffef5' }}>
                          <input
                            type="radio"
                            name={`afternoon-${student.id}`}
                            value="late"
                            checked={afternoonAttendance[student.id] === 'late'}
                            onChange={() => handleAfternoonAttendanceChange(student.id, 'late')}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {(user.role === 'admin' || user.role === 'teacher') && (
                <div style={{ marginTop: '20px', textAlign: 'right' }}>
                  <button type="submit" className="btn btn-primary" disabled={loading}>
                    {loading ? 'Saving...' : 'Save Attendance'}
                  </button>
                </div>
              )}
            </form>
          </div>
        )}

        {selectedClass && students.length === 0 && (
          <div className="card">
            <p>No students found in this class.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Attendance;
