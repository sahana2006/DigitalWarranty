import React, { useEffect, useState } from 'react';
import apiClient from '../api/apiClient';
import NavDash from '../components/NavDash';
import { useNavigate } from 'react-router-dom';

const DashboardPage = () => {
  const [warranties, setWarranties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [sortOption, setSortOption] = useState('purchase_desc');
  const [hoveredId, setHoveredId] = useState(null); // To show preview
  
  const BASE_URL = "http://127.0.0.1:8000"; 
  const navigate = useNavigate();

  useEffect(() => {
    fetchWarranties();
  }, []);

  const fetchWarranties = async () => {
    const token = localStorage.getItem('access_token');
    try {
      const response = await apiClient.get('/warranty/list/', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setWarranties(response.data);
    } catch (error) {
      console.error('Error fetching warranties:', error);
    } finally {
      setLoading(false);
    }
  };

  const isExpired = (expiryDate) => new Date(expiryDate) < new Date();

  const isExpiringSoon = (expiryDate) => {
    const today = new Date();
    const expiry = new Date(expiryDate);
    const diff = (expiry - today) / (1000 * 60 * 60 * 24);
    return diff >= 0 && diff <= 30;
  };

  const getStatusBadge = (expiryDate) => {
    if (isExpired(expiryDate)) return <span className="badge bg-danger">Expired</span>;
    if (isExpiringSoon(expiryDate)) return <span className="badge bg-warning text-dark">Expiring Soon</span>;
    return <span className="badge bg-success">Active</span>;
  };

  const filteredWarranties = warranties.filter((warranty) => {
    const queryMatch =
      warranty.product_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      warranty.brand.toLowerCase().includes(searchQuery.toLowerCase());

    const expiryDate = warranty.expiry_date;

    // It will exclude warranties that are already expired
    if (filterType === 'active' && isExpired(expiryDate)) return false;
    // It will exclude warranties that are still active
    if (filterType === 'expired' && !isExpired(expiryDate)) return false;

    return queryMatch;
  });
  
  const sortedWarranties = [...filteredWarranties].sort((a, b) => {
    if (sortOption === 'purchase_desc') {
      return new Date(b.purchase_date) - new Date(a.purchase_date);
    } else if (sortOption === 'purchase_asc') {
      return new Date(a.purchase_date) - new Date(b.purchase_date);
    } else if (sortOption === 'expiry_asc') {
      return new Date(a.expiry_date) - new Date(b.expiry_date);
    } else if (sortOption === 'expiry_desc') {
      return new Date(b.expiry_date) - new Date(a.expiry_date);
    } else if (sortOption === 'brand_asc') {
      return a.brand.localeCompare(b.brand);
    } else if (sortOption === 'brand_desc') {
      return b.brand.localeCompare(a.brand);
    }
    return 0;
  });


  return (
    <div className="container py-4">
      <NavDash />
      <h2 className="text-center mb-4">📦 Your Warranty Cards</h2>

      {/* Search + Filter */}
      <div className="row mb-4">
        <div className="col-md-6 mb-2">
          <input
            type="text"
            className="form-control"
            placeholder="Search by product or brand..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="col-md-3">
          <select
            className="form-select"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
          >
            <option value="all">All</option>
            <option value="active">Active</option>
            <option value="expired">Expired</option>
          </select>
        </div>
        <div className="col-md-3">
          <select
            className="form-select"
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value)}
          >
            <option value="purchase_desc">Purchase Date ↓</option>
            <option value="purchase_asc">Purchase Date ↑</option>
            <option value="expiry_asc">Expiry Date ↑</option>
            <option value="expiry_desc">Expiry Date ↓</option>
            <option value="brand_asc">Brand A-Z</option>
            <option value="brand_desc">Brand Z-A</option>
          </select>
        </div>
      </div>

      {/* Warranty Cards */}
      {loading ? (
        <div className="text-center">Loading...</div>
      ) : filteredWarranties.length === 0 ? (
        <div className="text-center text-muted">No warranties found.</div>
      ) : (
        <div className="row g-4">
          {sortedWarranties.map((warranty) => (
            <div key={warranty.id} className="col-md-6 col-lg-4">
              <div className="card h-100 shadow border-0 text-center p-3 bg-light">
                <div className="card-body d-flex flex-column justify-content-between">
                  <h4 className="card-title">{warranty.product_name}</h4>

                  {/* Edit & Delete Buttons */}
                  <div className="mb-2">
                    <button
                      className="btn btn-sm btn-warning me-2"
                      onClick={() => navigate(`/warranty/edit/${warranty.id}`)}
                    >
                      ✏️ Edit
                    </button>
                    <button
                      className="btn btn-sm btn-danger"
                      onClick={() => navigate(`/warranty/delete/${warranty.id}`)}
                    >
                      🗑️ Delete
                    </button>
                  </div>

                  {getStatusBadge(warranty.expiry_date)}

                  <p><i className="bi bi-tag me-2"></i><strong>Brand:</strong> {warranty.brand}</p>
                  <p><i className="bi bi-calendar-check me-2"></i><strong>Purchase Date:</strong> {warranty.purchase_date}</p>
                  <p><i className="bi bi-calendar-x me-2"></i><strong>Expiry Date:</strong> {warranty.expiry_date}</p>
                  <p><i className="bi bi-hash me-2"></i><strong>Serial No:</strong> {warranty.serial_number}</p>

                  {warranty.invoice && (
                    <div
                      className="position-relative w-100 mb-2"
                      onMouseEnter={() => setHoveredId(warranty.id)}
                      onMouseLeave={() => setHoveredId(null)}
                    >
                        <a
                          href={`${BASE_URL}${warranty.invoice}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-outline-primary mt-2"
                        >
                          <i className="bi bi-receipt-cutoff me-1"></i>View Invoice
                        </a>
                        {/* ✅ Show preview only if it's an image and hovered */}
                        {hoveredId === warranty.id &&
                          /\.(jpg|jpeg|png|gif|webp)$/i.test(warranty.invoice) && (
                            <div
                              className="position-absolute bg-white border p-1 shadow rounded"
                              style={{
                                top: '105%',
                                left: '0',
                                width: '220px',
                                zIndex: 10,
                              }}
                            >
                              <img
                                src={`${BASE_URL}${warranty.invoice}`}
                                alt="Invoice Preview"
                                className="img-fluid rounded"
                                style={{ maxHeight: '180px', objectFit: 'contain' }}
                              />
                            </div>
                          )}
                    </div>
                  )}
                </div>
                
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
