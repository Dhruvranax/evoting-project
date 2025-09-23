// src/pages/Login.js
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './login.css';

function Login() {
  const [form, setForm] = useState({
    email: '',
    password: ''
  });
  const [userType, setUserType] = useState('user'); // 'user' or 'admin'
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleUserTypeChange = (type) => {
    setUserType(type);
    setMessage({ text: '', type: '' });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage({ text: '', type: '' });

    if (!form.email || !form.password) {
      setMessage({ text: 'Please fill in all fields', type: 'error' });
      setIsLoading(false);
      return;
    }

    try {
      // Choose the correct API endpoint based on user type
      const endpoint = userType === 'user' 
        ? 'http://localhost:5000/api/user/login'
        : 'http://localhost:5000/api/admin/login';

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: form.email,
          password: form.password
        })
      });

      const data = await response.json();

      if (response.ok) {
        setMessage({ text: data.message, type: 'success' });

        // Store login state
        localStorage.setItem('isAuthenticated', 'true');
        localStorage.setItem('userType', userType);
        localStorage.setItem('user', JSON.stringify(userType === 'user' ? data.user : data.admin));

        setTimeout(() => {
          // Redirect based on user type
          if (userType === 'user') {
            navigate('/');
          } else {
            navigate('/admin-dashboard');
          }
        }, 1500);
      } else {
        setMessage({ text: data.message, type: 'error' });
      }
    } catch (error) {
      setMessage({ text: 'Login failed. Please try again.', type: 'error' });
      console.error('Login error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-card">
          <div className="login-header">
            <div className="login-logo">
              <i className="bi bi-shield-lock"></i>
              <span>SecureVote</span>
            </div>
            <h2>Welcome Back</h2>
            <p>Sign in to access your voting dashboard</p>
          </div>

          {/* User Type Selection */}
          <div className="user-type-selector">
            <button
              type="button"
              className={`user-type-btn ${userType === 'user' ? 'active' : ''}`}
              onClick={() => handleUserTypeChange('user')}
            >
              <i className="bi bi-person-fill"></i>
              User Login
            </button>
            <button
              type="button"
              className={`user-type-btn ${userType === 'admin' ? 'active' : ''}`}
              onClick={() => handleUserTypeChange('admin')}
            >
              <i className="bi bi-person-gear"></i>
              Admin Login
            </button>
          </div>

          <form onSubmit={handleLogin} className="login-form">
            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <div className="input-group">
                <span className="input-group-icon">
                  <i className="bi bi-envelope-fill"></i>
                </span>
                <input
                  type="email"
                  id="email"
                  name="email"
                  placeholder="Enter your email address"
                  value={form.email}
                  onChange={handleInputChange}
                  className="form-control"
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <div className="input-group">
                <span className="input-group-icon">
                  <i className="bi bi-lock-fill"></i>
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={handleInputChange}
                  className="form-control"
                  disabled={isLoading}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={togglePasswordVisibility}
                  disabled={isLoading}
                >
                  <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                </button>
              </div>
            </div>

            {message.text && (
              <div className={`alert alert-${message.type === 'success' ? 'success' : 'danger'}`}>
                <i className={`bi ${message.type === 'success' ? 'bi-check-circle' : 'bi-exclamation-triangle'}`}></i>
                {message.text}
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary btn-login"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <span className="spinner-border spinner-border-sm" role="status"></span>
                  <span> Logging in...</span>
                </>
              ) : (
                <>
                  <i className="bi bi-box-arrow-in-right"></i>
                  <span> Login as {userType}</span>
                </>
              )}
            </button>
          </form>

          <div className="login-links">
            {userType === 'user' ? (
              <div className="register-link">
                <p>
                  Don't have an account?{' '}
                  <Link to="/register" className="register-text-link">
                    Create user account
                  </Link>
                </p>
              </div>
            ) : (
              <div className="register-link">
                <p>
                  Need admin access?{' '}
                  <Link to="/admin-register" className="register-text-link">
                    Contact administrator
                  </Link>
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;