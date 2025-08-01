import React, { useEffect, useState } from 'react';
import apiClient from '../api/apiClient';
import NavDash from '../components/NavDash';

const ProfilePage = () => {
  const [profile, setProfile] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '' });
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await apiClient.get('/accounts/profile/');
        setProfile(res.data);
        setFormData({ name: res.data.name, email: res.data.email });
      } catch (err) {
        console.error('Error fetching profile:', err);
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSave = async () => {
    try {
      const res = await apiClient.put('/accounts/profile/', formData);
      setProfile(res.data);
      setEditMode(false);
      setMessage('Profile updated successfully!');
    } catch (error) {
      console.error('Error updating profile:', error);
      setMessage('Failed to update profile.');
    }
  };

  return (
    <div className="container py-4">
      <NavDash />
      <div className="text-center mt-5">
        <h2 className="fw-bold" style={{ fontSize: '2rem' }}>
          <span role="img" aria-label="profile" style={{ color: '#6a1b9a' }}></span> My Profile
        </h2>
        {message && (
          <div className="alert alert-info mt-3">
            {message}
          </div>
        )}
        {profile ? (
          <div
            className="mx-auto mt-4 p-4 bg-white rounded-4 shadow"
            style={{ maxWidth: '420px', border: '1px solid #eee' }}
          >
            {editMode ? (
              <>
                <div className="mb-3 text-start">
                  <label className="form-label">Name</label>
                  <input
                    className="form-control"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                  />
                </div>
                <div className="mb-3 text-start">
                  <label className="form-label">Email</label>
                  <input
                    className="form-control"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                  />
                </div>
                <div className="d-flex justify-content-between mt-4">
                  <button className="btn btn-success" onClick={handleSave}>💾 Save</button>
                  <button className="btn btn-secondary" onClick={() => setEditMode(false)}>Cancel</button>
                </div>
              </>
            ) : (
              <>
                <h4 className="mb-3">
                  Welcome back, <span className="text-primary fw-semibold">{profile.name}!</span>
                </h4>
                <p className="mb-1">
                  <strong>Email:</strong> <span className="text-dark">{profile.email}</span>
                </p>
                <p className="text-muted fst-italic mt-3">
                  🎯 Your profile is secure and up to date.
                </p>
                <button className="btn btn-outline-dark mt-3" onClick={() => setEditMode(true)}>
                  ✏️ Edit Profile
                </button>
              </>
            )}
          </div>
        ) : (
          <p>Loading profile...</p>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
