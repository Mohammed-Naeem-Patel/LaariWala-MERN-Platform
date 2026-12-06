import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await login(email, password);
      if (res.user.role === 'admin') {
        navigate('/admin-dashboard');
      } else if (res.user.role === 'vendor') {
        navigate('/vendor-dashboard');
      } else {
        navigate('/explore');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      className="d-flex flex-column min-vh-100 justify-content-center align-items-center py-5 position-relative text-white"
      style={{
        backgroundImage: 'linear-gradient(rgba(15, 23, 42, 0.65), rgba(15, 23, 42, 0.80)), url("https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1600&auto=format&fit=crop&q=80")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <div className="container position-relative z-1">
        <div className="row justify-content-center align-items-center g-4">
          {/* Left Side: Foodie / Customer Story Banner */}
          <div className="col-lg-5 d-none d-lg-block text-white">
            <span className="badge bg-white text-danger fw-bold px-3 py-2 rounded-pill mb-3 shadow-sm">
              ✨ Foodie Welcome
            </span>
            <h1 className="display-5 fw-bold mb-3" style={{ lineHeight: '1.2' }}>
              Discover & Savor Authentic <span className="text-warning">Street Flavors</span>
            </h1>
            <p className="lead text-light opacity-90 fs-6">
              Log in to track your favorite laaris in real-time across Ahmedabad, explore live menus, and place instant orders!
            </p>
            <div className="d-flex align-items-center gap-3 mt-4">
              <img 
                src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=300" 
                alt="Foodie Delight" 
                className="rounded-4 shadow-lg object-fit-cover border border-white border-opacity-25" 
                style={{ width: '140px', height: '100px' }}
              />
              <img 
                src="https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=300" 
                alt="Street Food" 
                className="rounded-4 shadow-lg object-fit-cover border border-white border-opacity-25" 
                style={{ width: '140px', height: '100px' }}
              />
            </div>
          </div>

          {/* Right Side: Transparent Glassmorphic Login Form */}
          <div className="col-lg-5 col-md-7">
            <div className="card border-0 shadow-2xl p-4 rounded-4 text-dark"
                 style={{ 
                   backgroundColor: 'rgba(255, 255, 255, 0.88)', 
                   backdropFilter: 'blur(14px)',
                   border: '1px solid rgba(255, 255, 255, 0.4)'
                 }}>
              <h3 className="fw-bold text-center mb-4 text-brand d-inline-flex align-items-center justify-content-center gap-2 w-100">
                <i className="bi bi-box-arrow-in-right text-danger fs-3"></i> Login to LaariWala
              </h3>

              {error && <div className="alert alert-danger py-2"><i className="bi bi-exclamation-triangle-fill me-2"></i>{error}</div>}

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label fw-bold d-inline-flex align-items-center gap-1">
                    <i className="bi bi-envelope-fill text-primary"></i> Email Address
                  </label>
                  <input
                    type="email"
                    className="form-control py-2 rounded-3 bg-white bg-opacity-75"
                    required
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-bold d-inline-flex align-items-center gap-1">
                    <i className="bi bi-lock-fill text-warning"></i> Password
                  </label>
                  <input
                    type="password"
                    className="form-control py-2 rounded-3 bg-white bg-opacity-75"
                    required
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-brand w-100 fw-bold py-2 rounded-pill shadow-sm d-inline-flex align-items-center justify-content-center gap-2 text-white"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm" role="status"></span> Logging in...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-box-arrow-in-right"></i> Login
                    </>
                  )}
                </button>
              </form>

              <p className="text-center text-muted mt-3 mb-0">
                Don't have an account? <Link to="/register" className="text-brand fw-bold text-decoration-none">Register</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;