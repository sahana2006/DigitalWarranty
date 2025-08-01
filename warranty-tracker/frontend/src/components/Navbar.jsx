import React from "react";

function Navbar() {
  return (
    <>
        {/* Navbar */}
        <nav className="navbar navbar-expand-lg navbar-light bg-white border-bottom shadow-sm fixed-top">
          <div className="container">
            <a className="navbar-brand fw-bold" href="/">
              <i className="bi bi-shield-check text-primary me-2"></i>WarrantyTracker
            </a>
            <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
              <span className="navbar-toggler-icon"></span>
            </button>
            <div className="collapse navbar-collapse justify-content-end" id="navbarNav">
              <ul className="navbar-nav me-3">
                <li className="nav-item"><a className="nav-link" href="/about"><i className="bi bi-info-circle me-1"></i>About</a></li>
                <li className="nav-item"><a className="nav-link" href="/"><i className="bi bi-house-door me-1"></i>Home</a></li>
                <li className="nav-item"><a className="nav-link" href="/register"><i className="bi bi-box-arrow-in-right me-1"></i>Register</a></li>
              </ul>
            </div>
          </div>
        </nav>
    </>
    );
}

export default Navbar;