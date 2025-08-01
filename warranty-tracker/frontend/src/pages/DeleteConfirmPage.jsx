import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import apiClient from '../api/apiClient';
import NavDash from '../components/NavDash';

const DeleteConfirmPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [warranty, setWarranty] = useState(null);

  useEffect(() => {
    const fetchWarranty = async () => {
      try {
        const response = await apiClient.get(`/warranty/detail/${id}/`);
        setWarranty(response.data);
      } catch (error) {
        console.error('Error fetching warranty:', error);
      }
    };

    fetchWarranty();
  }, [id]);

  const handleDelete = async () => {
    try {
      await apiClient.delete(`/warranty/delete/${id}/`);
      navigate('/dashboard'); // Redirect back to dashboard
    } catch (error) {
      console.error('Error deleting warranty:', error);
    }
  };

  return (
    <div className="container py-4">
      <NavDash />
      <div className="text-center mt-5">
        <h2>🗑️ Delete Warranty</h2>
        {warranty ? (
          <>
            <p>Are you sure you want to delete the warranty for <strong>{warranty.product_name}</strong>?</p>
            <button className="btn btn-danger me-2" onClick={handleDelete}>Yes, Delete</button>
            <button className="btn btn-secondary" onClick={() => navigate('/dashboard')}>Cancel</button>
          </>
        ) : (
          <p>Loading warranty details...</p>
        )}
      </div>
    </div>
  );
};

export default DeleteConfirmPage;
