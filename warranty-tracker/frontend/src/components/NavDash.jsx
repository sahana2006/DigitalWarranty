import React, { useState } from "react";
import Sidebar from "./SideBar"; // import the Sidebar
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";

function Navbar() {
  const [isSidebarOpen, setSidebarOpen] = useState(false);
    const navigate = useNavigate();
  return (
    <>
      <nav className="navbar navbar-expand-lg navbar-light bg-white border-bottom shadow-sm fixed-top">
        <div className="container">
          <a className="navbar-brand fw-bold" href="/home">
            <i className="bi bi-shield-check text-primary me-2"></i>WarrantyTracker
          </a>

          <div className="d-flex align-items-center">
            <button className="nav-link me-3" onClick={() => navigate('/chatbot')}>
              <i className="bi bi-robot fs-3 text-info"></i>
            </button>

            {/* Sidebar toggle button (top-right) */}
            <button className="btn btn-outline-secondary me-2" onClick={() => setSidebarOpen(true)}>
              <i className="bi bi-list"></i>
            </button>

            <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
              <span className="navbar-toggler-icon"></span>
            </button>
          </div>
          {/* Sidebar Component */}
          <Sidebar isOpen={isSidebarOpen} onClose={() => setSidebarOpen(false)} />
        </div>
      </nav>


    </>
  );
}

export default Navbar;
