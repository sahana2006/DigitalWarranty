import React from "react";
import "./Sidebar.css";
import LogoutModal from "./LogoutModal";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

function Sidebar({ isOpen, onClose }) {
  const [showModal, setShowModal] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    // optionally clear user info
    localStorage.removeItem("user");
    setShowModal(false);
    // redirect to login page
    navigate("/login");
  };
  return (
    <div className={`sidebar bg-light ${isOpen ? "open" : ""}`}>
        {/* close (×) button */}
      <button className="btn-close m-3" onClick={onClose}></button> 
      <ul className="nav flex-column p-3">
        <li className="nav-item"><a href="/home" className="nav-link">🏠 Home</a></li>
        <li className="nav-item"><a href="/profile" className="nav-link">👤 Profile</a></li>
        <li className="nav-item" onClick={() => setShowModal(true)}><a className="nav-link">🚪 Logout</a></li>
      </ul>
      <LogoutModal
        show={showModal}
        onClose={() => setShowModal(false)}
        onConfirm={handleLogout}
      />
    </div>
  );
}

export default Sidebar;
