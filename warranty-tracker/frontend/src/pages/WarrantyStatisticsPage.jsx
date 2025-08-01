// src/pages/WarrantyStatsPage.jsx
import React, { useEffect, useState } from 'react';
import apiClient from '../api/apiClient';
import NavDash from '../components/NavDash';
import {
  BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, RadialBarChart, RadialBar
} from 'recharts';

const WarrantyStatsPage = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const COLORS = ['#4e73df', '#1cc88a', '#36b9cc', '#f6c23e', '#e74a3b', '#858796'];

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    const token = localStorage.getItem('access_token');
    try {
      const response = await apiClient.get('/warranty/stats/', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatMonthlyData = () => {
    return Object.entries(stats?.monthly_distribution || {}).map(([year, count]) => ({
      year,
      count,
    }));
  };

  const formatBrandData = () => {
    return Object.entries(stats?.brand_distribution || {}).map(([brand, count]) => ({
      name: brand,
      value: count,
    }));
  };
  
 const expiringData = stats ? [
   { name: 'Expiring Soon', value: stats.expiring_soon, fill: '#FF8042' },
   { name: 'Remaining', value: stats.total - stats.expiring_soon, fill: '#f0f0f0' },
 ] : [];
 
 const warrantyTips = [
   "🔐 Always upload the invoice for smooth warranty claims.",
   "📅 Check warranties monthly to avoid missing expiry dates.",
   "🧾 Keep all warranties organized in one place.",
   "⚠️ Set calendar reminders for key expiry dates.",
 ];
 const [currentTip, setCurrentTip] = useState(0);
 useEffect(() => {
   const interval = setInterval(() => {
     setCurrentTip((prev) => (prev + 1) % warrantyTips.length);
   }, 2000); // 5 sec rotation
   return () => clearInterval(interval);
 }, []);

 const icons = [
  "bi-bar-chart-fill",    // Total Warranties
  "bi-file-earmark-arrow-up-fill",  // Uploaded
  "bi-file-earmark-x-fill",         // Missing
  "bi-shield-check",      // Active
  "bi-exclamation-octagon-fill"    // Expired
];

  return (
    <div className="container-fluid p-4">
      <NavDash />
      <h3 className="text-center mb-4 text-dark">📊 Warranty Analytics Dashboard</h3>

      {loading ? (
        <div className="text-center my-5">
          <div className="spinner-border text-primary" role="status" />
          <p className="mt-3">Loading statistics...</p>
        </div>
      ) : stats ? (
        <>
          {/* Stat Cards */}
          <div className="row justify-content-center g-3 mb-3">
            
            {/* Tips Section */}
            <div className="row mt-3">
              <div className="col-12">
                <div className="alert alert-info text-center fw-semibold shadow-sm">
                  {warrantyTips[currentTip]}
                </div>
              </div>
            </div>

            {[
              { label: "Total Warranties", value: stats.total, bg: "primary" },
              { label: "Uploaded Invoices", value: stats.uploaded, bg: "success" },
              { label: "Missing Invoices", value: stats.missing, bg: "warning" },
              { label: "Active Warranties", value: stats.active, bg: "info" },
              { label: "Expired Warranties", value: stats.expired, bg: "danger" },
            ].map((card, idx) => (
              <div className="col-sm-6 col-md-4 col-xl-2" key={idx}>
                <div className={`card text-white bg-${card.bg} shadow-sm`}>
                  <div className="card-body p-3">
                    <i className={`bi ${icons[idx]} fs-3`}></i>
                    <p className="mb-1 fw-semibold small">{card.label}</p>
                    <h4 className="mb-0 fw-bold">{card.value}</h4>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Charts Section */}
          <div className="row g-3">
            {/* Brand Pie Chart */}
            <div className="col-md-4 mb-4">
              <div className="card shadow-sm p-3 h-100">
                <div className="text-center mb-2 fw-bold">Brand Distribution</div>
                <div className="card-body">
                  <ResponsiveContainer width="100%" height={280}>
                    <PieChart>
                      <Pie
                        data={formatBrandData()}
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        label={({ name, value }) => `${name} (${value})`}
                        dataKey="value"
                      >
                        {formatBrandData().map((entry, index) => (
                          <Cell key={index} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Monthly Bar Chart */}
            <div className="col-md-4 mb-4">
              <div className="card shadow-sm p-3 h-100">
                <div className="text-center mb-2 fw-bold">Yearly Purchases</div>
                <div className="card-body">
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={formatMonthlyData()}>
                      <XAxis dataKey="year" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="count" fill="#36b9cc" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          

          {/* Warranties expiring in 2 months */}
          {stats && (
            <div className="col-md-4 mb-4">
              <div className="card shadow-sm p-3 h-100">
               <div className="text-center mb-2 fw-bold">Expiring in Next 2 Months</div>
                 <div className="card-body">
                    <ResponsiveContainer width="100%" height={250}>
                        
                        <RadialBarChart
                          width={300}
                          height={300}
                          cx="50%"
                          cy="50%"
                          innerRadius="80%"
                          outerRadius="100%"
                          barSize={20}
                          data={expiringData}
                          startAngle={180}
                          endAngle={0}
                        >
                          <RadialBar
                            minAngle={15}
                            background
                            clockWise
                            dataKey="value"
                          />
                          <Tooltip />
                        </RadialBarChart>
                    </ResponsiveContainer>
                </div>
                <p className="text-center mt-2 fs-5 fw-bold text-danger">
                    {stats.expiring_soon} Warranties
                </p>
              </div>
            </div>
          )}
          </div>
        </>
      ) : (
        <div className="alert alert-info text-center">No statistics available.</div>
      )}
    </div>
  );
};

export default WarrantyStatsPage;
