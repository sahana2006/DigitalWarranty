// src/pages/DocumentManagerPage.jsx
import React, { useEffect, useState } from 'react';
import apiClient from '../api/apiClient';
import NavDash from '../components/NavDash';
import * as XLSX from 'xlsx';

const DocumentManagerPage = () => {
  const [warranties, setWarranties] = useState([]);
  const [messageMap, setMessageMap] = useState({});
  const [filter, setFilter] = useState('all');
  const [hoveredId, setHoveredId] = useState(null); // To show preview

  const BASE_URL = "http://127.0.0.1:8000"; 

  useEffect(() => {
    fetchAllWarranties();
  }, []);

  const fetchAllWarranties = async () => {
    const token = localStorage.getItem('access_token');
    try {
      const response = await apiClient.get('/warranty/list/', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setWarranties(response.data);
    } catch (error) {
      console.error('Error fetching warranties:', error);
    }
  };

  const handleUpload = async (e, warrantyId) => {
    const file = e.target.files[0];
    if (!file) return;

    const token = localStorage.getItem('access_token');
    const formData = new FormData();
    formData.append('invoice', file);

    try {
      await apiClient.post(`/warranty/upload-invoice/${warrantyId}/`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      });
      setMessageMap((prev) => ({ ...prev, [warrantyId]: '✅ Invoice uploaded successfully.' }));
      fetchAllWarranties();
    } catch (error) {
      console.error('Upload failed:', error);
      setMessageMap((prev) => ({ ...prev, [warrantyId]: '❌ Upload failed. Please try again.' }));
    }
  };

  const handleGeneratePDF = async (warrantyId) => {
    const token = localStorage.getItem('access_token');
    try {
      const response = await apiClient.get(`/warranty/generate-pdf/${warrantyId}/`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        responseType: 'blob',
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `invoice_${warrantyId}.pdf`);
      document.body.appendChild(link);
      link.click();
      setMessageMap((prev) => ({ ...prev, [warrantyId]: '📄 PDF generated successfully.' }));
    } catch (error) {
      console.error('PDF generation failed:', error);
      setMessageMap((prev) => ({ ...prev, [warrantyId]: '❌ PDF generation failed.' }));
    }
  };


    const handleExportExcel = () => {
      const worksheet = XLSX.utils.json_to_sheet(
        filteredWarranties.map((w) => ({
          'Product Name': w.product_name,
          'Brand': w.brand,
          'Purchase Date': w.purchase_date,
          'Expiry Date': w.expiry_date,
          'Serial Number': w.serial_number || 'N/A',
          'Invoice Uploaded': w.invoice ? '✅ Yes' : '❌ No',
        }))
      );

      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Warranties');

      XLSX.writeFile(workbook, 'warranties_export.xlsx');
    };
  
    const filteredWarranties = warranties.filter((w) => {
      if (filter === 'missing') return !w.invoice;
      if (filter === 'uploaded') return !!w.invoice;
      return true;
    });

  const renderWarrantyCard = (warranty) => (
    <div className="card h-100 shadow-sm border-0">
      <div className="card-body d-flex flex-column justify-content-between">
        <div>
          <h5 className="card-title text-primary">{warranty.product_name}</h5>
          <h6 className="card-subtitle mb-2 text-muted">{warranty.brand}</h6>
          <p className="card-text small">
            <strong>Serial:</strong> {warranty.serial_number || 'N/A'}
          </p>
          
          {messageMap[warranty.id] && (
            <div className="alert alert-info py-1 px-2 text-sm mb-2" role="alert">
              {messageMap[warranty.id]}
            </div>
          )}
          
          {warranty.invoice ? (
            <>
              <div
                className="position-relative w-100 mb-2"
                onMouseEnter={() => setHoveredId(warranty.id)}
                onMouseLeave={() => setHoveredId(null)}
              >
                <a
                  href={`${BASE_URL}${warranty.invoice}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline-success w-100"
                >
                  📄 View Invoice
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
              
              <label className="btn btn-outline-warning w-100 position-relative mb-2">
                🔁 Replace Invoice
                <input
                  type="file"
                  hidden
                  onChange={(e) => handleUpload(e, warranty.id)}
                />
              </label>
            </>
          ) : (
            <>
              <span className="badge bg-warning text-dark mb-2">Missing Invoice</span>
              <label className="btn btn-outline-primary w-100 position-relative">
                📤 Upload Invoice
                <input
                  type="file"
                  hidden
                  onChange={(e) => handleUpload(e, warranty.id)}
                />
              </label>
              <button
                className="btn btn-outline-secondary w-100 mt-2"
                onClick={() => handleGeneratePDF(warranty.id)}
              >
                🧾 Generate PDF
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="container mt-4">
      <NavDash />
      <h2 className="text-center mb-4">📂 Document Manager</h2>

      <div className="d-flex justify-content-end mb-3">
        <button className="btn btn-outline-success me-3" onClick={handleExportExcel} >
            📊 Export as Excel
        </button>

        <select
          className="form-select w-auto"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="all">📂 All Warranties</option>
          <option value="missing">🟡 Missing Invoices</option>
          <option value="uploaded">📄 Uploaded Invoices</option>
        </select>
      </div>

      {filteredWarranties.length === 0 ? (
        <div className="alert alert-info text-center">
          No warranties match this filter.
        </div>
      ) : filteredWarranties.length === 1 ? (
        <div className="d-flex justify-content-center">
          <div style={{ maxWidth: '400px', width: '100%' }}>
            {renderWarrantyCard(filteredWarranties[0])}
          </div>
        </div>
      ) : (
        <div className="row g-4">
          {filteredWarranties.map((warranty) => (
            <div className="col-md-6 col-lg-4" key={warranty.id}>
              {renderWarrantyCard(warranty)}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DocumentManagerPage;
