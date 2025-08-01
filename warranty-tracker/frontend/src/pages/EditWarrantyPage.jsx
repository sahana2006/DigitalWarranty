import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import apiClient from '../api/apiClient';
import NavDash from '../components/NavDash';

const EditWarrantyPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    product_name: '',
    brand: '',
    purchase_date: '',
    expiry_date: '',
    serial_number: '',
    notes: '',
  });

  useEffect(() => {
    const fetchWarranty = async () => {
      try {
        const token = localStorage.getItem('access_token');
        const response = await apiClient.get(`/warranty/edit/${id}/`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setFormData(response.data);
      } catch (error) {
        console.error('Error fetching warranty:', error);
      }
    };
    fetchWarranty();
  }, [id]);

  const handleChange = (e) => {
    setFormData({...formData, [e.target.name]: e.target.value });
  };


const handleSubmit = async (e) => {
  e.preventDefault();

  try {
    const token = localStorage.getItem('access_token');

    // Exclude 'invoice' from the update payload
    const { invoice, ...payload } = formData;

    const response = await apiClient.patch(`/warranty/edit/${id}/`, payload, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    console.log('Warranty updated:', response.data);
    navigate('/dashboard');
  } catch (error) {
    console.error('Error updating warranty:', error);
    console.log(error.response?.data);
  }
};

  return (
    <div className="container mt-5">
      <NavDash />
      <div className="card shadow p-4">
        <h3 className="mb-4 text-center">✏️ Edit Warranty Details</h3>
        <form onSubmit={handleSubmit} encType="multipart/form-data">
          <div className="row">
            {[
              { name: 'product_name', label: 'Product Name' },
              { name: 'brand', label: 'Brand' },
              { name: 'purchase_date', label: 'Purchase Date', type: 'date' },
              { name: 'expiry_date', label: 'Expiry Date', type: 'date' },
              { name: 'serial_number', label: 'Serial Number' },
              { name: 'notes', label: 'Additional Notes', type: 'text', optional: true },
            ].map(({ name, label, type = 'text', optional }) => (
              <div className="col-md-6 mb-3" key={name}>
                <label className="form-label">{label}</label>
                <input
                  type={type}
                  name={name}
                  value={formData[name]}
                  onChange={handleChange}
                  className="form-control"
                  required={!optional}
                  placeholder={optional ? 'Optional' : ''}
                />
              </div>
            ))}

            {/* <div className="col-md-12 mb-3">
              <label className="form-label">Invoice File (Upload new to replace)</label>
              <input
                type="file"
                name="invoice"
                accept=".jpg,.jpeg,.png,.pdf"
                onChange={handleFileChange}
                className="form-control"
              />
              <div className="form-text">Leave empty to keep current invoice file.</div>
            </div> */}
          </div> 

          <div className="d-flex justify-content-between mt-4">
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/dashboard')}>
              <i className="bi bi-arrow-left-circle me-1"></i> Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              <i className="bi bi-save me-1"></i> Update Warranty
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditWarrantyPage;