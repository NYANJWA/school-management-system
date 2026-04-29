import React from 'react';

function StudentProfile({ studentInfo }) {
  if (!studentInfo) {
    return <div>Loading profile...</div>;
  }

  return (
    <div className="profile-container">
      <div className="profile-header">
        <div className="profile-avatar-large">
          {studentInfo.photo_url ? (
            <img src={studentInfo.photo_url} alt="Profile" className="profile-avatar-img" />
          ) : (
            <span className="profile-avatar-initials">
              {studentInfo.first_name.charAt(0)}{studentInfo.last_name.charAt(0)}
            </span>
          )}
        </div>
        <div className="profile-header-info">
          <h2>{studentInfo.first_name} {studentInfo.last_name}</h2>
          <p className="profile-subtitle">Admission No: {studentInfo.admission_number || 'Not assigned'}</p>
          <p className="profile-subtitle">Roll No: {studentInfo.roll_number}</p>
          <span className={`badge badge-${studentInfo.status}`}>{studentInfo.status}</span>
        </div>
      </div>

      <div className="profile-sections">
        {/* Personal Information */}
        <div className="profile-section">
          <h3 className="section-title">
            <span className="section-icon profile-icon-small">
              {studentInfo.photo_url ? (
                <img src={studentInfo.photo_url} alt="Profile" className="section-profile-img" />
              ) : (
                <span className="section-profile-initials">
                  {studentInfo.first_name.charAt(0)}{studentInfo.last_name.charAt(0)}
                </span>
              )}
            </span>
            Personal Information
          </h3>
          <div className="info-grid">
            <div className="info-item">
              <label>First Name</label>
              <p>{studentInfo.first_name}</p>
            </div>
            <div className="info-item">
              <label>Last Name</label>
              <p>{studentInfo.last_name}</p>
            </div>
            <div className="info-item">
              <label>Date of Birth</label>
              <p>{studentInfo.date_of_birth || 'Not provided'}</p>
            </div>
            <div className="info-item">
              <label>Gender</label>
              <p>{studentInfo.gender || 'Not provided'}</p>
            </div>
            <div className="info-item">
              <label>Blood Group</label>
              <p>{studentInfo.blood_group || 'Not provided'}</p>
            </div>
            <div className="info-item">
              <label>Religion</label>
              <p>{studentInfo.religion || 'Not provided'}</p>
            </div>
          </div>
        </div>

        {/* Contact Information */}
        <div className="profile-section">
          <h3 className="section-title">
            <span className="section-icon">📞</span>
            Contact Information
          </h3>
          <div className="info-grid">
            <div className="info-item">
              <label>Email</label>
              <p>{studentInfo.email || 'Not provided'}</p>
            </div>
            <div className="info-item">
              <label>Phone</label>
              <p>{studentInfo.phone || 'Not provided'}</p>
            </div>
            <div className="info-item full-width">
              <label>Address</label>
              <p>{studentInfo.address || 'Not provided'}</p>
            </div>
          </div>
        </div>

        {/* Parent/Guardian Information */}
        <div className="profile-section">
          <h3 className="section-title">
            <span className="section-icon">👨‍👩‍👧</span>
            Parent/Guardian Information
          </h3>
          <div className="info-grid">
            <div className="info-item">
              <label>Parent Name</label>
              <p>{studentInfo.parent_name || 'Not provided'}</p>
            </div>
            <div className="info-item">
              <label>Parent Phone</label>
              <p>{studentInfo.parent_phone || 'Not provided'}</p>
            </div>
            <div className="info-item">
              <label>Parent Email</label>
              <p>{studentInfo.parent_email || 'Not provided'}</p>
            </div>
            <div className="info-item">
              <label>Parent Occupation</label>
              <p>{studentInfo.parent_occupation || 'Not provided'}</p>
            </div>
          </div>
        </div>

        {/* Academic Information */}
        <div className="profile-section">
          <h3 className="section-title">
            <span className="section-icon">🎓</span>
            Academic Information
          </h3>
          <div className="info-grid">
            <div className="info-item">
              <label>Admission Number</label>
              <p>{studentInfo.admission_number || 'Not assigned'}</p>
            </div>
            <div className="info-item">
              <label>Roll Number</label>
              <p>{studentInfo.roll_number}</p>
            </div>
            <div className="info-item">
              <label>Class</label>
              <p>{studentInfo.class_name || 'Not assigned'}</p>
            </div>
            <div className="info-item">
              <label>Section</label>
              <p>{studentInfo.section || 'Not assigned'}</p>
            </div>
            <div className="info-item">
              <label>Admission Date</label>
              <p>{studentInfo.admission_date || 'Not provided'}</p>
            </div>
            <div className="info-item">
              <label>Academic Year</label>
              <p>{new Date().getFullYear()}</p>
            </div>
            <div className="info-item">
              <label>Status</label>
              <p><span className={`badge badge-${studentInfo.status}`}>{studentInfo.status}</span></p>
            </div>
          </div>
        </div>

        {/* Additional Information */}
        {studentInfo.notes && (
          <div className="profile-section">
            <h3 className="section-title">
              <span className="section-icon">📝</span>
              Additional Notes
            </h3>
            <div className="info-grid">
              <div className="info-item full-width">
                <p>{studentInfo.notes}</p>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="profile-footer">
        <p className="text-muted">
          If any information is incorrect, please contact the school administration.
        </p>
      </div>
    </div>
  );
}

export default StudentProfile;
