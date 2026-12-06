import React, { useState, useEffect } from 'react';
import API from '../services/api';
import { showToast } from '../utils/alert';
import { useAuth } from '../context/AuthContext';

function Profile() {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    laariName: '',
    address: '',
    description: '',
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const isVendor = user?.role === 'vendor';

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data } = await API.get('/users/profile');
        setFormData({
          name: data.name || '',
          email: data.email || '',
          phone: data.phone || '',
          laariName: data.vendorProfile?.laariName || '',
          address: data.vendorProfile?.address || '',
          description: data.vendorProfile?.description || '',
          password: '',
          confirmPassword: ''
        });
      } catch (err) {
        console.error('Failed to fetch profile:', err);
        showToast.error('Failed to load profile details.');
      } finally {
        setFetching(false);
      }
    };
    fetchProfile();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.password && formData.password !== formData.confirmPassword) {
      showToast.error('New passwords do not match!');
      return;
    }

    setLoading(true);
    try {
      const updatePayload = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
      };

      if (isVendor) {
        updatePayload.laariName = formData.laariName;
        updatePayload.address = formData.address;
        updatePayload.description = formData.description;
      }

      if (formData.password) {
        updatePayload.password = formData.password;
      }

      const { data } = await API.put('/users/profile', updatePayload);
      
      // Update local storage user data so Navbar name updates immediately
      const storedUser = JSON.parse(localStorage.getItem('user')) || {};
      storedUser.name = data.name;
      storedUser.email = data.email;
      storedUser.phone = data.phone;
      localStorage.setItem('user', JSON.stringify(storedUser));

      showToast.success('Profile updated successfully!');
      setFormData(prev => ({ ...prev, password: '', confirmPassword: '' }));
    } catch (err) {
      showToast.error(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-brand" role="status"></div>
      </div>
    );
  }

  return (
    <div 
      className="d-flex flex-column min-vh-100 justify-content-center align-items-center py-5 position-relative text-white"
      style={{
        backgroundImage: 'linear-gradient(rgba(15, 23, 42, 0.70), rgba(15, 23, 42, 0.85)), url("https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1600&auto=format&fit=crop&q=80")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <div className="container position-relative z-1 my-3">
        <div className="row justify-content-center">
          <div className="col-md-8 col-lg-7">
            <div className="card shadow-2xl border-0 p-4 rounded-4 text-dark"
                 style={{ 
                   backgroundColor: 'rgba(255, 255, 255, 0.90)', 
                   backdropFilter: 'blur(14px)',
                   border: '1px solid rgba(255, 255, 255, 0.4)'
                 }}>
              <div className="text-center mb-4">
                <div className="bg-brand text-white rounded-circle d-inline-flex align-items-center justify-content-center shadow-sm mb-2" style={{ width: '64px', height: '64px', fontSize: '28px' }}>
                  <i className={`bi ${isVendor ? 'bi-shop' : 'bi-person-fill'}`}></i>
                </div>
                <h3 className="fw-bold text-brand m-0">{isVendor ? 'Vendor Profile & Laari Settings' : 'Foodie Profile'}</h3>
                <p className="text-muted small">Manage your account credentials and personal details</p>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-bold d-inline-flex align-items-center gap-1">
                      <i className="bi bi-person-badge-fill text-primary"></i> Full Name
                    </label>
                    <input
                      type="text"
                      name="name"
                      className="form-control py-2 rounded-3 bg-white"
                      value={formData.name}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-bold d-inline-flex align-items-center gap-1">
                      <i className="bi bi-telephone-fill text-success"></i> Phone Number
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      className="form-control py-2 rounded-3 bg-white"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label fw-bold d-inline-flex align-items-center gap-1">
                    <i className="bi bi-envelope-fill text-danger"></i> Email Address
                  </label>
                  <input
                    type="email"
                    name="email"
                    className="form-control py-2 rounded-3 bg-white"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>

                {isVendor && (
                  <>
                    <hr className="my-3 border-secondary opacity-25" />
                    <h6 className="fw-bold text-dark mb-3">
                      <i className="bi bi-shop text-info me-1"></i> Laari Stall Information
                    </h6>
                    <div className="mb-3">
                      <label className="form-label fw-bold">Laari / Stall Name</label>
                      <input
                        type="text"
                        name="laariName"
                        className="form-control py-2 rounded-3 bg-white"
                        value={formData.laariName}
                        onChange={handleChange}
                      />
                    </div>
                    <div className="row">
                      <div className="col-md-6 mb-3">
                        <label className="form-label fw-bold">Street Address</label>
                        <input
                          type="text"
                          name="address"
                          className="form-control py-2 rounded-3 bg-white"
                          value={formData.address}
                          onChange={handleChange}
                        />
                      </div>
                      <div className="col-md-6 mb-3">
                        <label className="form-label fw-bold">Stall Description</label>
                        <input
                          type="text"
                          name="description"
                          className="form-control py-2 rounded-3 bg-white"
                          value={formData.description}
                          onChange={handleChange}
                        />
                      </div>
                    </div>
                  </>
                )}

                <hr className="my-4 border-secondary opacity-25" />
                <h6 className="fw-bold text-dark mb-3">
                  <i className="bi bi-shield-lock-fill text-warning me-1"></i> Change Password (Optional)
                </h6>

                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-bold d-inline-flex align-items-center gap-1">
                      <i className="bi bi-lock-fill text-warning"></i> New Password
                    </label>
                    <input
                      type="password"
                      name="password"
                      className="form-control py-2 rounded-3 bg-white"
                      placeholder="Leave blank to keep current"
                      value={formData.password}
                      onChange={handleChange}
                      minLength="6"
                    />
                  </div>

                  <div className="col-md-6 mb-4">
                    <label className="form-label fw-bold d-inline-flex align-items-center gap-1">
                      <i className="bi bi-lock-fill text-success"></i> Confirm Password
                    </label>
                    <input
                      type="password"
                      name="confirmPassword"
                      className="form-control py-2 rounded-3 bg-white"
                      placeholder="Re-type new password"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <button 
                  type="submit" 
                  className="btn btn-brand w-100 py-2 rounded-pill fw-bold shadow-sm d-inline-flex align-items-center justify-content-center gap-2 text-white" 
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm" role="status"></span> Updating...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-check-circle-fill"></i> Save Changes
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;