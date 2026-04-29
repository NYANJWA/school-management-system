import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Login.css';

function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resetUsername, setResetUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetMessage, setResetMessage] = useState('');
  const [resetLoading, setResetLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await axios.post('/api/auth/login', {
        username,
        password
      });

      onLogin(response.data.user, response.data.token);
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = () => {
    setShowForgotPassword(true);
    setError('');
    setResetMessage('');
  };

  const handleBackToLogin = () => {
    setShowForgotPassword(false);
    setResetUsername('');
    setNewPassword('');
    setConfirmPassword('');
    setResetMessage('');
    setError('');
  };

  const handlePasswordReset = async (e) => {
    e.preventDefault();
    setResetMessage('');
    setError('');

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    setResetLoading(true);

    try {
      await axios.post('/api/auth/reset-password', {
        username: resetUsername,
        newPassword: newPassword
      });

      setResetMessage('Password reset successfully! You can now login with your new password.');
      setResetUsername('');
      setNewPassword('');
      setConfirmPassword('');
      
      // Auto redirect to login after 3 seconds
      setTimeout(() => {
        handleBackToLogin();
      }, 3000);

    } catch (err) {
      setError(err.response?.data?.error || 'Password reset failed. Please check the username.');
    } finally {
      setResetLoading(false);
    }
  };

  const handleNeedHelp = () => {
    window.open('tel:+254797916411', '_self');
  };

  return (
    <div className="login-container">
      <div className="login-card">
        {/* Green Header */}
        <div className="login-header">
          <h1>School Management System</h1>
          <div className="user-icon">👤</div>
        </div>

        {!showForgotPassword ? (
          // Main Login Form
          <div className="login-content">
            <h2>Sign in to start your session</h2>
            
            {error && <div className="alert alert-error">{error}</div>}
            
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Username:</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  placeholder="Username"
                  className="form-input"
                />
              </div>
              
              <div className="form-group">
                <label>Password:</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="Password"
                  className="form-input"
                />
              </div>
              
              <div className="form-actions">
                <button 
                  type="button" 
                  className="btn btn-forgot"
                  onClick={handleForgotPassword}
                >
                  Forgot password?
                </button>
                <button 
                  type="submit" 
                  className="btn btn-signin" 
                  disabled={loading}
                >
                  {loading ? 'Signing In...' : 'Sign In'}
                </button>
              </div>
            </form>

            <div className="help-section">
              <p>
                Need any help? Please click{' '}
                <button 
                  type="button" 
                  className="help-link"
                  onClick={handleNeedHelp}
                >
                  here
                </button>
              </p>
            </div>
          </div>
        ) : (
          // Password Reset Form
          <div className="login-content">
            <h2>Reset Your Password</h2>
            
            {error && <div className="alert alert-error">{error}</div>}
            {resetMessage && <div className="alert alert-success">{resetMessage}</div>}
            
            <form onSubmit={handlePasswordReset}>
              <div className="form-group">
                <label>Username:</label>
                <input
                  type="text"
                  value={resetUsername}
                  onChange={(e) => setResetUsername(e.target.value)}
                  required
                  placeholder="Enter your username"
                  className="form-input"
                />
              </div>
              
              <div className="form-group">
                <label>New Password:</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  placeholder="Enter new password"
                  className="form-input"
                  minLength="6"
                />
              </div>

              <div className="form-group">
                <label>Confirm Password:</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  placeholder="Confirm new password"
                  className="form-input"
                  minLength="6"
                />
              </div>
              
              <div className="form-actions">
                <button 
                  type="button" 
                  className="btn btn-forgot"
                  onClick={handleBackToLogin}
                >
                  Back to Login
                </button>
                <button 
                  type="submit" 
                  className="btn btn-signin" 
                  disabled={resetLoading}
                >
                  {resetLoading ? 'Resetting...' : 'Reset Password'}
                </button>
              </div>
            </form>

            <div className="help-section">
              <p>
                Need any help? Please click{' '}
                <button 
                  type="button" 
                  className="help-link"
                  onClick={handleNeedHelp}
                >
                  here
                </button>
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Login;
