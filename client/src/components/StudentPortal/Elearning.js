import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';

// Rich Text Editor Component
function RichTextEditor({ value, onChange, placeholder }) {
  const [isFormatting, setIsFormatting] = useState(false);
  const editorRef = React.useRef(null);

  const formatText = (command, value = null) => {
    setIsFormatting(true);
    
    // Save current selection
    const selection = window.getSelection();
    const range = selection.rangeCount > 0 ? selection.getRangeAt(0) : null;
    
    document.execCommand(command, false, value);
    
    // Restore selection if it existed
    if (range) {
      selection.removeAllRanges();
      selection.addRange(range);
    }
    
    setIsFormatting(false);
    
    // Get the updated content and maintain cursor position
    const editor = editorRef.current;
    if (editor && onChange) {
      onChange(editor.innerHTML);
    }
    
    // Keep focus on editor after formatting
    editor.focus();
  };

  const handleInput = (e) => {
    if (!isFormatting && onChange) {
      onChange(e.target.innerHTML);
    }
  };

  const handleKeyDown = (e) => {
    // Handle Enter key to create proper line breaks
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      const selection = window.getSelection();
      const range = selection.getRangeAt(0);
      
      // Create a new line break
      const br1 = document.createElement('br');
      const br2 = document.createElement('br');
      
      range.deleteContents();
      range.insertNode(br2);
      range.insertNode(br1);
      
      // Move cursor after the line breaks
      range.setStartAfter(br2);
      range.setEndAfter(br2);
      selection.removeAllRanges();
      selection.addRange(range);
      
      // Update content
      if (onChange) {
        onChange(editorRef.current.innerHTML);
      }
    }
    
    // Handle Tab key for indentation
    if (e.key === 'Tab') {
      e.preventDefault();
      const selection = window.getSelection();
      const range = selection.getRangeAt(0);
      
      // Insert tab spaces
      const tabSpaces = document.createTextNode('\u00A0\u00A0\u00A0\u00A0');
      range.deleteContents();
      range.insertNode(tabSpaces);
      
      // Move cursor after the inserted spaces
      range.setStartAfter(tabSpaces);
      range.setEndAfter(tabSpaces);
      selection.removeAllRanges();
      selection.addRange(range);
      
      // Update content
      if (onChange) {
        onChange(editorRef.current.innerHTML);
      }
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const text = e.clipboardData.getData('text/plain');
    
    // Insert text at cursor position
    const selection = window.getSelection();
    if (selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      range.deleteContents();
      
      const textNode = document.createTextNode(text);
      range.insertNode(textNode);
      
      // Move cursor after inserted text
      range.setStartAfter(textNode);
      range.setEndAfter(textNode);
      selection.removeAllRanges();
      selection.addRange(range);
    }
    
    // Update content
    if (onChange) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const initializeEditor = () => {
    const editor = editorRef.current;
    if (editor) {
      // Set initial content if empty
      if (!editor.innerHTML.trim() || editor.innerHTML === '<div><br></div>') {
        editor.innerHTML = '';
      }
      
      // Focus and position cursor at the end
      editor.focus();
      
      // Set cursor to the end of content
      const range = document.createRange();
      const selection = window.getSelection();
      
      if (editor.childNodes.length > 0) {
        range.setStart(editor, editor.childNodes.length);
      } else {
        range.setStart(editor, 0);
      }
      range.collapse(true);
      
      selection.removeAllRanges();
      selection.addRange(range);
    }
  };

  React.useEffect(() => {
    // Initialize editor when component mounts
    const timer = setTimeout(initializeEditor, 100);
    return () => clearTimeout(timer);
  }, []);

  React.useEffect(() => {
    // Update editor content when value changes externally
    const editor = editorRef.current;
    if (editor && value !== editor.innerHTML) {
      const selection = window.getSelection();
      const range = selection.rangeCount > 0 ? selection.getRangeAt(0) : null;
      
      editor.innerHTML = value || '';
      
      // Restore cursor position if possible
      if (range) {
        try {
          selection.removeAllRanges();
          selection.addRange(range);
        } catch (e) {
          // If range is invalid, position at end
          initializeEditor();
        }
      }
    }
  }, [value]);

  return (
    <div className="rich-text-container">
      <div className="rich-text-toolbar">
        <div className="toolbar-group">
          <button
            type="button"
            className="toolbar-btn"
            onClick={() => formatText('bold')}
            title="Bold (Ctrl+B)"
          >
            <strong>B</strong>
          </button>
          <button
            type="button"
            className="toolbar-btn"
            onClick={() => formatText('italic')}
            title="Italic (Ctrl+I)"
          >
            <em>I</em>
          </button>
          <button
            type="button"
            className="toolbar-btn"
            onClick={() => formatText('underline')}
            title="Underline (Ctrl+U)"
          >
            <u>U</u>
          </button>
        </div>
        
        <div className="toolbar-group">
          <select
            className="toolbar-select"
            onChange={(e) => formatText('fontSize', e.target.value)}
            defaultValue="3"
            title="Font Size"
          >
            <option value="1">8pt</option>
            <option value="2">10pt</option>
            <option value="3">12pt</option>
            <option value="4">14pt</option>
            <option value="5">18pt</option>
            <option value="6">24pt</option>
            <option value="7">36pt</option>
          </select>
        </div>

        <div className="toolbar-group">
          <button
            type="button"
            className="toolbar-btn"
            onClick={() => formatText('justifyLeft')}
            title="Align Left"
          >
            ⬅️
          </button>
          <button
            type="button"
            className="toolbar-btn"
            onClick={() => formatText('justifyCenter')}
            title="Center"
          >
            ↔️
          </button>
          <button
            type="button"
            className="toolbar-btn"
            onClick={() => formatText('justifyRight')}
            title="Align Right"
          >
            ➡️
          </button>
        </div>

        <div className="toolbar-group">
          <button
            type="button"
            className="toolbar-btn"
            onClick={() => formatText('insertUnorderedList')}
            title="Bullet List"
          >
            • List
          </button>
          <button
            type="button"
            className="toolbar-btn"
            onClick={() => formatText('insertOrderedList')}
            title="Numbered List"
          >
            1. List
          </button>
        </div>

        <div className="toolbar-group">
          <input
            type="color"
            className="toolbar-color"
            onChange={(e) => formatText('foreColor', e.target.value)}
            title="Text Color"
          />
          <button
            type="button"
            className="toolbar-btn"
            onClick={() => formatText('removeFormat')}
            title="Clear Formatting"
          >
            Clear
          </button>
        </div>
      </div>

      <div
        ref={editorRef}
        className="rich-text-editor"
        contentEditable
        onInput={handleInput}
        onKeyDown={handleKeyDown}
        onPaste={handlePaste}
        data-placeholder={placeholder}
        suppressContentEditableWarning={true}
        spellCheck={true}
      />
      
      <div className="editor-footer" style={{ display: 'none' }}>
        <small>💡 Tip: Use Ctrl+B for bold, Ctrl+I for italic, Ctrl+U for underline, Tab for indent</small>
      </div>
    </div>
  );
}

// Countdown Timer Component
function CountdownTimer({ dueDate, isOverdue }) {
  const [timeLeft, setTimeLeft] = useState('Loading...');
  const [isUrgent, setIsUrgent] = useState(false);

  useEffect(() => {
    if (!dueDate) {
      setTimeLeft('No due date');
      return;
    }

    const calculateTimeLeft = () => {
      const now = new Date().getTime();
      const due = new Date(dueDate).getTime();
      const difference = due - now;

      if (difference > 0) {
        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((difference % (1000 * 60)) / 1000);

        // Check if 30 minutes or less remaining
        const totalMinutesLeft = Math.floor(difference / (1000 * 60));
        setIsUrgent(totalMinutesLeft <= 30);

        if (days > 0) {
          setTimeLeft(`${days}d ${hours}h ${minutes}m`);
        } else if (hours > 0) {
          setTimeLeft(`${hours}h ${minutes}m ${seconds}s`);
        } else if (minutes > 0) {
          setTimeLeft(`${minutes}m ${seconds}s`);
        } else if (seconds > 0) {
          setTimeLeft(`${seconds}s`);
        } else {
          setTimeLeft('OVERDUE');
        }
      } else {
        setTimeLeft('OVERDUE');
        setIsUrgent(false);
      }
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);

    return () => clearInterval(timer);
  }, [dueDate]);

  if (isOverdue) {
    return (
      <div className="countdown-timer overdue">
        <span className="countdown-label">⚠️ OVERDUE</span>
      </div>
    );
  }

  return (
    <div className={`countdown-timer ${isUrgent ? 'urgent' : ''}`}>
      <span className="countdown-label">⏰ Time Left:</span>
      <span className="countdown-value">{timeLeft}</span>
    </div>
  );
}

function StudentElearning({ studentInfo }) {
  const [activeTab, setActiveTab] = useState('calendar');
  const [assignments, setAssignments] = useState([]);
  const [cats, setCats] = useState([]);
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('all');
  const [subjects, setSubjects] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [showEventModal, setShowEventModal] = useState(false);
  const [selectedDateEvents, setSelectedDateEvents] = useState([]);

  useEffect(() => {
    fetchElearningData();
  }, []);

  const fetchElearningData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      // First get current term
      const currentTermRes = await axios.get('/api/subject-registrations/current-term', { headers }).catch(() => ({ data: null }));
      const currentTerm = currentTermRes.data;

      let registeredSubjects = [];
      if (studentInfo && currentTerm) {
        // Get only registered subjects for current term
        const registrationsRes = await axios.get(
          `/api/subject-registrations/student/${studentInfo.id}?termId=${currentTerm.id}`,
          { headers }
        ).catch(() => ({ data: [] }));
        registeredSubjects = registrationsRes.data;
      }

      const [assignmentsRes, catsRes, notesRes] = await Promise.all([
        axios.get('/api/elearning/assignments', { headers }).catch(() => ({ data: [] })),
        axios.get('/api/elearning/cats', { headers }).catch(() => ({ data: [] })),
        axios.get('/api/elearning/notes', { headers }).catch(() => ({ data: [] }))
      ]);

      setAssignments(assignmentsRes.data || []);
      setCats(catsRes.data || []);
      setNotes(notesRes.data || []);
      setSubjects(registeredSubjects || []);
    } catch (error) {
      console.error('Error fetching e-learning data:', error);
      // Don't show error message if data is just empty
      setAssignments([]);
      setCats([]);
      setNotes([]);
      setSubjects([]);
    } finally {
      setLoading(false);
    }
  };

  // Submission modal states
  const [showSubmissionModal, setShowSubmissionModal] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [submissionData, setSubmissionData] = useState({
    submission_file: '',
    submission_text: '',
    submission_type: 'file' // 'file', 'text', or 'both'
  });

  const openSubmissionModal = (assignment) => {
    setSelectedAssignment(assignment);
    setSubmissionData({
      submission_file: '',
      submission_text: '',
      submission_type: assignment.submission_type || 'file'
    });
    setShowSubmissionModal(true);
  };

  const handleSubmissionFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setSubmissionData(prev => ({
        ...prev,
        submission_file: event.target.result
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmissionInputChange = (e) => {
    const { name, value } = e.target;
    setSubmissionData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmitAssignment = async (e) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      // Validate that at least one submission method is provided
      const textContent = submissionData.submission_text.replace(/<[^>]*>/g, '').trim();
      
      if (!submissionData.submission_file && !textContent) {
        setMessage('Please provide either a file upload or type your assignment in the text editor');
        return;
      }

      await axios.post(
        `/api/elearning/assignments/${selectedAssignment.id}/submit`,
        submissionData,
        { headers }
      );

      setMessage('Assignment submitted successfully!');
      setShowSubmissionModal(false);
      fetchElearningData();
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Error submitting assignment:', error);
      setMessage('Error submitting assignment. Please try again.');
    }
  };

  const downloadFile = (fileData, fileName) => {
    try {
      if (!fileData) {
        setMessage('No file available for download');
        return;
      }

      let downloadUrl;
      let finalFileName = fileName;

      // Check if fileData is a base64 data URL
      if (fileData.startsWith('data:')) {
        // Extract the file type from the data URL
        const mimeTypeMatch = fileData.match(/data:([^;]+);/);
        const mimeType = mimeTypeMatch ? mimeTypeMatch[1] : 'application/octet-stream';
        
        // Determine file extension from MIME type
        let extension = '.pdf'; // default
        if (mimeType.includes('pdf')) extension = '.pdf';
        else if (mimeType.includes('word') || mimeType.includes('msword')) extension = '.doc';
        else if (mimeType.includes('wordprocessingml')) extension = '.docx';
        else if (mimeType.includes('text')) extension = '.txt';
        else if (mimeType.includes('jpeg') || mimeType.includes('jpg')) extension = '.jpg';
        else if (mimeType.includes('png')) extension = '.png';

        // Ensure fileName has correct extension
        if (!finalFileName.toLowerCase().endsWith(extension.toLowerCase())) {
          // Remove any existing extension and add the correct one
          finalFileName = finalFileName.replace(/\.[^/.]+$/, '') + extension;
        }

        // Convert base64 to blob
        try {
          const base64Data = fileData.split(',')[1];
          const byteCharacters = atob(base64Data);
          const byteNumbers = new Array(byteCharacters.length);
          
          for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i);
          }
          
          const byteArray = new Uint8Array(byteNumbers);
          const blob = new Blob([byteArray], { type: mimeType });
          downloadUrl = URL.createObjectURL(blob);
        } catch (error) {
          console.error('Error processing base64 data:', error);
          setMessage('Error processing file data');
          return;
        }
      } else {
        // If it's already a URL, use it directly
        downloadUrl = fileData;
      }

      // Create download link
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = finalFileName;
      link.style.display = 'none';
      
      // Add to DOM, click, and remove
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Clean up object URL if we created one
      if (fileData.startsWith('data:')) {
        setTimeout(() => URL.revokeObjectURL(downloadUrl), 100);
      }

      setMessage(`Downloaded: ${finalFileName}`);
      setTimeout(() => setMessage(''), 3000);

    } catch (error) {
      console.error('Error downloading file:', error);
      setMessage('Error downloading file. Please try again.');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const previewFile = (fileData, fileName) => {
    try {
      if (!fileData) {
        setMessage('No file available for preview');
        return;
      }

      if (fileData.startsWith('data:')) {
        // For base64 data URLs, open in new tab for preview
        const newWindow = window.open();
        newWindow.document.write(`
          <html>
            <head>
              <title>Preview: ${fileName}</title>
              <style>
                body { margin: 0; padding: 20px; font-family: Arial, sans-serif; }
                iframe { width: 100%; height: 90vh; border: none; }
                .header { background: #f5f5f5; padding: 10px; margin-bottom: 10px; border-radius: 5px; }
              </style>
            </head>
            <body>
              <div class="header">
                <h3>📄 ${fileName}</h3>
                <button onclick="window.close()" style="float: right; padding: 5px 10px;">Close Preview</button>
              </div>
              <iframe src="${fileData}"></iframe>
            </body>
          </html>
        `);
      } else {
        // For regular URLs, open directly
        window.open(fileData, '_blank');
      }
    } catch (error) {
      console.error('Error previewing file:', error);
      setMessage('Error previewing file. Try downloading instead.');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: { class: 'badge-warning', text: 'Pending' },
      submitted: { class: 'badge-info', text: 'Submitted' },
      graded: { class: 'badge-success', text: 'Graded' },
      late: { class: 'badge-danger', text: 'Late' }
    };
    return badges[status] || badges.pending;
  };

  const filterBySubject = (items) => {
    if (selectedSubject === 'all') return items;
    return items.filter(item => item.subject_id === parseInt(selectedSubject));
  };

  const isOverdue = (dueDate) => {
    return new Date(dueDate) < new Date();
  };

  // Calendar functions
  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();
    
    return { daysInMonth, startingDayOfWeek, year, month };
  };

  const getEventsForDate = (date) => {
    const dateStr = date.toISOString().split('T')[0];
    const events = [];

    // Check assignments
    assignments.forEach(assignment => {
      const dueDate = new Date(assignment.due_date).toISOString().split('T')[0];
      if (dueDate === dateStr) {
        events.push({
          type: 'assignment',
          title: assignment.title,
          subject: assignment.subject_name,
          data: assignment,
          color: '#ff9800'
        });
      }
    });

    // Check CATs
    cats.forEach(cat => {
      const testDate = new Date(cat.test_date).toISOString().split('T')[0];
      if (testDate === dateStr) {
        events.push({
          type: 'cat',
          title: cat.title,
          subject: cat.subject_name,
          data: cat,
          color: '#2196f3'
        });
      }
    });

    return events;
  };

  const handleDateClick = (day) => {
    const clickedDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    setSelectedDate(clickedDate);
    const events = getEventsForDate(clickedDate);
    setSelectedDateEvents(events);
    setShowEventModal(true);
  };

  const changeMonth = (direction) => {
    const newMonth = new Date(currentMonth);
    newMonth.setMonth(currentMonth.getMonth() + direction);
    setCurrentMonth(newMonth);
  };

  const hasEventsOnDate = (day) => {
    const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    return getEventsForDate(date).length > 0;
  };

  const isToday = (day) => {
    const today = new Date();
    const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    return date.toDateString() === today.toDateString();
  };

  if (loading) return <div className="loading">Loading e-learning content...</div>;

  return (
    <div className="elearning-container">
      <div className="elearning-header">
        <h2>📚 E-Learning Platform</h2>
        <div className="subject-filter">
          <label>Filter by Subject:</label>
          <select 
            value={selectedSubject} 
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="subject-select"
          >
            <option value="all">All Subjects</option>
            {subjects.map(subject => (
              <option key={subject.subject_id} value={subject.subject_id}>
                {subject.subject_name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {message && (
        <div className={`alert ${message.includes('Error') ? 'alert-error' : 'alert-success'}`}>
          {message}
        </div>
      )}

      <div className="elearning-tabs">
        <button
          className={`tab ${activeTab === 'calendar' ? 'active' : ''}`}
          onClick={() => setActiveTab('calendar')}
        >
          📅 Calendar
        </button>
        <button
          className={`tab ${activeTab === 'assignments' ? 'active' : ''}`}
          onClick={() => setActiveTab('assignments')}
        >
          📝 Assignments ({filterBySubject(assignments).length})
        </button>
        <button
          className={`tab ${activeTab === 'cats' ? 'active' : ''}`}
          onClick={() => setActiveTab('cats')}
        >
          📊 CATs ({filterBySubject(cats).length})
        </button>
        <button
          className={`tab ${activeTab === 'notes' ? 'active' : ''}`}
          onClick={() => setActiveTab('notes')}
        >
          📖 Notes ({filterBySubject(notes).length})
        </button>
      </div>

      <div className="tab-content">
        {activeTab === 'calendar' && (
          <div className="calendar-section">
            <div className="calendar-header">
              <button className="btn btn-secondary" onClick={() => changeMonth(-1)}>
                ← Previous
              </button>
              <h3>
                {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </h3>
              <button className="btn btn-secondary" onClick={() => changeMonth(1)}>
                Next →
              </button>
            </div>

            <div className="calendar-grid">
              <div className="calendar-day-header">Sun</div>
              <div className="calendar-day-header">Mon</div>
              <div className="calendar-day-header">Tue</div>
              <div className="calendar-day-header">Wed</div>
              <div className="calendar-day-header">Thu</div>
              <div className="calendar-day-header">Fri</div>
              <div className="calendar-day-header">Sat</div>

              {(() => {
                const { daysInMonth, startingDayOfWeek } = getDaysInMonth(currentMonth);
                const days = [];

                // Empty cells for days before month starts
                for (let i = 0; i < startingDayOfWeek; i++) {
                  days.push(<div key={`empty-${i}`} className="calendar-day empty"></div>);
                }

                // Days of the month
                for (let day = 1; day <= daysInMonth; day++) {
                  const hasEvents = hasEventsOnDate(day);
                  const isTodayDate = isToday(day);
                  
                  days.push(
                    <div
                      key={day}
                      className={`calendar-day ${hasEvents ? 'has-events' : ''} ${isTodayDate ? 'today' : ''}`}
                      onClick={() => handleDateClick(day)}
                    >
                      <span className="day-number">{day}</span>
                      {hasEvents && <span className="event-indicator">●</span>}
                    </div>
                  );
                }

                return days;
              })()}
            </div>

            <div className="calendar-legend">
              <div className="legend-item">
                <span className="legend-dot today-dot"></span>
                <span>Today</span>
              </div>
              <div className="legend-item">
                <span className="legend-dot event-dot"></span>
                <span>Has Events</span>
              </div>
              <div className="legend-item">
                <span className="legend-color assignment-color"></span>
                <span>Assignment Due</span>
              </div>
              <div className="legend-item">
                <span className="legend-color cat-color"></span>
                <span>CAT Scheduled</span>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'assignments' && (
          <div className="assignments-section">
            <h3>Assignments</h3>
            {filterBySubject(assignments).length === 0 ? (
              <div className="no-data">
                <p>📝 No assignments available yet.</p>
                <p>Your teachers will post assignments here.</p>
              </div>
            ) : (
              <div className="items-grid">
                {filterBySubject(assignments).map((assignment) => (
                  <div key={assignment.id} className="item-card assignment-card">
                    <div className="item-header">
                      <h4>{assignment.title}</h4>
                      <span className={`badge ${getStatusBadge(assignment.submission_status).class}`}>
                        {getStatusBadge(assignment.submission_status).text}
                      </span>
                    </div>
                    <div className="item-body">
                      <p className="subject-tag">
                        <strong>Subject:</strong> {assignment.subject_name}
                      </p>
                      <p className="description">{assignment.description}</p>
                      <div className="item-meta">
                        <p><strong>Posted:</strong> {new Date(assignment.created_at).toLocaleDateString()}</p>
                        <p className={isOverdue(assignment.due_date) ? 'text-danger' : ''}>
                          <strong>Due:</strong> {new Date(assignment.due_date).toLocaleDateString()}
                          {isOverdue(assignment.due_date) && ' ⚠️ Overdue'}
                        </p>
                        <p><strong>Total Marks:</strong> {assignment.total_marks}</p>
                        <CountdownTimer 
                          dueDate={assignment.due_date} 
                          isOverdue={isOverdue(assignment.due_date)}
                        />
                      </div>
                      {assignment.attachment_url && (
                        <div className="assignment-actions">
                          <button
                            className="btn btn-sm btn-info"
                            onClick={() => previewFile(assignment.attachment_url, assignment.title)}
                            style={{marginRight: '5px'}}
                          >
                            👁️ Preview
                          </button>
                          <button
                            className="btn btn-sm btn-secondary"
                            onClick={() => downloadFile(assignment.attachment_url, `${assignment.title}.pdf`)}
                          >
                            📎 Download
                          </button>
                        </div>
                      )}
                    </div>
                    <div className="item-footer">
                      {assignment.submission_status === 'submitted' || assignment.submission_status === 'graded' ? (
                        <div className="submission-info">
                          <p>✅ Submitted on {new Date(assignment.submitted_at).toLocaleDateString()}</p>
                          {assignment.submission_status === 'graded' && (
                            <p className="grade-info">
                              <strong>Grade:</strong> {assignment.marks_obtained}/{assignment.total_marks}
                            </p>
                          )}
                        </div>
                      ) : (
                        <button
                          className="btn btn-primary"
                          onClick={() => openSubmissionModal(assignment)}
                          disabled={isOverdue(assignment.due_date)}
                        >
                          📤 Submit Assignment
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'cats' && (
          <div className="cats-section">
            <h3>Continuous Assessment Tests (CATs)</h3>
            {filterBySubject(cats).length === 0 ? (
              <div className="no-data">
                <p>📊 No CATs available yet.</p>
                <p>Your teachers will post CAT schedules and materials here.</p>
              </div>
            ) : (
              <div className="items-grid">
                {filterBySubject(cats).map((cat) => (
                  <div key={cat.id} className="item-card cat-card">
                    <div className="item-header">
                      <h4>{cat.title}</h4>
                      <span className={`badge ${getStatusBadge(cat.status).class}`}>
                        {getStatusBadge(cat.status).text}
                      </span>
                    </div>
                    <div className="item-body">
                      <p className="subject-tag">
                        <strong>Subject:</strong> {cat.subject_name}
                      </p>
                      <p className="description">{cat.description}</p>
                      <div className="item-meta">
                        <p><strong>Test Date:</strong> {new Date(cat.test_date).toLocaleDateString()}</p>
                        <p><strong>Duration:</strong> {cat.duration} minutes</p>
                        <p><strong>Total Marks:</strong> {cat.total_marks}</p>
                        <CountdownTimer 
                          dueDate={cat.test_date} 
                          isOverdue={new Date(cat.test_date) < new Date()}
                        />
                      </div>
                      {cat.attachment_url && (
                        <div className="assignment-actions">
                          <button
                            className="btn btn-sm btn-info"
                            onClick={() => previewFile(cat.attachment_url, cat.title)}
                            style={{marginRight: '5px'}}
                          >
                            👁️ Preview
                          </button>
                          <button
                            className="btn btn-sm btn-secondary"
                            onClick={() => downloadFile(cat.attachment_url, `${cat.title}.pdf`)}
                          >
                            📎 Download
                          </button>
                        </div>
                      )}
                    </div>
                    {cat.status === 'graded' && (
                      <div className="item-footer">
                        <div className="grade-info">
                          <strong>Your Score:</strong> {cat.marks_obtained}/{cat.total_marks} 
                          ({((cat.marks_obtained / cat.total_marks) * 100).toFixed(1)}%)
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'notes' && (
          <div className="notes-section">
            <h3>Study Notes</h3>
            {filterBySubject(notes).length === 0 ? (
              <div className="no-data">
                <p>📖 No notes available yet.</p>
                <p>Your teachers will upload study materials here.</p>
              </div>
            ) : (
              <div className="items-grid">
                {filterBySubject(notes).map((note) => (
                  <div key={note.id} className="item-card note-card">
                    <div className="item-header">
                      <h4>{note.title}</h4>
                      <span className="badge badge-info">{note.category || 'General'}</span>
                    </div>
                    <div className="item-body">
                      <p className="subject-tag">
                        <strong>Subject:</strong> {note.subject_name}
                      </p>
                      <p className="description">{note.description}</p>
                      <div className="item-meta">
                        <p><strong>Uploaded:</strong> {new Date(note.created_at).toLocaleDateString()}</p>
                        <p><strong>Teacher:</strong> {note.teacher_name}</p>
                      </div>
                    </div>
                    <div className="item-footer">
                      {note.attachment_url && (
                        <div className="assignment-actions">
                          <button
                            className="btn btn-sm btn-info"
                            onClick={() => previewFile(note.attachment_url, note.title)}
                            style={{marginRight: '5px'}}
                          >
                            👁️ Preview
                          </button>
                          <button
                            className="btn btn-primary"
                            onClick={() => downloadFile(note.attachment_url, `${note.title}.pdf`)}
                          >
                            📥 Download
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Event Modal */}
      {showEventModal && (
        <div className="modal-overlay" onClick={() => setShowEventModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>
                Events on {selectedDate?.toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </h3>
              <button className="modal-close" onClick={() => setShowEventModal(false)}>
                ✕
              </button>
            </div>
            <div className="modal-body">
              {selectedDateEvents.length === 0 ? (
                <div className="no-events">
                  <p>📅 No events scheduled for this day</p>
                </div>
              ) : (
                <div className="events-list">
                  {selectedDateEvents.map((event, index) => (
                    <div key={index} className="event-item" style={{ borderLeftColor: event.color }}>
                      <div className="event-type-badge" style={{ backgroundColor: event.color }}>
                        {event.type === 'assignment' ? '📝 Assignment' : '📊 CAT'}
                      </div>
                      <h4>{event.title}</h4>
                      <p className="event-subject">
                        <strong>Subject:</strong> {event.subject}
                      </p>
                      {event.type === 'assignment' && (
                        <>
                          <p className="event-description">{event.data.description}</p>
                          <p><strong>Total Marks:</strong> {event.data.total_marks}</p>
                          <p>
                            <strong>Status:</strong>{' '}
                            <span className={`badge ${getStatusBadge(event.data.submission_status).class}`}>
                              {getStatusBadge(event.data.submission_status).text}
                            </span>
                          </p>
                          {event.data.attachment_url && (
                            <button
                              className="btn btn-sm btn-secondary"
                              onClick={() => downloadFile(event.data.attachment_url, `${event.data.title}.pdf`)}
                            >
                              📎 Download Assignment
                            </button>
                          )}
                          {event.data.submission_status === 'pending' && (
                            <button
                              className="btn btn-sm btn-primary"
                              onClick={() => {
                                setShowEventModal(false);
                                openSubmissionModal(event.data);
                              }}
                            >
                              📤 Submit Assignment
                            </button>
                          )}
                        </>
                      )}
                      {event.type === 'cat' && (
                        <>
                          <p className="event-description">{event.data.description}</p>
                          <p><strong>Duration:</strong> {event.data.duration} minutes</p>
                          <p><strong>Total Marks:</strong> {event.data.total_marks}</p>
                          {event.data.attachment_url && (
                            <button
                              className="btn btn-sm btn-secondary"
                              onClick={() => downloadFile(event.data.attachment_url, `${event.data.title}.pdf`)}
                            >
                              📎 Download CAT Materials
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Assignment Submission Modal */}
      {showSubmissionModal && selectedAssignment && (
        <div className="modal-overlay" onClick={() => setShowSubmissionModal(false)}>
          <div className="modal-content submission-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>📤 Submit Assignment: {selectedAssignment.title}</h3>
              <button className="modal-close" onClick={() => setShowSubmissionModal(false)}>
                ✕
              </button>
            </div>
            <div className="modal-body">
              <div className="assignment-info">
                <div className="info-row">
                  <strong>Subject:</strong> {selectedAssignment.subject_name}
                </div>
                <div className="info-row">
                  <strong>Due Date:</strong> {new Date(selectedAssignment.due_date).toLocaleDateString()}
                </div>
                <div className="info-row">
                  <strong>Total Marks:</strong> {selectedAssignment.total_marks}
                </div>
                <div className="info-row">
                  <strong>Description:</strong> {selectedAssignment.description}
                </div>
              </div>

              <form onSubmit={handleSubmitAssignment}>
                {/* Always show file upload option */}
                <div className="form-group">
                  <label>Upload File</label>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png"
                    onChange={handleSubmissionFileUpload}
                  />
                  <small style={{ color: '#666', fontSize: '11px' }}>
                    Accepted formats: PDF, DOC, DOCX, TXT, JPG, PNG (Max 10MB)
                  </small>
                  {submissionData.submission_file && (
                    <div className="file-preview">
                      ✅ File selected and ready for upload
                    </div>
                  )}
                </div>

                {/* Always show rich text editor */}
                <div className="form-group">
                  <label>Type Your Assignment (Microsoft Word Format)</label>
                  <RichTextEditor
                    value={submissionData.submission_text}
                    onChange={(content) => setSubmissionData(prev => ({
                      ...prev,
                      submission_text: content
                    }))}
                    placeholder="Type your assignment here... Use the toolbar above to format your text like Microsoft Word."
                  />
                </div>

                <div className="form-actions">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowSubmissionModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    📤 Submit Assignment
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default StudentElearning;
