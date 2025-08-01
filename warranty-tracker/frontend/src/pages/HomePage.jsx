import React from 'react';
import NavDash from '../components/NavDash';
import { jwtDecode } from 'jwt-decode';


const HomePage = () => {
  let username = 'User';

  const token = localStorage.getItem('access_token');
  if (token) {
    try {
      const decoded = jwtDecode(token);
      username = decoded.username || 'User';
    } catch (err) {
      console.error('Invalid token');
    }
  }

  const features = [
    {
      title: 'Dashboard',
      icon: 'bi-bar-chart text-success',
      description: 'View and manage all your warranties.',
      link: '/dashboard',
      btnClass: 'btn-success',
    },
    {
      title: 'Add Warranty',
      icon: 'bi-plus-circle text-primary',
      description: 'Add new product warranty details easily.',
      link: '/add-warranty',
      btnClass: 'btn-primary',
    },
    {
      title: 'Documents Manager',
      icon: 'bi-folder2 text-warning',
      description: 'Manage, generate, view all your documents in a single page',
      link: '/upload',
      btnClass: 'btn-warning',
    },
    {
      title: 'Warranty Stats',
      icon: 'bi-graph-up text-danger',
      description: 'Visualize your warranty data & coverage.',
      link: '/stats',
      btnClass: 'btn-danger text-white',
    },
  ];

  return (
    <div className="container mt-5 pt-4">
   
      <NavDash />

      {/* Welcome Section */}
      <div className="text-center mb-5">
        <h2 className="fw-bold">Welcome, <span className="text-primary">{username}</span> 👋</h2>
        <p className="lead text-muted">All your warranties, organized and accessible in one place.</p>
      </div>

      {/* Feature Grid */}
      <div className="row g-4">
        {features.map((feature, index) => (
          <div key={index} className="col-md-6 col-lg-6">
            <div className="card h-100 shadow-sm border-0 hover-shadow transition">
              <div className="card-body d-flex flex-column justify-content-between">
                <h5 className="card-title d-flex justify-content-between align-items-center mb-3">
                  {feature.title}
                  <i className={`bi ${feature.icon} fs-4`}></i>
                </h5>
                <p className="card-text text-muted">{feature.description}</p>
                <a href={feature.link} className={`btn ${feature.btnClass} mt-auto w-100`}>
                  {feature.title}
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default HomePage;
