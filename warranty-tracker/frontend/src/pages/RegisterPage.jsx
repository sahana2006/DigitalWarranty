import React, { useState } from 'react';
import apiClient from '../api/apiClient';
import { Link, useNavigate } from 'react-router-dom';


function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirm_password: '',
  });

  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setMessage('');

    try {
      const payload = {
        username: formData.username,
        email: formData.email,
        password: formData.password,
        confirm_password: formData.confirm_password,
      };
      const response = await apiClient.post('/accounts/register/', payload);
      setMessage(response.data.message);
      setTimeout(() => navigate('/login'), 1500);
    } catch (error) {
      if (error.response && error.response.data) {
        setErrors(error.response.data);
      } else {
        setErrors({ non_field_errors: 'Registration failed. Please try again.' });
      }
    }
  };

  return (
    <>
    <div className="register-container">
      {/* Navbar */}
      <nav className="navbar navbar-expand-lg navbar-light bg-white border-bottom shadow-sm fixed-top">
        <div className="container">
          <a className="navbar-brand fw-bold" href="/">
            <i className="bi bi-shield-check text-primary me-2"></i>WarrantyTracker
          </a>
          <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
            <span className="navbar-toggler-icon"></span>
          </button>
          <div className="collapse navbar-collapse justify-content-end" id="navbarNav">
            <ul className="navbar-nav me-3">
              <li className="nav-item"><a className="nav-link" href="/about"><i className="bi bi-info-circle me-1"></i>About</a></li>
              <li className="nav-item"><a className="nav-link" href="/"><i className="bi bi-house-door me-1"></i>Home</a></li>
              <li className="nav-item"><a className="nav-link" href="/login"><i className="bi bi-box-arrow-in-right me-1"></i>Login</a></li>
            </ul>
          </div>
        </div>
      </nav>

      {/* Registration Form */}
      <div className="container" style={{ marginTop: '100px', maxWidth: '420px' }}>
        <div className="card shadow-sm p-4">
          <h4 className="text-center mb-3">Register</h4>

          {message && <div className="alert alert-success py-2">{message}</div>}
          {errors.non_field_errors && <div className="alert alert-danger py-2">{errors.non_field_errors}</div>}

          <form onSubmit={handleSubmit} className="d-grid gap-3">
            {/* Username */}
            <div>
              <input
                type="text"
                name="username"
                placeholder="Username"
                className={`form-control ${errors.username ? 'is-invalid' : ''}`}
                value={formData.username}
                onChange={handleChange}
                required
              />
              {errors.username && <div className="invalid-feedback">{errors.username}</div>}
            </div>

            {/* Email */}
            <div>
              <input
                type="email"
                name="email"
                placeholder="Email"
                className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                value={formData.email}
                onChange={handleChange}
                required
              />
              {errors.email && <div className="invalid-feedback">{errors.email}</div>}
            </div>

            {/* Password */}
            <div>
              <input
                type="password"
                name="password"
                placeholder="Password"
                className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                value={formData.password}
                onChange={handleChange}
                required
              />
              {errors.password && <div className="invalid-feedback">{errors.password}</div>}
            </div>

            {/* Confirm Password */}
            <div>
              <input
                type="password"
                name="confirm_password"
                placeholder="Confirm Password"
                className={`form-control ${errors.confirm_password ? 'is-invalid' : ''}`}
                value={formData.confirm_password}
                onChange={handleChange}
                required
              />
              {errors.confirm_password && <div className="invalid-feedback">{errors.confirm_password}</div>}
            </div>

            <button type="submit" className="btn btn-primary w-100">Register</button>

            <div className="text-center">
              <small>Already have an account? <Link to="/login">Login</Link></small>
            </div>
          </form>
        </div>
      </div>
      </div>
    </>
  );
}

export default Register;
