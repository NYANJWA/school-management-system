import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Dashboard.css';

function TeacherElearning({ user }) {
  const [activeTab, setActiveTab] = useState('assignments');
  const [mySubjects, setMySubjects] = useState([]);
  const [availableClasses, setAvailableClasses] = useState([]);
  const [subjectsForClass, setSubjectsForClass] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [cats, setCats] = useState([]);
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadType, setUploadType] = useState('');
  const [showSubmissionsModal, setShowSubmissionsModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [showExtendModal, setShowExtendModal] = useState(false);
  const [extensionData, setExtensionData] = useState({
    new_due_date: '',
    new_test_date: '',
    extension_reason: ''
  });

  // Form states
  const [formData, setFormData] = useState({
    class_id: '',
    subject_id: '',
    title: '',
    description: '',
    due_date: '',
    test_date: '',
    duration: 60,
    total_marks: 100,
    category: '',
    attachment_url: '',
    submission_type: 'file' // 'file' or 'text'
  });

  useEffect(() => {
    fetchTeacherData();
  }, []);

  const fetchTeacherData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      // Get teacher's assigned subjects (from timetable)
      const mySubjectsRes = await axios.get('/api/teacher-subjects/my-subjects', { headers });
      setMySubjects(mySubjectsRes.data);

      // Get unique classes from teacher's subjects
      const uniqueClasses = [];
      const classMap = new Map();
      
      mySubjectsRes.data.forEach(subject => {
        const classKey = `${subject.class_id}`;
        if (!classMap.has(classKey)) {
          classMap.set(classKey, {
            id: subject.class_id,
            name: subject.class_name,
            section: subject.class_section,
            grade_level: subject.grade_level
          });
          uniqueClasses.push(classMap.get(classKey));
        }
      });
      
      setAvailableClasses(uniqueClasses);

      // Fetch existing content
      const [assignmentsRes, catsRes, notesRes] = await Promise.all([
        axios.get('/api/elearning/teacher/my-assignments', { headers }).catch(() => ({ data: [] })),
        axios.get('/api/elearning/teacher/my-cats', { headers }).catch(() => ({ data: [] })),
        axios.get('/api/elearning/teacher/my-notes', { headers }).catch(() => ({ data: [] }))
      ]);

      setAssignments(assignmentsRes.data || []);
      setCats(catsRes.data || []);
      setNotes(notesRes.data || []);

    } catch (error) {
      console.error('Error fetching teacher data:', error);
      setMessage('Error loading data');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // When class is selected, filter subjects for that class
    if (name === 'class_id') {
      const classSubjects = mySubjects.filter(subject => subject.class_id === parseInt(value));
      setSubjectsForClass(classSubjects);
      // Reset subject selection when class changes
      setFormData(prev => ({
        ...prev,
        subject_id: ''
      }));
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setFormData(prev => ({
        ...prev,
        attachment_url: event.target.result
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      let endpoint = '';
      let data = {};

      if (uploadType === 'assignment') {
        endpoint = '/api/elearning/teacher/assignments';
        data = {
          class_id: formData.class_id,
          subject_id: formData.subject_id,
          title: formData.title,
          description: formData.description,
          due_date: formData.due_date,
          total_marks: formData.total_marks,
          attachment_url: formData.attachment_url,
          submission_type: formData.submission_type
        };
      } else if (uploadType === 'cat') {
        endpoint = '/api/elearning/teacher/cats';
        data = {
          class_id: formData.class_id,
          subject_id: formData.subject_id,
          title: formData.title,
          description: formData.description,
          test_date: formData.test_date,
          duration: formData.duration,
          total_marks: formData.total_marks,
          attachment_url: formData.attachment_url,
          submission_type: formData.submission_type
        };
      } else if (uploadType === 'note') {
        endpoint = '/api/elearning/teacher/notes';
        data = {
          class_id: formData.class_id,
          subject_id: formData.subject_id,
          title: formData.title,
          description: formData.description,
          category: formData.category,
          attachment_url: formData.attachment_url
        };
      }

      await axios.post(endpoint, data, { headers });

      setMessage(`${uploadType.charAt(0).toUpperCase() + uploadType.slice(1)} uploaded successfully!`);
      setShowUploadModal(false);
      resetForm();
      fetchTeacherData();

      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Error uploading:', error);
      setMessage('Error uploading content. Please try again.');
    }
  };

  const resetForm = () => {
    setFormData({
      class_id: '',
      subject_id: '',
      title: '',
      description: '',
      due_date: '',
      test_date: '',
      duration: 60,
      total_marks: 100,
      category: '',
      attachment_url: '',
      submission_type: 'file'
    });
    setSubjectsForClass([]);
  };

  const openUploadModal = (type) => {
    setUploadType(type);
    resetForm();
    setShowUploadModal(true);
  };

  const fetchSubmissions = async (itemId, itemType) => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      
      console.log(`Fetching submissions for ${itemType} ID: ${itemId}`);
      
      const response = await axios.get(`/api/elearning/teacher/${itemType}s/${itemId}/submissions`, { headers });
      
      console.log(`Submissions response:`, response.data);
      
      setSubmissions(response.data);
      setShowSubmissionsModal(true);
    } catch (error) {
      console.error('Error fetching submissions:', error);
      
      let errorMessage = 'Error loading submissions';
      
      if (error.response) {
        // Server responded with error status
        const status = error.response.status;
        const data = error.response.data;
        
        if (status === 404) {
          errorMessage = `${itemType.charAt(0).toUpperCase() + itemType.slice(1)} not found or you don't have permission to view it`;
        } else if (status === 401) {
          errorMessage = 'Authentication failed. Please login again.';
        } else if (status === 403) {
          errorMessage = 'You don\'t have permission to view submissions for this item';
        } else if (data && data.error) {
          errorMessage = `Error: ${data.error}`;
        } else {
          errorMessage = `Server error (${status}). Please try again.`;
        }
      } else if (error.request) {
        // Network error
        errorMessage = 'Network error. Please check your connection and try again.';
      }
      
      setMessage(errorMessage);
      setTimeout(() => setMessage(''), 5000);
    }
  };

  const handleExtendDeadline = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      
      const endpoint = selectedItem.type === 'assignment' 
        ? `/api/elearning/teacher/assignments/${selectedItem.id}/extend`
        : `/api/elearning/teacher/cats/${selectedItem.id}/extend`;
      
      await axios.put(endpoint, extensionData, { headers });
      
      // Close all modals immediately
      setShowExtendModal(false);
      setShowSubmissionsModal(false);
      
      // Show success message
      setMessage('Extended Successfully! Students have been notified.');
      
      // Refresh the data
      fetchTeacherData();
      
      // Clear the message after 3 seconds
      setTimeout(() => setMessage(''), 3000);
      
    } catch (error) {
      console.error('Error extending deadline:', error);
      setMessage('Error extending deadline');
      
      // Clear error message after 3 seconds
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const downloadSubmission = (submissionUrl, studentName, title) => {
    const link = document.createElement('a');
    link.href = submissionUrl;
    link.download = `${studentName}_${title}_submission`;
    link.click();
  };

  const gradeSubmission = async (submissionId, marks) => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      
      await axios.put(`/api/elearning/teacher/submissions/${submissionId}/grade`, 
        { marks_obtained: marks }, { headers });
      
      setMessage('Submission graded successfully!');
      fetchSubmissions(selectedItem.id, selectedItem.type);
      
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Error grading submission:', error);
      setMessage('Error grading submission');
    }
  };

  const handleDelete = async (type, id) => {
    if (!window.confirm(`Are you sure you want to delete this ${type}?`)) return;

    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      await axios.delete(`/api/elearning/teacher/${type}s/${id}`, { headers });

      setMessage(`${type.charAt(0).toUpperCase() + type.slice(1)} deleted successfully!`);
      fetchTeacherData();

      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Error deleting:', error);
      setMessage('Error deleting content');
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="main-content">
      <div className="container">
        <div className="dashboard-header">
          <h1>📚 E-Learning Management</h1>
          <p className="welcome-text">Upload and manage assignments, CATs, and study notes</p>
        </div>

        {message && (
          <div className={`alert ${message.includes('Error') ? 'alert-error' : 'alert-success'}`}>
            {message}
          </div>
        )}

        <div className="elearning-tabs">
          <button
            className={`tab ${activeTab === 'assignments' ? 'active' : ''}`}
            onClick={() => setActiveTab('assignments')}
          >
            📝 Assignments ({assignments.length})
          </button>
          <button
            className={`tab ${activeTab === 'cats' ? 'active' : ''}`}
            onClick={() => setActiveTab('cats')}
          >
            📊 CATs ({cats.length})
          </button>
          <button
            className={`tab ${activeTab === 'notes' ? 'active' : ''}`}
            onClick={() => setActiveTab('notes')}
          >
            📖 Notes ({notes.length})
          </button>
        </div>

        <div className="upload-actions">
          {activeTab === 'assignments' && (
            <button className="btn btn-primary" onClick={() => openUploadModal('assignment')}>
              ➕ Upload Assignment
            </button>
          )}
          {activeTab === 'cats' && (
            <button className="btn btn-primary" onClick={() => openUploadModal('cat')}>
              ➕ Create CAT
            </button>
          )}
          {activeTab === 'notes' && (
            <button className="btn btn-primary" onClick={() => openUploadModal('note')}>
              ➕ Upload Notes
            </button>
          )}
        </div>

        <div className="tab-content">
          {activeTab === 'assignments' && (
            <div className="card">
              <h2>My Assignments</h2>
              {assignments.length === 0 ? (
                <div className="no-data">
                  <p>No assignments uploaded yet</p>
                  <small>Click "Upload Assignment" to create one</small>
                </div>
              ) : (
                <div className="table-responsive">
                  <table>
                    <thead>
                      <tr>
                        <th>Title</th>
                        <th>Class</th>
                        <th>Subject</th>
                        <th>Due Date</th>
                        <th>Marks</th>
                        <th>Submissions</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {assignments.map((assignment) => (
                        <tr key={assignment.id}>
                          <td>{assignment.title}</td>
                          <td>{assignment.class_name}</td>
                          <td>{assignment.subject_name}</td>
                          <td>{new Date(assignment.due_date).toLocaleDateString()}</td>
                          <td>{assignment.total_marks}</td>
                          <td>{assignment.submission_count || 0}</td>
                          <td>
                            <button
                              className="btn btn-sm btn-primary"
                              onClick={() => {
                                setSelectedItem({id: assignment.id, type: 'assignment', title: assignment.title});
                                fetchSubmissions(assignment.id, 'assignment');
                              }}
                              style={{marginRight: '5px'}}
                            >
                              View Submissions
                            </button>
                            <button
                              className="btn btn-sm btn-warning"
                              onClick={() => {
                                setSelectedItem({id: assignment.id, type: 'assignment', title: assignment.title});
                                setExtensionData({new_due_date: '', extension_reason: ''});
                                setShowExtendModal(true);
                              }}
                              style={{marginRight: '5px'}}
                            >
                              Extend Deadline
                            </button>
                            <button
                              className="btn btn-sm btn-danger"
                              onClick={() => handleDelete('assignment', assignment.id)}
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
          )}

          {activeTab === 'cats' && (
            <div className="card">
              <h2>My CATs</h2>
              {cats.length === 0 ? (
                <div className="no-data">
                  <p>No CATs created yet</p>
                  <small>Click "Create CAT" to add one</small>
                </div>
              ) : (
                <div className="table-responsive">
                  <table>
                    <thead>
                      <tr>
                        <th>Title</th>
                        <th>Class</th>
                        <th>Subject</th>
                        <th>Test Date</th>
                        <th>Duration</th>
                        <th>Marks</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {cats.map((cat) => (
                        <tr key={cat.id}>
                          <td>{cat.title}</td>
                          <td>{cat.class_name}</td>
                          <td>{cat.subject_name}</td>
                          <td>{new Date(cat.test_date).toLocaleDateString()}</td>
                          <td>{cat.duration} min</td>
                          <td>{cat.total_marks}</td>
                          <td>
                            <button
                              className="btn btn-sm btn-primary"
                              onClick={() => {
                                setSelectedItem({id: cat.id, type: 'cat', title: cat.title});
                                fetchSubmissions(cat.id, 'cat');
                              }}
                              style={{marginRight: '5px'}}
                            >
                              View Submissions
                            </button>
                            <button
                              className="btn btn-sm btn-warning"
                              onClick={() => {
                                setSelectedItem({id: cat.id, type: 'cat', title: cat.title});
                                setExtensionData({new_test_date: '', extension_reason: ''});
                                setShowExtendModal(true);
                              }}
                              style={{marginRight: '5px'}}
                            >
                              Extend Deadline
                            </button>
                            <button
                              className="btn btn-sm btn-danger"
                              onClick={() => handleDelete('cat', cat.id)}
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
          )}

          {activeTab === 'notes' && (
            <div className="card">
              <h2>My Notes</h2>
              {notes.length === 0 ? (
                <div className="no-data">
                  <p>No notes uploaded yet</p>
                  <small>Click "Upload Notes" to add study materials</small>
                </div>
              ) : (
                <div className="table-responsive">
                  <table>
                    <thead>
                      <tr>
                        <th>Title</th>
                        <th>Class</th>
                        <th>Subject</th>
                        <th>Category</th>
                        <th>Uploaded</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {notes.map((note) => (
                        <tr key={note.id}>
                          <td>{note.title}</td>
                          <td>{note.class_name}</td>
                          <td>{note.subject_name}</td>
                          <td>{note.category || 'General'}</td>
                          <td>{new Date(note.created_at).toLocaleDateString()}</td>
                          <td>
                            <button
                              className="btn btn-sm btn-danger"
                              onClick={() => handleDelete('note', note.id)}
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
          )}
        </div>

        {/* Upload Modal */}
        {showUploadModal && (
          <div className="modal-overlay" onClick={() => setShowUploadModal(false)}>
            <div className="modal-content upload-modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3>
                  {uploadType === 'assignment' && '📝 Upload Assignment'}
                  {uploadType === 'cat' && '📊 Create CAT'}
                  {uploadType === 'note' && '📖 Upload Notes'}
                </h3>
                <button className="modal-close" onClick={() => setShowUploadModal(false)}>✕</button>
              </div>
              <div className="modal-body">
                <form onSubmit={handleSubmit}>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Class *</label>
                      <select
                        name="class_id"
                        value={formData.class_id}
                        onChange={handleInputChange}
                        required
                      >
                        <option value="">Select Class</option>
                        {availableClasses.map(cls => (
                          <option key={cls.id} value={cls.id}>
                            {cls.name} {cls.section} - {cls.grade_level}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="form-group">
                      <label>Subject *</label>
                      <select
                        name="subject_id"
                        value={formData.subject_id}
                        onChange={handleInputChange}
                        required
                        disabled={!formData.class_id}
                      >
                        <option value="">
                          {formData.class_id ? 'Select Subject' : 'Select Class First'}
                        </option>
                        {subjectsForClass.map(subject => (
                          <option key={subject.subject_id} value={subject.subject_id}>
                            {subject.subject_code} - {subject.subject_name}
                          </option>
                        ))}
                      </select>
                      {formData.class_id && subjectsForClass.length === 0 && (
                        <small style={{ color: '#dc3545', fontSize: '11px' }}>
                          No subjects assigned to you in this class
                        </small>
                      )}
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Title *</label>
                    <input
                      type="text"
                      name="title"
                      value={formData.title}
                      onChange={handleInputChange}
                      placeholder="Enter title"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Description</label>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      placeholder="Enter description"
                      rows="3"
                    />
                  </div>

                  {uploadType === 'assignment' && (
                    <>
                      <div className="form-row">
                        <div className="form-group">
                          <label>Due Date *</label>
                          <input
                            type="datetime-local"
                            name="due_date"
                            value={formData.due_date}
                            onChange={handleInputChange}
                            required
                          />
                        </div>
                        <div className="form-group">
                          <label>Total Marks *</label>
                          <input
                            type="number"
                            name="total_marks"
                            value={formData.total_marks}
                            onChange={handleInputChange}
                            required
                          />
                        </div>
                      </div>
                    </>
                  )}

                  {uploadType === 'cat' && (
                    <>
                      <div className="form-row">
                        <div className="form-group">
                          <label>Test Date *</label>
                          <input
                            type="datetime-local"
                            name="test_date"
                            value={formData.test_date}
                            onChange={handleInputChange}
                            required
                          />
                        </div>
                        <div className="form-group">
                          <label>Duration (minutes) *</label>
                          <input
                            type="number"
                            name="duration"
                            value={formData.duration}
                            onChange={handleInputChange}
                            required
                          />
                        </div>
                      </div>
                      <div className="form-group">
                        <label>Total Marks *</label>
                        <input
                          type="number"
                          name="total_marks"
                          value={formData.total_marks}
                          onChange={handleInputChange}
                          required
                        />
                      </div>
                    </>
                  )}

                  {uploadType === 'note' && (
                    <div className="form-group">
                      <label>Category</label>
                      <select
                        name="category"
                        value={formData.category}
                        onChange={handleInputChange}
                      >
                        <option value="">Select Category</option>
                        <option value="Lecture Notes">Lecture Notes</option>
                        <option value="Study Guide">Study Guide</option>
                        <option value="Reference Material">Reference Material</option>
                        <option value="Practice Questions">Practice Questions</option>
                      </select>
                    </div>
                  )}

                  {(uploadType === 'assignment' || uploadType === 'cat') && (
                    <div className="form-group">
                      <label>Submission Type *</label>
                      <select
                        name="submission_type"
                        value={formData.submission_type}
                        onChange={handleInputChange}
                        required
                      >
                        <option value="file">File Upload</option>
                        <option value="text">Text Submission (Discussion)</option>
                        <option value="both">Both File and Text</option>
                      </select>
                      <small style={{ color: '#666', fontSize: '11px' }}>
                        Choose how students should submit their work
                      </small>
                    </div>
                  )}

                  <div className="form-group">
                    <label>Attachment (PDF, DOC, DOCX)</label>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={handleFileUpload}
                    />
                  </div>

                  <div className="form-actions">
                    <button type="button" className="btn btn-secondary" onClick={() => setShowUploadModal(false)}>
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-primary">
                      Upload
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Submissions Modal */}
        {showSubmissionsModal && (
          <div className="modal-overlay" onClick={() => setShowSubmissionsModal(false)}>
            <div className="modal-content submissions-modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3>📋 Submissions for: {selectedItem?.title}</h3>
                <button className="modal-close" onClick={() => setShowSubmissionsModal(false)}>✕</button>
              </div>
              <div className="modal-body">
                {submissions.length === 0 ? (
                  <div className="no-data">
                    <p>No submissions yet</p>
                    <small>Students haven't submitted their work</small>
                  </div>
                ) : (
                  <div className="table-responsive">
                    <table>
                      <thead>
                        <tr>
                          <th>Student</th>
                          <th>Admission No.</th>
                          <th>Class</th>
                          <th>Subject</th>
                          <th>Submitted</th>
                          <th>Grade</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {submissions.map((submission) => (
                          <tr key={submission.id}>
                            <td>{submission.student_name}</td>
                            <td>{submission.admission_number}</td>
                            <td>{submission.class_name}</td>
                            <td>{submission.subject_name}</td>
                            <td>{new Date(submission.submission_date).toLocaleString()}</td>
                            <td>
                              {submission.marks_obtained ? (
                                <span className="grade-badge">{submission.marks_obtained}/{submission.total_marks}</span>
                              ) : (
                                <input
                                  type="number"
                                  placeholder="Grade"
                                  max={submission.total_marks}
                                  min="0"
                                  style={{width: '60px', padding: '2px'}}
                                  onBlur={(e) => {
                                    if (e.target.value) {
                                      gradeSubmission(submission.id, parseInt(e.target.value));
                                    }
                                  }}
                                />
                              )}
                            </td>
                            <td>
                              {submission.submission_file && (
                                <button
                                  className="btn btn-sm btn-success"
                                  onClick={() => downloadSubmission(submission.submission_file, submission.student_name, selectedItem.title)}
                                  style={{marginRight: '5px'}}
                                >
                                  📥 Download
                                </button>
                              )}
                              {submission.submission_text && (
                                <button
                                  className="btn btn-sm btn-info"
                                  onClick={() => {
                                    alert(`Text Submission:\n\n${submission.submission_text}`);
                                  }}
                                >
                                  📄 View Text
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Extend Deadline Modal */}
        {showExtendModal && (
          <div className="modal-overlay" onClick={() => setShowExtendModal(false)}>
            <div className="modal-content extend-modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3>⏰ Extend Deadline: {selectedItem?.title}</h3>
                <button className="modal-close" onClick={() => setShowExtendModal(false)}>✕</button>
              </div>
              <div className="modal-body">
                <form onSubmit={(e) => {e.preventDefault(); handleExtendDeadline();}}>
                  <div className="form-group">
                    <label>
                      {selectedItem?.type === 'assignment' ? 'New Due Date *' : 'New Test Date *'}
                    </label>
                    <input
                      type="datetime-local"
                      name={selectedItem?.type === 'assignment' ? 'new_due_date' : 'new_test_date'}
                      value={selectedItem?.type === 'assignment' ? extensionData.new_due_date : extensionData.new_test_date}
                      onChange={(e) => setExtensionData(prev => ({
                        ...prev,
                        [e.target.name]: e.target.value
                      }))}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Reason for Extension</label>
                    <textarea
                      name="extension_reason"
                      value={extensionData.extension_reason}
                      onChange={(e) => setExtensionData(prev => ({
                        ...prev,
                        extension_reason: e.target.value
                      }))}
                      placeholder="Explain why you're extending the deadline..."
                      rows="3"
                    />
                  </div>

                  <div className="form-actions">
                    <button type="button" className="btn btn-secondary" onClick={() => setShowExtendModal(false)}>
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-warning">
                      Extend Deadline
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default TeacherElearning;
