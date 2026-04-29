import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import './Common.css';

function SubjectTeacherReport({ user }) {
  const [subjects, setSubjects] = useState([]);
  const [classSections, setClassSections] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedLevel, setSelectedLevel] = useState('ALL');
  const [selectedClass, setSelectedClass] = useState('');
  const [message, setMessage] = useState('');
  const [activeTab, setActiveTab] = useState('by-level'); // 'by-level' or 'by-class'

  useEffect(() => {
    fetchSubjects();
    fetchClassSections();
    fetchClasses();
  }, []);

  const fetchSubjects = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      const response = await axios.get('/api/admin/subject-teacher-report', { headers });
      console.log('Subjects received:', response.data);
      setSubjects(response.data);
      setMessage('');
    } catch (error) {
      console.error('Error fetching subjects:', error);
      const errorMsg = error.response?.data?.error || error.message || 'Error loading subjects';
      setMessage(`Error: ${errorMsg}`);
    } finally {
      setLoading(false);
    }
  };

  const fetchClassSections = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      const response = await axios.get('/api/admin/subjects-by-class', { headers });
      console.log('Class sections received:', response.data);
      setClassSections(response.data);
    } catch (error) {
      console.error('Error fetching class sections:', error);
    }
  };

  const fetchClasses = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      const response = await axios.get('/api/classes', { headers });
      setClasses(response.data);
    } catch (error) {
      console.error('Error fetching classes:', error);
    }
  };

  const getGradeLevelName = (level) => {
    switch(level) {
      case 'PP': return 'Pre-Primary (PLAY GROUP, PP1, PP2)';
      case 'LP': return 'Lower Primary (Grade 1, 2, 3)';
      case 'UP': return 'Upper Primary (Grade 4, 5, 6)';
      case 'JS': return 'Junior Secondary (Grade 7, 8, 9)';
      default: return level;
    }
  };

  const filteredSubjects = selectedLevel === 'ALL' 
    ? subjects 
    : subjects.filter(s => s.grade_level === selectedLevel);

  const groupedSubjects = filteredSubjects.reduce((acc, subject) => {
    if (!acc[subject.grade_level]) {
      acc[subject.grade_level] = [];
    }
    acc[subject.grade_level].push(subject);
    return acc;
  }, {});

  // Group class sections by class
  const groupedByClass = classSections.reduce((acc, item) => {
    const classKey = `${item.class_id}`;
    if (!acc[classKey]) {
      acc[classKey] = {
        class_id: item.class_id,
        class_name: item.class_name,
        class_section: item.class_section,
        grade_level: item.grade_level,
        class_teacher_name: item.class_teacher_name,
        subjects: []
      };
    }
    acc[classKey].subjects.push({
      subject_id: item.subject_id,
      subject_code: item.subject_code,
      subject_name: item.subject_name,
      teacher_id: item.teacher_id,
      teacher_name: item.teacher_name
    });
    return acc;
  }, {});

  // Get selected class data
  const selectedClassData = selectedClass ? groupedByClass[selectedClass] : null;

  const generatePDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.width;
    
    if (activeTab === 'by-level') {
      // Generate PDF for grade level view
      doc.setFontSize(18);
      doc.setFont('helvetica', 'bold');
      doc.text('CBC Subjects by Grade Level', pageWidth / 2, 15, { align: 'center' });
      
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      const generatedDateTime = new Date().toLocaleString('en-KE', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
      });
      doc.text(`Generated: ${generatedDateTime}`, pageWidth / 2, 22, { align: 'center' });
      
      if (selectedLevel !== 'ALL') {
        doc.text(`Grade Level: ${getGradeLevelName(selectedLevel)}`, pageWidth / 2, 28, { align: 'center' });
      }

      let yPosition = selectedLevel !== 'ALL' ? 35 : 30;

      const levels = selectedLevel === 'ALL' ? ['PP', 'LP', 'UP', 'JS'] : [selectedLevel];
      
      levels.forEach((level, levelIndex) => {
        const levelSubjects = subjects.filter(s => s.grade_level === level);
        
        if (levelSubjects.length === 0) return;

        if (levelIndex > 0 && yPosition > 250) {
          doc.addPage();
          yPosition = 20;
        }

        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.setFillColor(103, 126, 234);
        doc.rect(14, yPosition, pageWidth - 28, 8, 'F');
        doc.setTextColor(255, 255, 255);
        doc.text(getGradeLevelName(level), pageWidth / 2, yPosition + 5.5, { align: 'center' });
        doc.setTextColor(0, 0, 0);
        
        yPosition += 12;

        const tableData = levelSubjects.map(subject => [
          subject.code,
          subject.name
        ]);

        autoTable(doc, {
          startY: yPosition,
          head: [['Subject Code', 'Subject Name']],
          body: tableData,
          theme: 'grid',
          headStyles: {
            fillColor: [103, 126, 234],
            textColor: [255, 255, 255],
            fontStyle: 'bold',
            fontSize: 10
          },
          bodyStyles: {
            fontSize: 9,
            cellPadding: 4
          },
          columnStyles: {
            0: { cellWidth: 40 },
            1: { cellWidth: 140 }
          },
          margin: { left: 14, right: 14 },
          didDrawPage: (data) => {
            const pageCount = doc.internal.getNumberOfPages();
            const currentPage = doc.internal.getCurrentPageInfo().pageNumber;
            doc.setFontSize(8);
            doc.setFont('helvetica', 'normal');
            doc.text(
              `Page ${currentPage} of ${pageCount}`,
              pageWidth / 2,
              doc.internal.pageSize.height - 10,
              { align: 'center' }
            );
          }
        });

        yPosition = doc.lastAutoTable.finalY + 10;
      });

      const fileName = selectedLevel === 'ALL' 
        ? 'CBC_All_Subjects.pdf'
        : `CBC_${selectedLevel}_Subjects.pdf`;
      
      doc.save(fileName);
    } else {
      // Generate PDF for individual class view
      if (!selectedClassData) {
        setMessage('❌ Please select a class first');
        setTimeout(() => setMessage(''), 3000);
        return;
      }

      doc.setFontSize(18);
      doc.setFont('helvetica', 'bold');
      doc.text('Subject-Teacher Assignment Report', pageWidth / 2, 15, { align: 'center' });
      
      doc.setFontSize(12);
      doc.setFont('helvetica', 'normal');
      const className = `${selectedClassData.class_name} ${selectedClassData.class_section}`.trim();
      doc.text(`Class: ${className}`, pageWidth / 2, 25, { align: 'center' });
      
      doc.setFontSize(10);
      doc.text(`Grade Level: ${getGradeLevelName(selectedClassData.grade_level)}`, pageWidth / 2, 31, { align: 'center' });
      const generatedDateTime = new Date().toLocaleString('en-KE', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
      });
      doc.text(`Generated: ${generatedDateTime}`, pageWidth / 2, 37, { align: 'center' });

      const tableData = selectedClassData.subjects.map(subject => [
        subject.subject_code,
        subject.subject_name,
        subject.teacher_name || 'No teacher assigned'
      ]);

      autoTable(doc, {
        startY: 45,
        head: [['Subject Code', 'Subject Name', 'Assigned Teacher']],
        body: tableData,
        theme: 'grid',
        headStyles: {
          fillColor: [103, 126, 234],
          textColor: [255, 255, 255],
          fontStyle: 'bold',
          fontSize: 10
        },
        bodyStyles: {
          fontSize: 9,
          cellPadding: 4
        },
        columnStyles: {
          0: { cellWidth: 35 },
          1: { cellWidth: 80 },
          2: { cellWidth: 65 }
        },
        margin: { left: 14, right: 14 },
        didDrawPage: (data) => {
          const pageCount = doc.internal.getNumberOfPages();
          const currentPage = doc.internal.getCurrentPageInfo().pageNumber;
          const pageHeight = doc.internal.pageSize.height;
          
          // Page number at bottom
          doc.setFontSize(8);
          doc.setFont('helvetica', 'normal');
          doc.text(
            `Page ${currentPage} of ${pageCount}`,
            pageWidth / 2,
            pageHeight - 10,
            { align: 'center' }
          );
        }
      });

      // Add summary information right after the table
      const finalY = doc.lastAutoTable.finalY + 10;
      
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.text(`Total Subjects: ${selectedClassData.subjects.length}`, 14, finalY);
      
      const classTeacher = selectedClassData.class_teacher_name || 'Not Assigned';
      doc.text(`Class Teacher: ${classTeacher}`, 14, finalY + 7);

      const fileName = `${className.replace(/\s+/g, '_')}_Subject_Teacher_Assignment.pdf`;
      doc.save(fileName);
    }
    
    setMessage('✓ PDF generated successfully!');
    setTimeout(() => setMessage(''), 3000);
  };

  return (
    <div className="main-content">
      <div className="container">
        <div className="dashboard-header">
          <h1>📚 CBC Subjects by Grade Level</h1>
        </div>

        {message && (
          <div className={`alert ${message.includes('Error') ? 'alert-error' : 'alert-success'}`}>
            {message}
          </div>
        )}

        <div className="card" style={{ maxWidth: '900px', margin: '0 auto 15px', padding: '15px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', gap: '15px' }}>
            {activeTab === 'by-level' ? (
              <div className="form-group" style={{ marginBottom: 0, flex: 1, maxWidth: '350px' }}>
                <label style={{ fontSize: '13px', marginBottom: '5px' }}>Filter by Grade Level</label>
                <select
                  value={selectedLevel}
                  onChange={(e) => setSelectedLevel(e.target.value)}
                  className="form-control"
                  style={{ fontSize: '13px', padding: '6px 10px' }}
                >
                  <option value="ALL">All Grade Levels</option>
                  <option value="PP">Pre-Primary (PP)</option>
                  <option value="LP">Lower Primary (LP)</option>
                  <option value="UP">Upper Primary (UP)</option>
                  <option value="JS">Junior Secondary (JS)</option>
                </select>
              </div>
            ) : (
              <div className="form-group" style={{ marginBottom: 0, flex: 1, maxWidth: '350px' }}>
                <label style={{ fontSize: '13px', marginBottom: '5px' }}>Select Class</label>
                <select
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                  className="form-control"
                  style={{ fontSize: '13px', padding: '6px 10px' }}
                >
                  <option value="">-- Select a Class --</option>
                  {classes.map(cls => (
                    <option key={cls.id} value={cls.id}>
                      {cls.name} {cls.section} - {cls.grade_level}
                    </option>
                  ))}
                </select>
              </div>
            )}
            
            <button 
              onClick={generatePDF}
              className="btn btn-primary"
              style={{ fontSize: '13px', padding: '8px 16px', whiteSpace: 'nowrap' }}
              disabled={activeTab === 'by-class' && !selectedClass}
            >
              📄 Generate PDF
            </button>
          </div>

          {/* Tabs */}
          <div style={{ 
            display: 'flex', 
            gap: '8px', 
            borderBottom: '2px solid #e0e0e0',
            marginBottom: '0'
          }}>
            <button
              onClick={() => setActiveTab('by-level')}
              style={{
                padding: '8px 16px',
                border: 'none',
                background: activeTab === 'by-level' ? '#667eea' : 'transparent',
                color: activeTab === 'by-level' ? 'white' : '#666',
                fontSize: '13px',
                fontWeight: activeTab === 'by-level' ? 'bold' : 'normal',
                cursor: 'pointer',
                borderRadius: '4px 4px 0 0',
                transition: 'all 0.3s'
              }}
            >
              📚 By Grade Level
            </button>
            <button
              onClick={() => setActiveTab('by-class')}
              style={{
                padding: '8px 16px',
                border: 'none',
                background: activeTab === 'by-class' ? '#667eea' : 'transparent',
                color: activeTab === 'by-class' ? 'white' : '#666',
                fontSize: '13px',
                fontWeight: activeTab === 'by-class' ? 'bold' : 'normal',
                cursor: 'pointer',
                borderRadius: '4px 4px 0 0',
                transition: 'all 0.3s'
              }}
            >
              🏫 By Individual Class
            </button>
          </div>
        </div>

        {loading ? (
          <div className="card" style={{ maxWidth: '900px', margin: '0 auto', padding: '15px' }}>
            <div className="loading">Loading subjects...</div>
          </div>
        ) : activeTab === 'by-level' ? (
          // BY GRADE LEVEL VIEW
          Object.keys(groupedSubjects).sort().map(level => (
            <div key={level} className="card" style={{ maxWidth: '900px', margin: '15px auto 0', padding: '12px' }}>
              <h2 style={{ 
                color: '#667eea', 
                fontSize: '14px',
                marginBottom: '10px',
                paddingBottom: '6px',
                borderBottom: '2px solid #667eea'
              }}>
                {getGradeLevelName(level)} - {groupedSubjects[level].length} Subjects
              </h2>
              
              <div className="table-responsive">
                <table style={{ fontSize: '13px' }}>
                  <thead>
                    <tr>
                      <th style={{ padding: '8px 10px', fontSize: '12px' }}>Subject Code</th>
                      <th style={{ padding: '8px 10px', fontSize: '12px' }}>Subject Name</th>
                    </tr>
                  </thead>
                  <tbody>
                    {groupedSubjects[level].map((subject) => (
                      <tr key={subject.id}>
                        <td style={{ padding: '6px 10px' }}>
                          <strong style={{ color: '#667eea', fontSize: '12px' }}>
                            {subject.code}
                          </strong>
                        </td>
                        <td style={{ padding: '6px 10px', fontSize: '12px' }}>{subject.name}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))
        ) : selectedClass && selectedClassData ? (
          // BY INDIVIDUAL CLASS VIEW - SELECTED CLASS
          <div className="card" style={{ maxWidth: '900px', margin: '15px auto 0', padding: '12px' }}>
            <h2 style={{ 
              color: '#667eea', 
              fontSize: '14px',
              marginBottom: '10px',
              paddingBottom: '6px',
              borderBottom: '2px solid #667eea'
            }}>
              {selectedClassData.class_name} {selectedClassData.class_section} ({getGradeLevelName(selectedClassData.grade_level)}) - {selectedClassData.subjects.length} Subjects
            </h2>
            
            <div className="table-responsive">
              <table style={{ fontSize: '13px' }}>
                <thead>
                  <tr>
                    <th style={{ padding: '8px 10px', fontSize: '12px' }}>Subject Code</th>
                    <th style={{ padding: '8px 10px', fontSize: '12px' }}>Subject Name</th>
                    <th style={{ padding: '8px 10px', fontSize: '12px' }}>Assigned Teacher</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedClassData.subjects.map((subject) => (
                    <tr key={`${selectedClassData.class_id}-${subject.subject_id}`}>
                      <td style={{ padding: '6px 10px' }}>
                        <strong style={{ color: '#667eea', fontSize: '12px' }}>
                          {subject.subject_code}
                        </strong>
                      </td>
                      <td style={{ padding: '6px 10px', fontSize: '12px' }}>{subject.subject_name}</td>
                      <td style={{ padding: '6px 10px', fontSize: '12px' }}>
                        {subject.teacher_name ? (
                          <span className="badge badge-active" style={{ fontSize: '11px', padding: '3px 8px' }}>
                            {subject.teacher_name}
                          </span>
                        ) : (
                          <span style={{ color: '#999', fontStyle: 'italic', fontSize: '11px' }}>
                            No teacher assigned
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          // BY INDIVIDUAL CLASS VIEW - NO CLASS SELECTED
          <div className="card" style={{ maxWidth: '900px', margin: '15px auto 0', padding: '15px' }}>
            <div className="no-data">
              <div style={{ padding: '30px', textAlign: 'center' }}>
                <h3 style={{ color: '#667eea', fontSize: '16px', marginBottom: '10px' }}>🏫 Select a Class</h3>
                <p style={{ fontSize: '14px', color: '#666' }}>
                  Please select a class from the dropdown above to view its subjects and assigned teachers.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default SubjectTeacherReport;
