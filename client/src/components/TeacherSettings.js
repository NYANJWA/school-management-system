import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './EnhancedStudentPortal.css';

function TeacherSettings({ user }) {
  const [teacherInfo, setTeacherInfo] = useState(null);
  const [profileImage, setProfileImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [activeTab, setActiveTab] = useState('profile');

  // Password change state
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [passwordValidation, setPasswordValidation] = useState({
    minLength: false,
    hasUpperCase: false,
    hasLowerCase: false,
    hasNumber: false
  });
  const [showPasswordRequirements, setShowPasswordRequirements] = useState(false);
  const [allRequirementsMet, setAllRequirementsMet] = useState(false);
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  });

  useEffect(() => {
    fetchTeacherInfo();
  }, []);

  useEffect(() => {
    validatePassword(passwordData.newPassword);
  }, [passwordData.newPassword]);

  const fetchTeacherInfo = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      const response = await axios.get('/api/teacher-settings/profile', { headers });
      setTeacherInfo(response.data);
      if (response.data.photo_url) {
        setImagePreview(response.data.photo_url);
      }
    } catch (error) {
      console.error('Error fetching teacher info:', error);
      setMessage('Error loading profile information');
    } finally {
      setLoading(false);
    }
  };

  const validatePassword = (password) => {
    const validation = {
      minLength: password.length >= 8,
      hasUpperCase: /[A-Z]/.test(password),
      hasLowerCase: /[a-z]/.test(password),
      hasNumber: /[0-9]/.test(password)
    };
    
    setPasswordValidation(validation);
    
    // Check if all requirements are met
    const allMet = validation.minLength && validation.hasUpperCase && 
                   validation.hasLowerCase && validation.hasNumber;
    setAllRequirementsMet(allMet);
    
    // Auto-hide popup after 1.5 seconds when all requirements are met
    if (allMet) {
      setTimeout(() => {
        setShowPasswordRequirements(false);
      }, 1500);
    }
  };

  const togglePasswordVisibility = (field) => {
    setShowPasswords(prev => ({
      ...prev,
      [field]: !prev[field]
    }));

    // Auto-hide password after 3 seconds
    if (!showPasswords[field]) {
      setTimeout(() => {
        setShowPasswords(prev => ({
          ...prev,
          [field]: false
        }));
      }, 3000);
    }
  };

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setMessage('Please select a valid image file');
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setMessage('Image size must be less than 5MB');
        return;
      }

      setProfileImage(file);

      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleImageUpload = async () => {
    if (!profileImage) {
      setMessage('Please select an image first');
      return;
    }

    const formData = new FormData();
    formData.append('profileImage', profileImage);

    try {
      const token = localStorage.getItem('token');
      const headers = {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'multipart/form-data'
      };

      const response = await axios.post('/api/teacher-settings/upload-photo', formData, { headers });
      
      setMessage('✓ Profile image updated successfully!');
      setTeacherInfo({ ...teacherInfo, photo_url: response.data.photo_url });
      setProfileImage(null);
      
      // Trigger a custom event to notify the layout to refresh
      window.dispatchEvent(new Event('teacherProfileUpdated'));
      
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Error uploading image:', error);
      setMessage('Error uploading image: ' + (error.response?.data?.error || 'Unknown error'));
    }
  };

  const handleRemoveImage = async () => {
    if (!window.confirm('Are you sure you want to remove your profile image?')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      await axios.delete('/api/teacher-settings/remove-photo', { headers });
      
      setMessage('✓ Profile image removed successfully!');
      setImagePreview(null);
      setTeacherInfo({ ...teacherInfo, photo_url: null });
      
      // Trigger a custom event to notify the layout to refresh
      window.dispatchEvent(new Event('teacherProfileUpdated'));
      
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Error removing image:', error);
      setMessage('Error removing image');
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();

    // Validate passwords
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setMessage('New passwords do not match');
      return;
    }

    const isValid = Object.values(passwordValidation).every(v => v === true);
    if (!isValid) {
      setMessage('Password does not meet all requirements');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      await axios.post('/api/teacher-settings/change-password', {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      }, { headers });

      setMessage('✓ Password changed successfully!');
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Error changing password:', error);
      setMessage('Error: ' + (error.response?.data?.error || 'Failed to change password'));
    }
  };

  if (loading) {
    return <div className="loading">Loading settings...</div>;
  }

  if (!teacherInfo) {
    return (
      <div className="main-content">
        <div className="container">
          <div className="card">
            <h2>Profile Not Found</h2>
            <p>Unable to load your teacher profile. Please contact the administrator.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="main-content">
      <div className="container">
        <div className="dashboard-header">
          <h1>⚙️ Account Settings</h1>
          <p className="welcome-text">Manage your profile and security settings</p>
        </div>

        {message && (
          <div className={`alert ${message.includes('Error') || message.includes('do not match') || message.includes('does not meet') ? 'alert-error' : 'alert-success'}`}>
            {message}
          </div>
        )}

        <div className="financial-tabs">
          <button
            className={`tab ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            👤 Profile Image
          </button>
          <button
            className={`tab ${activeTab === 'password' ? 'active' : ''}`}
            onClick={() => setActiveTab('password')}
          >
            🔒 Change Password
          </button>
        </div>

        {activeTab === 'profile' && (
          <div className="settings-card">
            <h3>Profile Image</h3>
            <p className="settings-description">
              Upload or update your profile picture. This image will be visible to students and other staff members.
            </p>

            <div className="profile-image-section">
              <div className="current-image">
                <div className="profile-image-preview">
                  {imagePreview ? (
                    <img src={imagePreview} alt="Profile" className="profile-img" />
                  ) : (
                    <div className="profile-placeholder">
                      <span className="placeholder-icon">👨‍🏫</span>
                      <p>No image uploaded</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="image-controls">
                <label className="btn btn-primary" style={{ cursor: 'pointer' }}>
                  📁 Choose Image
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageSelect}
                    style={{ display: 'none' }}
                  />
                </label>

                {profileImage && (
                  <button className="btn btn-success" onClick={handleImageUpload}>
                    ✓ Upload Image
                  </button>
                )}

                {imagePreview && (
                  <button className="btn btn-danger" onClick={handleRemoveImage}>
                    🗑️ Remove Image
                  </button>
                )}
              </div>

              <div className="image-requirements">
                <h4>Image Requirements:</h4>
                <ul>
                  <li>Accepted formats: JPG, PNG, GIF</li>
                  <li>Maximum file size: 5MB</li>
                  <li>Recommended: Square image (e.g., 400x400 pixels)</li>
                  <li>Professional photo recommended</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'password' && (
          <div className="settings-card">
            <h3>Change Password</h3>
            <p className="settings-description">
              Update your password to keep your account secure. Make sure to use a strong password.
            </p>

            <form onSubmit={handlePasswordChange} className="password-form">
              <div className="form-group" style={{ position: 'relative' }}>
                <label>Current Password</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPasswords.current ? "text" : "password"}
                    value={passwordData.currentPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                    required
                    placeholder="Enter your current password"
                    style={{ paddingRight: '40px' }}
                  />
                  <button
                    type="button"
                    onClick={() => togglePasswordVisibility('current')}
                    style={{
                      position: 'absolute',
                      right: '10px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      fontSize: '18px',
                      padding: '5px'
                    }}
                    title={showPasswords.current ? "Hide password" : "Show password"}
                  >
                    {showPasswords.current ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>

              <div className="form-group" style={{ position: 'relative' }}>
                <label>New Password</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPasswords.new ? "text" : "password"}
                    value={passwordData.newPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                    onFocus={() => setShowPasswordRequirements(true)}
                    required
                    placeholder="Enter your new password"
                    style={{ paddingRight: '40px' }}
                  />
                  <button
                    type="button"
                    onClick={() => togglePasswordVisibility('new')}
                    style={{
                      position: 'absolute',
                      right: '10px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      fontSize: '18px',
                      padding: '5px'
                    }}
                    title={showPasswords.new ? "Hide password" : "Show password"}
                  >
                    {showPasswords.new ? '🙈' : '👁️'}
                  </button>
                </div>
                
                {/* Dynamic Password Requirements Popup */}
                {showPasswordRequirements && passwordData.newPassword && (
                  <div style={{
                    position: 'absolute',
                    top: '100%',
                    left: 0,
                    right: 0,
                    marginTop: '5px',
                    padding: '12px',
                    background: allRequirementsMet ? '#d1fae5' : '#fee2e2',
                    border: `2px solid ${allRequirementsMet ? '#10b981' : '#ef4444'}`,
                    borderRadius: '6px',
                    zIndex: 10,
                    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                    animation: allRequirementsMet ? 'fadeOut 0.5s ease-out 1s forwards' : 'none'
                  }}>
                    <h4 style={{ 
                      margin: '0 0 8px 0', 
                      fontSize: '12px', 
                      color: allRequirementsMet ? '#065f46' : '#991b1b',
                      fontWeight: '600'
                    }}>
                      {allRequirementsMet ? '✓ All Requirements Met!' : 'Password Requirements:'}
                    </h4>
                    <ul style={{ 
                      margin: 0, 
                      paddingLeft: '20px',
                      listStyle: 'none'
                    }}>
                      <li style={{ 
                        margin: '4px 0', 
                        fontSize: '11px',
                        color: passwordValidation.minLength ? '#065f46' : '#991b1b',
                        fontWeight: passwordValidation.minLength ? '600' : '400'
                      }}>
                        {passwordValidation.minLength ? '✓' : '✗'} At least 8 characters long
                      </li>
                      <li style={{ 
                        margin: '4px 0', 
                        fontSize: '11px',
                        color: passwordValidation.hasUpperCase ? '#065f46' : '#991b1b',
                        fontWeight: passwordValidation.hasUpperCase ? '600' : '400'
                      }}>
                        {passwordValidation.hasUpperCase ? '✓' : '✗'} Contains uppercase letter (A-Z)
                      </li>
                      <li style={{ 
                        margin: '4px 0', 
                        fontSize: '11px',
                        color: passwordValidation.hasLowerCase ? '#065f46' : '#991b1b',
                        fontWeight: passwordValidation.hasLowerCase ? '600' : '400'
                      }}>
                        {passwordValidation.hasLowerCase ? '✓' : '✗'} Contains lowercase letter (a-z)
                      </li>
                      <li style={{ 
                        margin: '4px 0', 
                        fontSize: '11px',
                        color: passwordValidation.hasNumber ? '#065f46' : '#991b1b',
                        fontWeight: passwordValidation.hasNumber ? '600' : '400'
                      }}>
                        {passwordValidation.hasNumber ? '✓' : '✗'} Contains number (0-9)
                      </li>
                    </ul>
                  </div>
                )}
              </div>

              <div className="form-group" style={{ position: 'relative' }}>
                <label>Confirm New Password</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPasswords.confirm ? "text" : "password"}
                    value={passwordData.confirmPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                    required
                    placeholder="Confirm your new password"
                    style={{ paddingRight: '40px' }}
                  />
                  <button
                    type="button"
                    onClick={() => togglePasswordVisibility('confirm')}
                    style={{
                      position: 'absolute',
                      right: '10px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      fontSize: '18px',
                      padding: '5px'
                    }}
                    title={showPasswords.confirm ? "Hide password" : "Show password"}
                  >
                    {showPasswords.confirm ? '🙈' : '👁️'}
                  </button>
                </div>
                
                {/* Password Match Indicator */}
                {passwordData.confirmPassword && passwordData.newPassword && (
                  <div style={{
                    position: 'absolute',
                    top: '100%',
                    left: 0,
                    right: 0,
                    marginTop: '5px',
                    padding: '10px 12px',
                    background: passwordData.newPassword === passwordData.confirmPassword ? '#d1fae5' : '#fee2e2',
                    border: `2px solid ${passwordData.newPassword === passwordData.confirmPassword ? '#10b981' : '#ef4444'}`,
                    borderRadius: '6px',
                    zIndex: 10,
                    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                    animation: passwordData.newPassword === passwordData.confirmPassword ? 'fadeOut 0.5s ease-out 1.5s forwards' : 'none',
                    fontSize: '12px',
                    fontWeight: '600',
                    color: passwordData.newPassword === passwordData.confirmPassword ? '#065f46' : '#991b1b',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}>
                    {passwordData.newPassword === passwordData.confirmPassword ? (
                      <>
                        <span style={{ fontSize: '16px' }}>✓</span>
                        Passwords match!
                      </>
                    ) : (
                      <>
                        <span style={{ fontSize: '16px' }}>✗</span>
                        Passwords do not match
                      </>
                    )}
                  </div>
                )}
              </div>

              <div className="form-actions">
                <button type="submit" className="btn btn-primary">
                  🔒 Change Password
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setPasswordData({
                    currentPassword: '',
                    newPassword: '',
                    confirmPassword: ''
                  })}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

export default TeacherSettings;
