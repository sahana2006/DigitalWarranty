import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/apiClient'; // Axios instance
import Navbar from '../components/Navbar';

const LoginPage = () => {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });
  
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

const handleSubmit = async (e) => {
  e.preventDefault();
  try {
    const response = await apiClient.post('/api/token/', formData); // ✅ this is the correct JWT login endpoint
    localStorage.setItem('access_token', response.data.access);
    localStorage.setItem('refresh_token', response.data.refresh);
    apiClient.defaults.headers['Authorization'] = `Bearer ${response.data.access}`;
    navigate('/home');
  } catch (error) {
    console.error(error);
    setError('Invalid username or password.');
  }
};

  return (
    <>
      <Navbar />
      <div className="container d-flex justify-content-center">
        <div className="card shadow-sm p-4 mt-5" style={{ maxWidth: '400px', width: '100%' }}>
          <h3 className="text-center mb-4">Login</h3>
          {error && <div className="alert alert-danger">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <input
                type="text"
                className="form-control"
                name="username"
                placeholder="Username"
                value={formData.username}
                onChange={handleChange}
                required
              />
            </div>
            <div className="mb-3">
              <input
                type="password"
                className="form-control"
                name="password"
                placeholder="Password"
                value={formData.password}
                onChange={handleChange}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary w-100">Login</button>
          </form>
          <div className="mt-3 text-center">
            Don't have an account? <a href="/register">Register</a>
          </div>
        </div>
      </div>
    </>
  );
};

export default LoginPage;
