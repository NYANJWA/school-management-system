import React, { useState, useEffect } from 'react';
import axios from 'axios';

function StudentAcademics({ studentInfo, initialTab }) {
  const [activeTab, setActiveTab] = useState(initialTab || 'subjects');
  const [registeredSubjects, setRegisteredSubjects] = useState([]);
  const [examCard, setExamCard] = useState(null);
  const [transcript, setTranscript] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchAcademicData();
    
    // Listen for tab change events from quick links
    const handleTabChange = (event) => {
      if (event.detail && event.detail.tab) {
        setActiveTab(event.detail.tab);
      }
    };
    
    window.addEventListener('changeTab', handleTabChange);
    
    return () => {
      window.removeEventListener('changeTab', handleTabChange);
    };
  }, []);

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  const fetchAcademicData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      // Fetch registered subjects from subject registration endpoint
      const currentTermRes = await axios.get('/api/subject-registrations/current-term', { headers });
      const currentTerm = currentTermRes.data;
      
      if (studentInfo && currentTerm) {
        const registrationsRes = await axios.get(
          `/api/subject-registrations/student/${studentInfo.id}?termId=${currentTerm.id}`,
          { headers }
        );
        setRegisteredSubjects(registrationsRes.data);
      }

      // Fetch exam card and transcript
      const [examCardRes, transcriptRes] = await Promise.all([
        axios.get('/api/student-portal/academics/exam-card', { headers }),
        axios.get('/api/student-portal/academics/transcript', { headers })
      ]);

      setExamCard(examCardRes.data);
      setTranscript(transcriptRes.data);
    } catch (error) {
      console.error('Error fetching academic data:', error);
      setMessage('Error loading academic data');
    } finally {
      setLoading(false);
    }
  };

  const downloadExamCard = () => {
    if (!examCard || !examCard.subjects || examCard.subjects.length === 0) {
      alert('No registered subjects found. Please register for subjects first.');
      return;
    }

    // Generate exam card PDF
    const printWindow = window.open('', '', 'height=800,width=900');
    printWindow.document.write('<html><head><title>Exam Card</title>');
    printWindow.document.write(`
      <style>
        body { font-family: Arial, sans-serif; padding: 30px; }
        .header { text-align: center; border-bottom: 3px solid #333; padding-bottom: 15px; margin-bottom: 20px; }
        .header h1 { margin: 0; color: #333; font-size: 26px; }
        .header p { margin: 4px 0; color: #666; font-size: 13px; }
        .student-info { margin: 15px 0; padding: 12px; background: #f5f5f5; border-radius: 5px; }
        .student-info p { margin: 6px 0; font-size: 13px; }
        .student-info strong { display: inline-block; width: 150px; }
        .subjects-section { margin-top: 20px; }
        .subjects-section h3 { color: #333; border-bottom: 2px solid #666; padding-bottom: 8px; margin-bottom: 15px; font-size: 18px; }
        table { width: 100%; border-collapse: collapse; margin-top: 15px; font-size: 12px; }
        th, td { border: 1px solid #333; padding: 8px; text-align: left; }
        th { background-color: #333; color: white; font-weight: bold; font-size: 12px; }
        tr:nth-child(even) { background-color: #f9f9f9; }
        .footer { margin-top: 25px; padding-top: 15px; border-top: 1px solid #ddd; text-align: center; color: #666; font-size: 11px; }
        .badge { display: inline-block; padding: 2px 6px; border-radius: 3px; font-size: 10px; font-weight: bold; }
        .badge-mandatory { background: #4CAF50; color: white; }
        @media print {
          body { padding: 20px; }
          .no-print { display: none; }
          @page { margin: 1cm; }
        }
      </style>
    `);
    printWindow.document.write('</head><body>');
    printWindow.document.write('<div class="header">');
    printWindow.document.write('<h1>EXAMINATION CARD</h1>');
    printWindow.document.write(`<p><strong>Academic Year:</strong> ${examCard.term.academic_year}</p>`);
    printWindow.document.write(`<p><strong>Term:</strong> ${examCard.term.name}</p>`);
    printWindow.document.write(`<p><strong>Generated:</strong> ${new Date(examCard.generated_date).toLocaleDateString()}</p>`);
    printWindow.document.write('</div>');
    
    printWindow.document.write('<div class="student-info">');
    printWindow.document.write(`<p><strong>Student Name:</strong> ${examCard.student.first_name} ${examCard.student.last_name}</p>`);
    printWindow.document.write(`<p><strong>Admission Number:</strong> ${examCard.student.admission_number || examCard.student.roll_number}</p>`);
    printWindow.document.write(`<p><strong>Roll Number:</strong> ${examCard.student.roll_number}</p>`);
    printWindow.document.write(`<p><strong>Class:</strong> ${examCard.student.class_name} ${examCard.student.section || ''}</p>`);
    printWindow.document.write(`<p><strong>Grade Level:</strong> ${examCard.student.grade_level}</p>`);
    printWindow.document.write('</div>');
    
    printWindow.document.write('<div class="subjects-section">');
    printWindow.document.write('<h3>Registered Subjects for Examination</h3>');
    printWindow.document.write('<table>');
    printWindow.document.write('<thead><tr><th>#</th><th>Subject Code</th><th>Subject Name</th><th>Teacher</th><th>Type</th><th>Invigilator</th></tr></thead>');
    printWindow.document.write('<tbody>');
    examCard.subjects.forEach((subject, index) => {
      const typeLabel = subject.is_mandatory ? '<span class="badge badge-mandatory">Mandatory</span>' : 'Optional';
      printWindow.document.write(`
        <tr>
          <td>${index + 1}</td>
          <td>${subject.subject_code}</td>
          <td>${subject.subject_name}</td>
          <td>${subject.teacher_name || 'Not Assigned'}</td>
          <td>${typeLabel}</td>
          <td style="min-width: 120px; height: 40px;"></td>
        </tr>
      `);
    });
    printWindow.document.write('</tbody></table>');
    printWindow.document.write(`<p style="margin-top: 20px;"><strong>Total Subjects:</strong> ${examCard.subjects.length}</p>`);
    printWindow.document.write('<p style="margin-top: 10px; font-size: 12px; color: #666;"><em>Note: Invigilators must sign in the designated column for each subject examination.</em></p>');
    printWindow.document.write('</div>');
    
    printWindow.document.write('<div class="footer">');
    printWindow.document.write('<p><strong>IMPORTANT:</strong> This is an official examination card. Present this card during all examinations.</p>');
    printWindow.document.write('<p>Any tampering or alteration of this document will result in disciplinary action.</p>');
    printWindow.document.write('<p>School Management System - Generated electronically</p>');
    printWindow.document.write('</div>');
    
    printWindow.document.write('</body></html>');
    printWindow.document.close();
    printWindow.print();
  };

  const downloadTranscript = () => {
    if (!transcript || !transcript.grades || Object.keys(transcript.grades).length === 0) {
      alert('No grades found. Your transcript will be available once teachers enter your grades.');
      return;
    }

    // Generate transcript PDF
    const printWindow = window.open('', '', 'height=800,width=900');
    printWindow.document.write('<html><head><title>Academic Transcript</title>');
    printWindow.document.write(`
      <style>
        body { font-family: Arial, sans-serif; padding: 20px; font-size: 11px; }
        .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 15px; }
        .header h1 { margin: 0; color: #333; font-size: 22px; }
        .header p { margin: 3px 0; color: #666; font-size: 11px; }
        .student-info { margin: 10px 0; padding: 8px; background: #f5f5f5; border-radius: 3px; display: grid; grid-template-columns: 1fr 1fr; gap: 5px; }
        .student-info p { margin: 3px 0; font-size: 11px; }
        .student-info strong { display: inline-block; width: 120px; }
        .statistics { margin: 10px 0; padding: 8px; background: #e3f2fd; border-radius: 3px; display: flex; justify-content: space-around; text-align: center; }
        .statistics .stat-item { flex: 1; }
        .statistics .stat-item strong { display: block; font-size: 16px; color: #333; }
        .statistics .stat-item span { font-size: 10px; color: #666; }
        .year-section { margin-top: 15px; }
        .year-section h3 { color: #333; border-bottom: 1px solid #666; padding-bottom: 5px; margin-bottom: 8px; font-size: 14px; }
        table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 10px; }
        th, td { border: 1px solid #333; padding: 4px 6px; text-align: left; }
        th { background-color: #333; color: white; font-weight: bold; font-size: 10px; }
        tr:nth-child(even) { background-color: #f9f9f9; }
        .grade-a { color: #4CAF50; font-weight: bold; }
        .grade-b { color: #2196F3; font-weight: bold; }
        .grade-c { color: #FF9800; font-weight: bold; }
        .grade-d { color: #F44336; font-weight: bold; }
        .remarks-section { margin-top: 15px; }
        .footer { margin-top: 15px; padding-top: 10px; border-top: 1px solid #ddd; text-align: center; color: #666; font-size: 9px; }
        @media print {
          body { padding: 15px; }
          .no-print { display: none; }
          @page { 
            margin: 0.5cm; 
            size: A4;
          }
          table { page-break-inside: auto; }
          tr { page-break-inside: avoid; page-break-after: auto; }
        }
      </style>
    `);
    printWindow.document.write('</head><body>');
    
    printWindow.document.write('<div class="header">');
    printWindow.document.write('<h1>ACADEMIC TRANSCRIPT</h1>');
    printWindow.document.write(`<p><strong>Generated:</strong> ${new Date(transcript.generated_date).toLocaleDateString()}</p>`);
    printWindow.document.write('</div>');
    
    printWindow.document.write('<div class="student-info">');
    printWindow.document.write(`<p><strong>Student Name:</strong> ${transcript.student.first_name} ${transcript.student.last_name}</p>`);
    printWindow.document.write(`<p><strong>Admission No:</strong> ${transcript.student.admission_number || transcript.student.roll_number}</p>`);
    printWindow.document.write(`<p><strong>Roll Number:</strong> ${transcript.student.roll_number}</p>`);
    printWindow.document.write(`<p><strong>Class:</strong> ${transcript.student.class_name} ${transcript.student.section || ''}</p>`);
    printWindow.document.write(`<p><strong>Grade Level:</strong> ${transcript.student.grade_level}</p>`);
    printWindow.document.write(`<p><strong>Date of Birth:</strong> ${transcript.student.date_of_birth ? new Date(transcript.student.date_of_birth).toLocaleDateString() : 'N/A'}</p>`);
    printWindow.document.write('</div>');
    
    printWindow.document.write('<div class="statistics">');
    printWindow.document.write('<div class="stat-item">');
    printWindow.document.write(`<strong>${transcript.statistics.total_subjects}</strong>`);
    printWindow.document.write('<span>Total Subjects</span>');
    printWindow.document.write('</div>');
    printWindow.document.write('<div class="stat-item">');
    printWindow.document.write(`<strong>${transcript.statistics.total_exams}</strong>`);
    printWindow.document.write('<span>Total Exams</span>');
    printWindow.document.write('</div>');
    printWindow.document.write('<div class="stat-item">');
    printWindow.document.write(`<strong>${transcript.statistics.average_percentage}%</strong>`);
    printWindow.document.write('<span>Average</span>');
    printWindow.document.write('</div>');
    printWindow.document.write('</div>');
    
    // Group grades by year
    Object.keys(transcript.grades).sort((a, b) => b - a).forEach(year => {
      const yearGrades = transcript.grades[year];
      printWindow.document.write('<div class="year-section">');
      printWindow.document.write(`<h3>Academic Year ${year}</h3>`);
      printWindow.document.write('<table>');
      printWindow.document.write('<thead><tr><th>Code</th><th>Subject Name</th><th>Exam Type</th><th>Marks</th><th>%</th><th>Grade</th><th>Date</th></tr></thead>');
      printWindow.document.write('<tbody>');
      
      yearGrades.forEach(grade => {
        const percentage = ((grade.marks_obtained / grade.total_marks) * 100).toFixed(1);
        const gradeClass = grade.grade ? `grade-${grade.grade.toLowerCase()}` : '';
        printWindow.document.write(`
          <tr>
            <td>${grade.subject_code}</td>
            <td>${grade.subject_name}</td>
            <td>${grade.exam_type || 'N/A'}</td>
            <td>${grade.marks_obtained}/${grade.total_marks}</td>
            <td>${percentage}%</td>
            <td class="${gradeClass}">${grade.grade || 'N/A'}</td>
            <td>${grade.exam_date ? new Date(grade.exam_date).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: '2-digit' }) : 'N/A'}</td>
          </tr>
        `);
      });
      
      printWindow.document.write('</tbody></table>');
      printWindow.document.write('</div>');
    });
    
    // Add Remarks Section based on average percentage (simplified - no grading scale table)
    const avgPercentage = parseFloat(transcript.statistics.average_percentage);
    let remarkStatus = '';
    let remarkMessage = '';
    let remarkColor = '';
    
    if (avgPercentage >= 0 && avgPercentage <= 40) {
      remarkStatus = 'FAIL';
      remarkMessage = 'Sit for the failed Subjects';
      remarkColor = '#F44336'; // Red
    } else if (avgPercentage > 40 && avgPercentage <= 100) {
      remarkStatus = 'PASS';
      remarkMessage = 'Proceed to Next Level of Study';
      remarkColor = '#4CAF50'; // Green
    }
    
    printWindow.document.write('<div class="remarks-section" style="margin-top: 15px; padding: 8px 10px; border: 2px solid ' + remarkColor + '; border-radius: 3px; background: #f9f9f9;">');
    printWindow.document.write('<h3 style="margin: 0 0 5px 0; color: #333; text-align: center; font-size: 14px; border-bottom: 1px solid #666; padding-bottom: 4px;">REMARKS</h3>');
    printWindow.document.write('<div style="text-align: center; padding: 5px;">');
    printWindow.document.write(`<p style="margin: 3px 0; font-size: 12px;"><strong>Average Score:</strong> <span style="font-size: 14px; color: ${remarkColor}; font-weight: bold;">${avgPercentage}%</span></p>`);
    printWindow.document.write(`<p style="margin: 5px 0; font-size: 13px; font-weight: bold; color: ${remarkColor};">STATUS: ${remarkStatus}</p>`);
    printWindow.document.write(`<p style="margin: 3px 0; font-size: 11px; color: #333;"><strong>Recommendation:</strong> ${remarkMessage}</p>`);
    printWindow.document.write('</div>');
    printWindow.document.write('</div>');
    
    printWindow.document.write('<div class="footer">');
    printWindow.document.write('<p><strong>IMPORTANT:</strong> This is an official academic transcript.</p>');
    printWindow.document.write('<p>School Management System - Generated electronically</p>');
    printWindow.document.write('</div>');
    
    printWindow.document.write('</body></html>');
    printWindow.document.close();
    printWindow.print();
  };

  if (loading) return <div className="loading">Loading academic data...</div>;

  return (
    <div className="academics-container">
      {message && (
        <div className="alert alert-error">{message}</div>
      )}
      
      <div className="academic-tabs">
        <button
          className={`tab ${activeTab === 'subjects' ? 'active' : ''}`}
          onClick={() => setActiveTab('subjects')}
        >
          📚 Registered Subjects
        </button>
        <button
          className={`tab ${activeTab === 'examcard' ? 'active' : ''}`}
          onClick={() => setActiveTab('examcard')}
        >
          📝 Exam Card
        </button>
        <button
          className={`tab ${activeTab === 'transcript' ? 'active' : ''}`}
          onClick={() => setActiveTab('transcript')}
        >
          📊 Transcript
        </button>
      </div>

      <div className="tab-content">
        {activeTab === 'subjects' && (
          <div className="subjects-section">
            <h3>Your Registered Subjects</h3>
            {registeredSubjects.length === 0 ? (
              <div className="no-data">
                <p>📚 You have not registered for any subjects yet.</p>
                <p>Please go to Subject Registration to register for your subjects.</p>
              </div>
            ) : (
              <div className="subjects-grid">
                {registeredSubjects.map((subject, index) => (
                  <div key={index} className="subject-card">
                    <div className="subject-header">
                      <h4>{subject.subject_name}</h4>
                      <span className="subject-code">{subject.subject_code}</span>
                      {subject.is_mandatory && (
                        <span className="mandatory-badge">Mandatory</span>
                      )}
                    </div>
                    <div className="subject-body">
                      <p><strong>Teacher:</strong> {subject.teacher_name || 'Not assigned'}</p>
                      <p><strong>Registered:</strong> {new Date(subject.registration_date).toLocaleDateString()}</p>
                      <p><strong>Status:</strong> 
                        <span className={`status-badge ${subject.status}`}>
                          {subject.status}
                        </span>
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'examcard' && (
          <div className="examcard-section">
            <div className="section-header">
              <h3>Examination Card</h3>
              <button 
                className="btn btn-primary" 
                onClick={downloadExamCard}
                disabled={!examCard || !examCard.subjects || examCard.subjects.length === 0}
              >
                📄 Download Exam Card
              </button>
            </div>
            
            {!examCard || !examCard.subjects || examCard.subjects.length === 0 ? (
              <div className="no-data">
                <p>📝 No exam card available yet.</p>
                <p>Please register for subjects first. Your exam card will be generated automatically based on your registered subjects.</p>
              </div>
            ) : (
              <div className="examcard-preview">
                <div className="examcard-header">
                  <h2>EXAMINATION CARD</h2>
                  <p><strong>Academic Year:</strong> {examCard.term.academic_year}</p>
                  <p><strong>Term:</strong> {examCard.term.name}</p>
                </div>
                <div className="student-details">
                  <p><strong>Name:</strong> {examCard.student.first_name} {examCard.student.last_name}</p>
                  <p><strong>Admission Number:</strong> {examCard.student.roll_number}</p>
                  <p><strong>Class:</strong> {examCard.student.class_name} {examCard.student.section}</p>
                </div>
                <h4>Registered Subjects for Examination:</h4>
                <table className="exam-subjects-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Subject Code</th>
                      <th>Subject Name</th>
                      <th>Teacher</th>
                      <th>Type</th>
                      <th>Invigilator</th>
                    </tr>
                  </thead>
                  <tbody>
                    {examCard.subjects.map((subject, index) => (
                      <tr key={index}>
                        <td>{index + 1}</td>
                        <td>{subject.subject_code}</td>
                        <td>{subject.subject_name}</td>
                        <td>{subject.teacher_name || 'Not Assigned'}</td>
                        <td>
                          {subject.is_mandatory ? (
                            <span className="badge badge-mandatory">Mandatory</span>
                          ) : (
                            <span className="badge badge-optional">Optional</span>
                          )}
                        </td>
                        <td style={{ minWidth: '100px', background: '#f9f9f9' }}>
                          <em style={{ fontSize: '11px', color: '#999' }}>For signature</em>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="total-subjects"><strong>Total Subjects:</strong> {examCard.subjects.length}</p>
                <p style={{ marginTop: '10px', fontSize: '12px', color: '#666', fontStyle: 'italic' }}>
                  Note: Invigilators must sign in the designated column for each subject examination.
                </p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'transcript' && (
          <div className="transcript-section">
            <div className="section-header">
              <h3>Academic Transcript</h3>
              <button 
                className="btn btn-primary" 
                onClick={downloadTranscript}
                disabled={!transcript || !transcript.grades || Object.keys(transcript.grades).length === 0}
              >
                📄 Download Transcript
              </button>
            </div>
            
            {!transcript || !transcript.grades || Object.keys(transcript.grades).length === 0 ? (
              <div className="no-data">
                <p>📊 No grades available yet.</p>
                <p>Your transcript will be available once teachers enter your examination grades.</p>
              </div>
            ) : (
              <div className="transcript-preview">
                <div className="transcript-header">
                  <h2>ACADEMIC TRANSCRIPT</h2>
                </div>
                <div className="student-details">
                  <p><strong>Name:</strong> {transcript.student.first_name} {transcript.student.last_name}</p>
                  <p><strong>Admission Number:</strong> {transcript.student.roll_number}</p>
                  <p><strong>Class:</strong> {transcript.student.class_name} {transcript.student.section}</p>
                </div>
                
                <div className="statistics-box">
                  <h4>Academic Summary</h4>
                  <div className="stats-grid">
                    <div className="stat-item">
                      <span className="stat-value">{transcript.statistics.total_subjects}</span>
                      <span className="stat-label">Total Subjects</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-value">{transcript.statistics.total_exams}</span>
                      <span className="stat-label">Total Exams</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-value">{transcript.statistics.average_percentage}%</span>
                      <span className="stat-label">Average</span>
                    </div>
                  </div>
                </div>

                {Object.keys(transcript.grades).sort((a, b) => b - a).map(year => (
                  <div key={year} className="year-section">
                    <h4>Academic Year {year}</h4>
                    <table className="grades-table">
                      <thead>
                        <tr>
                          <th>Subject Code</th>
                          <th>Subject Name</th>
                          <th>Exam Type</th>
                          <th>Marks</th>
                          <th>Percentage</th>
                          <th>Grade</th>
                          <th>Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {transcript.grades[year].map((grade, index) => {
                          const percentage = ((grade.marks_obtained / grade.total_marks) * 100).toFixed(1);
                          return (
                            <tr key={index}>
                              <td>{grade.subject_code}</td>
                              <td>{grade.subject_name}</td>
                              <td>{grade.exam_type || 'N/A'}</td>
                              <td>{grade.marks_obtained}/{grade.total_marks}</td>
                              <td>{percentage}%</td>
                              <td><strong>{grade.grade || 'N/A'}</strong></td>
                              <td>{grade.exam_date ? new Date(grade.exam_date).toLocaleDateString() : 'N/A'}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default StudentAcademics;
