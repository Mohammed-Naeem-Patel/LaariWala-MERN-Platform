import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';
import { uploadImageToCloudinary } from '../utils/cloudinary';
import { showToast } from '../utils/alert';

function Register() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: 'foodie',
    categories: [],
    image: '',
  });
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const { data } = await API.get('/categories');
        if (Array.isArray(data)) {
          setCategories(data);
        }
      } catch (err) {
        console.error('Failed to fetch categories:', err);
      }
    };
    fetchCategories();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCategoryToggle = (categoryName) => {
    setFormData((prev) => {
      const exists = prev.categories.includes(categoryName);
      const updatedCategories = exists
        ? prev.categories.filter((c) => c !== categoryName)
        : [...prev.categories, categoryName];
      return { ...prev, categories: updatedCategories };
    });
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
      const imageUrl = await uploadImageToCloudinary(file);
      setFormData((prev) => ({ ...prev, image: imageUrl }));
      showToast.success('Laari photo uploaded successfully!');
    } catch (err) {
      showToast.error('Failed to upload image. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.role === 'vendor' && formData.categories.length === 0) {
      setError('Please select at least one food category that your Laari sells.');
      return;
    }

    setLoading(true);

    try {
      const payload = {
        ...formData,
        category: formData.categories.join(', '),
      };

      const res = await register(payload);
      if (res.user?.role === 'vendor' || res.role === 'vendor') {
        navigate('/vendor-dashboard');
      } else {
        navigate('/explore');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Dynamic Background Image based on selected role (Foodie vs Vendor)
  const foodieBg = 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1600&auto=format&fit=crop&q=80';
  const vendorBg = 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=1600&auto=format&fit=crop&q=80';
  const currentBg = formData.role === 'vendor' ? vendorBg : foodieBg;

  return (
    <div 
      className="d-flex flex-column min-vh-100 justify-content-center align-items-center py-5 position-relative text-white transition-all"
      style={{
        backgroundImage: `linear-gradient(rgba(15, 23, 42, 0.70), rgba(15, 23, 42, 0.85)), url("${currentBg}")`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <div className="container position-relative z-1 my-3">
        <div className="row justify-content-center">
          <div className="col-md-8 col-lg-6">
            <div className="card shadow-2xl border-0 p-4 rounded-4 text-dark"
                 style={{ 
                   backgroundColor: 'rgba(255, 255, 255, 0.92)', 
                   backdropFilter: 'blur(14px)',
                   border: '1px solid rgba(255, 255, 255, 0.4)'
                 }}>
              <h3 className="fw-bold text-center mb-1 d-inline-flex align-items-center justify-content-center gap-2 w-100 text-brand">
                <i className="bi bi-person-plus-fill text-success fs-3"></i> Create an Account
              </h3>
              <p className="text-muted text-center mb-4 small">
                {formData.role === 'vendor' ? '🛒 Register your Street Food Laari & manage live status' : '🍔 Join as a Foodie to discover and order from local carts'}
              </p>

              {error && <div className="alert alert-danger py-2"><i className="bi bi-exclamation-triangle-fill me-2"></i>{error}</div>}

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label fw-bold d-inline-flex align-items-center gap-1">
                    <i className="bi bi-person-badge-fill text-primary"></i> Account Type
                  </label>
                  <select
                    name="role"
                    className="form-select py-2 rounded-3 bg-white"
                    value={formData.role}
                    onChange={handleChange}
                  >
                    <option value="foodie">🍔 Foodie (Customer)</option>
                    <option value="vendor">🛒 Street Food Vendor (LaariWala)</option>
                  </select>
                </div>

                {formData.role === 'vendor' && (
                  <>
                    <div className="mb-3">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <label className="form-label fw-bold text-brand m-0 d-inline-flex align-items-center gap-1">
                          <i className="bi bi-tags-fill text-warning"></i> Stall Food Categories
                        </label>
                        <span className="badge bg-warning bg-opacity-25 text-dark rounded-pill px-2 py-1 small">
                          {formData.categories.length} Selected
                        </span>
                      </div>

                      {categories.length === 0 ? (
                        <div className="p-3 rounded-3 bg-light border text-muted small">
                          Loading categories from Admin...
                        </div>
                      ) : (
                        <div className="p-3 rounded-3 bg-white border shadow-sm">
                          <div className="row g-2">
                            {categories.map((cat) => {
                              const isChecked = formData.categories.includes(cat.name);
                              const checkboxId = `cat-check-${cat._id}`;
                              return (
                                <div key={cat._id} className="col-6">
                                  <label
                                    htmlFor={checkboxId}
                                    className={`d-flex align-items-center gap-2 p-2 rounded-3 border w-100 h-100 user-select-none ${
                                      isChecked
                                        ? 'border-danger bg-danger bg-opacity-10 text-dark fw-bold shadow-sm'
                                        : 'border-light bg-light text-secondary'
                                    }`}
                                    style={{ cursor: 'pointer', transition: 'all 0.15s ease' }}
                                  >
                                    <input
                                      id={checkboxId}
                                      type="checkbox"
                                      className="form-check-input m-0 flex-shrink-0"
                                      checked={isChecked}
                                      onChange={() => handleCategoryToggle(cat.name)}
                                    />
                                    <span className="small text-truncate">{cat.name}</span>
                                  </label>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                      <div className="form-text small">
                        Select all food items your Laari sells (e.g., Vadapav, Dabeli, Puff).
                      </div>
                    </div>

                    <div className="mb-3">
                      <label className="form-label fw-bold text-brand d-inline-flex align-items-center gap-1">
                        <i className="bi bi-image-fill text-info"></i> Laari / Stall Photo
                      </label>
                      <input
                        type="file"
                        accept="image/*"
                        className="form-control py-2 rounded-3 bg-white"
                        onChange={handleFileChange}
                        disabled={uploading}
                      />
                      {uploading && <span className="small text-muted d-block mt-1">Uploading to Cloudinary...</span>}
                      {formData.image && (
                        <div className="mt-2">
                          <span className="small text-success d-block mb-1"><i className="bi bi-check-circle"></i> Photo uploaded successfully!</span>
                          <img
                            src={formData.image}
                            alt="Laari Preview"
                            style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '12px' }}
                          />
                        </div>
                      )}
                    </div>
                  </>
                )}

                <div className="mb-3">
                  <label className="form-label fw-bold d-inline-flex align-items-center gap-1">
                    <i className="bi bi-person-fill text-secondary"></i> Full Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    className="form-control py-2 rounded-3 bg-white"
                    placeholder="John Doe"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-bold d-inline-flex align-items-center gap-1">
                    <i className="bi bi-envelope-fill text-danger"></i> Email Address
                  </label>
                  <input
                    type="email"
                    name="email"
                    className="form-control py-2 rounded-3 bg-white"
                    placeholder="name@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-bold d-inline-flex align-items-center gap-1">
                    <i className="bi bi-telephone-fill text-success"></i> Phone Number
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    className="form-control py-2 rounded-3 bg-white"
                    placeholder="9876543210"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-bold d-inline-flex align-items-center gap-1">
                    <i className="bi bi-lock-fill text-warning"></i> Password
                  </label>
                  <input
                    type="password"
                    name="password"
                    className="form-control py-2 rounded-3 bg-white"
                    placeholder="At least 6 characters"
                    value={formData.password}
                    onChange={handleChange}
                    minLength="6"
                    required
                  />
                </div>

                <button 
                  type="submit" 
                  className="btn btn-brand w-100 py-2 rounded-pill fw-bold shadow-sm d-inline-flex align-items-center justify-content-center gap-2 text-white" 
                  disabled={loading || uploading}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm" role="status"></span> Creating Account...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-person-plus-fill"></i> Register
                    </>
                  )}
                </button>
              </form>

              <p className="text-center text-muted mt-4 mb-0">
                Already have an account? <Link to="/login" className="text-brand fw-bold text-decoration-none">Login</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;