import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Footer() {
  const { user } = useAuth();
  const isDashboardRole = user && (user.role === 'vendor' || user.role === 'admin');

  // If logged in as Vendor or Admin, show a clean, streamlined dashboard footer
  if (isDashboardRole) {
    return (
      <footer className="text-white py-3 mt-auto border-top border-secondary border-opacity-25" 
              style={{
                backgroundColor: '#0f172a',
                backdropFilter: 'blur(12px)',
                borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
              }}>
        <div className="container text-center">
          <small className="text-white-50">
            © {new Date().getFullYear()} LaariWala {user.role === 'vendor' ? 'Vendor Portal' : 'Admin Control Panel'}. All rights reserved.
          </small>
        </div>
      </footer>
    );
  }

  // Full Footer for Foodies and Public Visitors
  return (
    <footer className="text-white pt-5 pb-4 mt-auto border-top border-secondary border-opacity-25" 
            style={{
              backgroundColor: '#0f172a',
              backdropFilter: 'blur(12px)',
              borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
            }}>
      <div className="container py-3">
        <div className="row g-5">
          {/* Column 1: Brand Info & City Tag */}
          <div className="col-lg-4 col-md-6">
            <div className="d-flex align-items-center gap-2 mb-3">
              <span className="bg-brand text-white rounded-circle d-flex align-items-center justify-content-center shadow-sm" style={{ width: '38px', height: '38px', fontSize: '20px' }}>
                <i className="bi bi-shop"></i>
              </span>
              <h4 className="fw-bold text-white m-0 tracking-tight">Laari<span className="text-brand">Wala</span></h4>
            </div>
            <p className="text-white-50 small mb-3 lh-base">
              Empowering local street food vendors with real-time GPS tracking, digital ordering, and a direct connection to food lovers across the city.
            </p>
            <div className="d-inline-flex align-items-center bg-secondary bg-opacity-25 border border-secondary border-opacity-50 px-3 py-2 rounded-pill small text-white-50">
              <i className="bi bi-geo-alt-fill text-brand me-2"></i>
              <span>Live in <strong className="text-white">Ahmedabad, Gujarat</strong></span>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="col-lg-2 col-md-6 col-6">
            <h6 className="fw-bold text-white mb-3 text-uppercase fs-7 tracking-wider">Navigation</h6>
            <ul className="list-unstyled small m-0 d-flex flex-column gap-2">
              <li>
                <Link to="/" className="text-white-50 text-decoration-none hover-white transition-all d-inline-flex align-items-center gap-2">
                  <i className="bi bi-house-door text-brand"></i> Home
                </Link>
              </li>
              <li>
                <Link to="/explore" className="text-white-50 text-decoration-none hover-white transition-all d-inline-flex align-items-center gap-2">
                  <i className="bi bi-compass text-warning"></i> Explore Laaris
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-white-50 text-decoration-none hover-white transition-all d-inline-flex align-items-center gap-2">
                  <i className="bi bi-info-circle text-info"></i> About Us
                </Link>
              </li>
              <li>
                <Link to="/orders" className="text-white-50 text-decoration-none hover-white transition-all d-inline-flex align-items-center gap-2">
                  <i className="bi bi-bag-check text-success"></i> My Orders
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: For Vendors & Admin */}
          <div className="col-lg-2 col-md-6 col-6">
            <h6 className="fw-bold text-white mb-3 text-uppercase fs-7 tracking-wider">Partners</h6>
            <ul className="list-unstyled small m-0 d-flex flex-column gap-2">
              <li>
                <Link to="/register" className="text-white-50 text-decoration-none hover-white transition-all d-inline-flex align-items-center gap-2">
                  <i className="bi bi-person-plus text-primary"></i> Join as Vendor
                </Link>
              </li>
              {/* <li>
                <Link to="/login" className="text-white-50 text-decoration-none hover-white transition-all d-inline-flex align-items-center gap-2">
                  <i className="bi bi-speedometer2 text-info"></i> Vendor Portal
                </Link>
              </li>
              <li>
                <Link to="/login" className="text-white-50 text-decoration-none hover-white transition-all d-inline-flex align-items-center gap-2">
                  <i className="bi bi-shield-lock text-warning"></i> Admin Access
                </Link>
              </li> */}
            </ul>
          </div>

          {/* Column 4: Contact & Social Connect */}
          <div className="col-lg-4 col-md-6">
            <h6 className="fw-bold text-white mb-3 text-uppercase fs-7 tracking-wider">Stay Connected</h6>
            <p className="text-white-50 small mb-2 d-flex align-items-center gap-2">
              <i className="bi bi-envelope-fill text-brand"></i> support@laariwala.com
            </p>
            <p className="text-white-50 small mb-3">
              Have questions or want to list your food cart? Reach out to our support team 24/7.
            </p>
            <div className="d-flex gap-2">
              <a href="#facebook" className="btn btn-outline-light btn-sm rounded-circle d-flex align-items-center justify-content-center" style={{ width: '36px', height: '36px' }}>
                <i className="bi bi-facebook"></i>
              </a>
              <a href="#instagram" className="btn btn-outline-light btn-sm rounded-circle d-flex align-items-center justify-content-center" style={{ width: '36px', height: '36px' }}>
                <i className="bi bi-instagram"></i>
              </a>
              <a href="#twitter" className="btn btn-outline-light btn-sm rounded-circle d-flex align-items-center justify-content-center" style={{ width: '36px', height: '36px' }}>
                <i className="bi bi-twitter-x"></i>
              </a>
            </div>
          </div>
        </div>

        <hr className="my-4 border-secondary border-opacity-50" />

        {/* Bottom Copyright & Disclaimer */}
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 text-white-50 small">
          <div>© {new Date().getFullYear()} LaariWala Inc. All rights reserved.</div>
          <div className="d-flex gap-3">
            <a href="#privacy" className="text-white-50 text-decoration-none d-inline-flex align-items-center gap-1">
              <i className="bi bi-file-earmark-lock"></i> Privacy Policy
            </a>
            <span>•</span>
            <a href="#terms" className="text-white-50 text-decoration-none d-inline-flex align-items-center gap-1">
              <i className="bi bi-file-earmark-text"></i> Terms of Service
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;