import React, { useState } from 'react';
import apiClient from '../api/apiClient';
import NavDash from '../components/NavDash';
import { useNavigate } from 'react-router-dom';

const AutoFillWarrantyPage = () => {
  const [file, setFile] = useState(null);
  const [formData, setFormData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const navigate = useNavigate();

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

const handleUpload = async () => {
  if (!file) return;

  const token = localStorage.getItem('access_token');
  const form = new FormData();
  form.append('file', file);

  try {
    setLoading(true);
    const response = await apiClient.post('/warranty/ocr/', form, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'multipart/form-data',
      },
    });

    console.log('OCR Response:', response.data);  // ✅ Debug log
    setFormData(response.data);
  } catch (err) {
    console.error('OCR failed:', err);
    setMessage('Failed to extract data. Please try again.');
  } finally {
    setLoading(false);
  }
};

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

const handleSubmit = async (e) => {
  e.preventDefault();
  const token = localStorage.getItem('access_token');

  try {
    await apiClient.post('/warranty/add-warranty/', formData, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    
    setTimeout(() => navigate('/dashboard'), 2500);
    setMessage('Warranty created successfully!');
  } catch (err) {
    console.error('Failed to submit form:', err);
    setMessage('Failed to submit form.');
  }
};

  return (
    <div className="container mt-4">
      <NavDash />
      <h2>🪄 AI Auto-Fill Warranty</h2>

      <div className="mb-3">
        <label className="form-label">Upload Invoice Image/PDF</label>
        <input type="file" className="form-control" onChange={handleFileChange} />
      </div>
      <button className="btn btn-primary mb-4" onClick={handleUpload} disabled={loading}>
        {loading ? 'Extracting...' : 'Auto Fill'}
      </button>

      {message && <div className="alert alert-info">{message}</div>}

      {formData && (
        <form onSubmit={handleSubmit}>
          {['product_name', 'brand', 'purchase_date', 'expiry_date', 'serial_number', 'notes'].map((field) => (
            <div className="mb-3" key={field}>
              <label className="form-label text-capitalize">{field.replace('_', ' ')}</label>
              <input
                type={field.includes('date') ? 'date' : 'text'}
                name={field}
                value={formData[field] || ''}
                onChange={handleChange}
                className="form-control"
              />
            </div>
          ))}
          <button type="submit" className="btn btn-success">Save Warranty</button>
        </form>
      )}
    </div>
  );
};

export default AutoFillWarrantyPage;
