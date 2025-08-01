import React from 'react';

const HomePage = () => {
  return (
    <>
{/* Navbar */}
<nav className="navbar navbar-expand-lg navbar-light bg-white border-bottom shadow-sm fixed-top">
  <div className="container">
    <a className="navbar-brand fw-bold" href="/">
      <i className="bi bi-shield-check text-primary me-2"></i>WarrantyTracker
    </a>
    <button
      className="navbar-toggler"
      type="button"
      data-bs-toggle="collapse"
      data-bs-target="#navbarNav"
    >
      <span className="navbar-toggler-icon"></span>
    </button>
    <div className="collapse navbar-collapse justify-content-end" id="navbarNav">
      <ul className="navbar-nav me-3">
        <li className="nav-item">
          <a className="nav-link" href="/about">
            <i className="bi bi-info-circle me-1"></i>About
          </a>
        </li>
      </ul>
      <div className="d-flex">
        <a href="/login" className="btn btn-outline-primary btn-sm me-2">Login</a>
        <a href="/register" className="btn btn-primary btn-sm">Register</a>
      </div>
    </div>
  </div>
</nav>

      {/* Hero Section */}
      <section className="py-5 text-center" style={{ backgroundColor: '#e6f2ff', marginTop: '70px' }}>
        <div className="container">
          <i className="bi bi-box-seam text-primary display-5 mb-3"></i>
          <h1 className="fw-semibold" style={{ fontSize: '2rem' }}>Manage All Your Product Warranties in One Place</h1>
          <p className="lead mb-3" style={{ fontSize: '1rem' }}>
            Track, organize and get notified before your warranties expire. Hassle-free, secure, and simple.
          </p>
          <a href="/add-warranty" className="btn btn-primary btn-md">
            <i className="bi bi-arrow-right-circle me-2"></i>Start Tracking
          </a>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-4">
        <div className="container">
          <h2 className="mb-4 text-center" style={{ fontSize: '1.5rem' }}>
            <i className="bi bi-stars text-primary me-2"></i>Key Features
          </h2>
          <div className="row text-center">
            <div className="col-md-4">
              <div className="card p-3 shadow-sm mb-4">
                <div className="card-body">
                  <i className="bi bi-calendar-event text-primary display-6 mb-2"></i>
                  <h5 className="card-title">Expiry Reminders</h5>
                  <p className="card-text" style={{ fontSize: '0.9rem' }}>
                    Get notified before warranties end—never miss a claim window.
                  </p>
                </div>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card p-3 shadow-sm mb-4">
                <div className="card-body">
                  <i className="bi bi-grid-1x2-fill text-primary display-6 mb-2"></i>
                  <h5 className="card-title">Centralized Dashboard</h5>
                  <p className="card-text" style={{ fontSize: '0.9rem' }}>
                    View, filter, and manage all your warranties in one unified dashboard.
                  </p>
                </div>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card p-3 shadow-sm mb-4">
                <div className="card-body">
                  <i className="bi bi-lock text-primary display-6 mb-2"></i>
                  <h5 className="card-title">Safe & Secure</h5>
                  <p className="card-text" style={{ fontSize: '0.9rem' }}>
                    Your data is encrypted and safely stored—privacy comes first.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-light text-center text-muted py-3 border-top">
        <div className="container">
          <p className="mb-0" style={{ fontSize: '0.9rem' }}>
            &copy; {new Date().getFullYear()} WarrantyTracker. All rights reserved.
          </p>
        </div>
      </footer>
    </>
  );
};

export default HomePage;
