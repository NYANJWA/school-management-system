import React, { useState, useEffect } from 'react';
import axios from 'axios';

function StudentSettings() {
  const [passwordForm, setPasswordForm] = useState({
    current_password: '',
    new_password: '',
    confirm_password: ''
  });
  const [profileImage, setProfileImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);

  useEffect(() => {
    fetchCurrentProfileImage();
  }, []);

  const fetchCurrentProfileImage = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/student-portal/settings/profile-image', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.profile_image) {
        setProfileImage(response.data.profile_image);
        setImagePreview(response.data.profile_image);
      }
    } catch (error) {
      console.error('Error fetching profile image:', error);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    // Validate passwords
    if (passwordForm.new_password !== passwordForm.confirm_password) {
      setError('New passwords do not match');
      return;
    }

    if (passwordForm.new_password.length < 6) {
      setError('New password must be at least 6 characters long');
      return;
    }

    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      await axios.post(
        '/api/student-portal/settings/change-password',
        {
          current_password: passwordForm.current_password,
          new_password: passwordForm.new_password
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      setMessage('Password changed successfully!');
      setPasswordForm({
        current_password: '',
        new_password: '',
        confirm_password: ''
      });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must be less than 5MB');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleImageSave = async () => {
    if (!imagePreview || imagePreview === profileImage) {
      setError('No new image to save');
      return;
    }

    setImageLoading(true);
    setMessage('');
    setError('');

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        '/api/student-portal/settings/update-profile-image',
        {
          profile_image: imagePreview
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      setProfileImage(imagePreview);
      setMessage('Profile image updated successfully!');
      
      // Trigger a custom event to update the sidebar avatar
      window.dispatchEvent(new CustomEvent('profileImageUpdated', { 
        detail: { profileImage: imagePreview } 
      }));
      
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update profile image');
    } finally {
      setImageLoading(false);
    }
  };

  const handleImageRemove = async () => {
    setImageLoading(true);
    setMessage('');
    setError('');

    try {
      const token = localStorage.getItem('token');
      await axios.post(
        '/api/student-portal/settings/update-profile-image',
        {
          profile_image: null
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      setProfileImage(null);
      setImagePreview(null);
      setMessage('Profile image removed successfully!');
      
      // Trigger a custom event to update the sidebar avatar
      window.dispatchEvent(new CustomEvent('profileImageUpdated', { 
        detail: { profileImage: null } 
      }));
      
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to remove profile image');
    } finally {
      setImageLoading(false);
    }
  };

  return (
    <div className="settings-container">
      {/* Profile Image Section */}
      <div className="settings-card">
        <h3>Profile Image</h3>
        <p className="settings-description">
          Upload a profile picture to personalize your account
        </p>

        <div className="profile-image-section">
          <div className="current-image">
            <div className="profile-image-preview">
              {imagePreview ? (
                <img src={imagePreview} alt="Profile" className="profile-img" />
              ) : (
                <div className="profile-placeholder">
                  <span className="placeholder-icon">📷</span>
                  <span>No Image</span>
                </div>
              )}
            </div>
          </div>

          <div className="image-controls">
            <input
              type="file"
              id="profile-image-input"
              accept="image/*"
              onChange={handleImageUpload}
              style={{ display: 'none' }}
            />
            
            <label htmlFor="profile-image-input" className="btn btn-secondary">
              📁 Choose Image
            </label>

            {imagePreview && imagePreview !== profileImage && (
              <button 
                onClick={handleImageSave} 
                className="btn btn-primary"
                disabled={imageLoading}
              >
                {imageLoading ? 'Saving...' : '💾 Save Image'}
              </button>
            )}

            {profileImage && (
              <button 
                onClick={handleImageRemove} 
                className="btn btn-danger"
                disabled={imageLoading}
              >
                {imageLoading ? 'Removing...' : '🗑️ Remove Image'}
              </button>
            )}
          </div>

          <div className="image-requirements">
            <h4>Image Requirements:</h4>
            <ul>
              <li>Supported formats: JPG, PNG, GIF</li>
              <li>Maximum size: 5MB</li>
              <li>Recommended: Square images (1:1 ratio)</li>
              <li>Minimum resolution: 200x200 pixels</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Password Change Section */}
      <div className="settings-card">
        <h3>Change Password</h3>
        <p className="settings-description">
          Update your password to keep your account secure
        </p>

        {message && (
          <div className="alert alert-success">
            ✓ {message}
          </div>
        )}

        {error && (
          <div className="alert alert-error">
            ✗ {error}
          </div>
        )}

        <form onSubmit={handlePasswordChange} className="password-form">
          <div className="form-group">
            <label>Current Password *</label>
            <input
              type="password"
              value={passwordForm.current_password}
              onChange={(e) => setPasswordForm({ ...passwordForm, current_password: e.target.value })}
              required
              placeholder="Enter your current password"
            />
          </div>

          <div className="form-group">
            <label>New Password *</label>
            <input
              type="password"
              value={passwordForm.new_password}
              onChange={(e) => setPasswordForm({ ...passwordForm, new_password: e.target.value })}
              required
              placeholder="Enter new password (min 6 characters)"
              minLength="6"
            />
          </div>

          <div className="form-group">
            <label>Confirm New Password *</label>
            <input
              type="password"
              value={passwordForm.confirm_password}
              onChange={(e) => setPasswordForm({ ...passwordForm, confirm_password: e.target.value })}
              required
              placeholder="Re-enter new password"
              minLength="6"
            />
          </div>

          <div className="password-requirements">
            <h4>Password Requirements:</h4>
            <ul>
              <li className={passwordForm.new_password.length >= 6 ? 'valid' : ''}>
                At least 6 characters long
              </li>
              <li className={passwordForm.new_password === passwordForm.confirm_password && passwordForm.new_password ? 'valid' : ''}>
                Passwords match
              </li>
            </ul>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Changing Password...' : 'Change Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default StudentSettings;
