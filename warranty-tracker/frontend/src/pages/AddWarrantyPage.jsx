import React, { useState, useEffect } from 'react';
import NavDash from '../components/NavDash';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/apiClient';

const AddWarrantyPage = () => {
  const [formData, setFormData] = useState({
    product_name: '',
    brand: '',
    purchase_date: '',
    duration: '',
    durationUnit: 'months',
    expiry_date: '',
    serial_number: '',
    notes: '',
    invoice: null
  });
  
  const [message, setMessage] = useState('');
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Auto-calculate expiry date
useEffect(() => {
  if (formData.purchase_date && formData.duration) {
    const purchase = new Date(formData.purchase_date);
    const durationVal = parseInt(formData.duration);
    const expiry = new Date(purchase);

    if (formData.durationUnit === 'months') {
      expiry.setMonth(expiry.getMonth() + durationVal);
    } else {
      expiry.setFullYear(expiry.getFullYear() + durationVal);
    }

    setFormData(prev => ({
      ...prev,
      expiry_date: expiry.toISOString().split('T')[0]
    }));
  }
}, [formData.purchase_date, formData.duration, formData.durationUnit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    setFormData(prev => ({ ...prev, invoice: e.target.files[0] }));
  };

const handleSubmit = async (e) => {
  e.preventDefault();

  const data = new FormData();
  const keysToExclude = ['duration', 'durationUnit'];

  for (let key in formData) {
    if (!keysToExclude.includes(key)) {
      // ⛔️ Avoid appending null invoice as a string
      if (key === 'invoice' && formData[key] === null) {
        continue;
      }
      data.append(key, formData[key]);
    }
  }

  const token = localStorage.getItem('access_token');
  console.log('Token:', token);
  if (!token) {
    setMessage('Not authenticated. Please login.');
    return;
  }

  try {
    setIsSubmitting(true);
    await apiClient.post('/warranty/add-warranty/', data, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'multipart/form-data',  // Force multipart even without file
      },
    });
    setMessage('Warranty added successfully!');
    setTimeout(() => navigate('/home'), 2500);
  } catch (error) {
    console.error('Submit failed:', error);
    if (error.response) {
      console.error('Backend response:', error.response.data);
    }
    setMessage('Failed to submit. Please try again.');
  } finally {
    setIsSubmitting(false);
  }
};


  return (
    <div className="container mt-5 pt-4">
      <NavDash />
      <div className="card shadow-lg p-4 mx-auto animate__animated animate__fadeIn" style={{ maxWidth: '700px' }}>
        <h3 className="mb-4 text-center">📄 Add a New Product Warranty</h3> 
        {message && <div className="alert alert-success py-2">{message}</div>}
        
        {/* Product Info */}
        <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <h5 className="mb-3"><i className="bi bi-box-seam me-2"></i>Product Details</h5>
          <div className="form-floating mb-3">
            <input
              type="text"
              className="form-control"
              id="productName"
              placeholder="Product Name"
              name="product_name"
              value={formData.product_name}
              onChange={handleChange}
              required
            />
            <label htmlFor="productName">Product Name</label>
          </div>

          <div className="form-floating mb-3">
            <input
              type="text"
              className="form-control"
              id="brand"
              placeholder="Brand"
              name="brand"
              value={formData.brand}
              onChange={handleChange}
            />
            <label htmlFor="brand">Brand</label>
          </div>
        </div>

        {/* Warranty Info */}
        <div className="mb-4">
          <h5 className="mb-3"><i className="bi bi-shield-check me-2"></i>Warranty Information</h5>
          <div className="form-floating mb-3">
            <input
              type="date"
              className="form-control"
              id="purchaseDate"
              name="purchase_date"
              value={formData.purchase_date}
              onChange={handleChange}
              required
            />
            <label htmlFor="purchaseDate">Purchase Date</label>
          </div>

          <div className="row g-2">
            <div className="col-md-6 form-floating mb-3">
              <input
                type="number"
                className="form-control"
                id="duration"
                placeholder="Duration"
                name="duration"
                value={formData.duration}
                onChange={handleChange}
              />
              <label htmlFor="duration">Warranty Duration</label>
            </div>
            <div className="col-md-6 mb-3">
              <label className="form-label">Unit</label>
              <select
                className="form-select"
                name="durationUnit"
                value={formData.durationUnit}
                onChange={handleChange}
              >
                <option value="months">Months</option>
                <option value="years">Years</option>
              </select>
            </div>
          </div>

          <div className="form-floating mb-3">
            <input
              type="text"
              className="form-control"
              id="expiryDate"
              value={formData.expiry_date}
              readOnly
              placeholder="Calculated Expiry"
            />
            <label htmlFor="expiryDate">Calculated Expiry Date</label>
          </div>
        </div>

        {/* Additional Details */}
        <div className="mb-4">
          <h5 className="mb-3"><i className="bi bi-info-circle me-2"></i>Other Details</h5>

          <div className="form-floating mb-3">
            <input
              type="text"
              className="form-control"
              id="serialNumber"
              name="serial_number"
              value={formData.serial_number}
              onChange={handleChange}
              placeholder="Serial Number"
            />
            <label htmlFor="serialNumber">Serial Number</label>
          </div>

          <div className="form-floating mb-3">
            <textarea
              className="form-control"
              placeholder="Additional Notes"
              id="notes"
              name="notes"
              style={{ height: '100px' }}
              value={formData.notes}
              onChange={handleChange}
            />
            <label htmlFor="notes">Additional Notes</label>
          </div>
        </div>

        {/* Invoice Upload */}
        <div className="mb-4">
          <h5 className="mb-3"><i className="bi bi-upload me-2"></i>Upload Invoice</h5>
          <input
            type="file"
            className="form-control"
            onChange={handleFileChange}
            accept=".pdf,.jpg,.png"
          />
        </div>

        <button type="submit" className="btn btn-success w-100">
          ➕ 
          {isSubmitting ? 'Submitting...' : 'Add Warranty'}
        </button>
        </form>
      </div>
    </div>
  );
};

export default AddWarrantyPage;