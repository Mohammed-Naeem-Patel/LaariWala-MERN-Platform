import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { user, logout } = useAuth();
  const { lang, toggleLanguage, t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    try {
      if (user && user.role === 'vendor') {
        await API.put('/vendors/profile/me', { isOpen: false });
      }
    } catch (err) {
      console.error('Failed to auto-close stall on logout:', err);
    } finally {
      logout();
      setIsOpen(false);
      navigate('/login');
    }
  };

  const handleOrdersClick = (e) => {
    setIsOpen(false);
    if (!user) {
      e.preventDefault();
      navigate('/login');
    }
  };

  const closeMenu = () => setIsOpen(false);

  const getNavLinkClass = (path) => {
    const isActive = location.pathname === path;
    return `nav-link fw-semibold px-2 py-1 rounded-pill transition-all d-inline-flex align-items-center gap-1 text-nowrap small ${
      isActive ? 'text-white bg-white bg-opacity-10' : 'text-white-50'
    }`;
  };

  // Determine brand logo destination based on user role so vendors/admins don't get sent to foodie Home
  const getBrandDestination = () => {
    if (user?.role === 'vendor') return '/vendor-dashboard';
    if (user?.role === 'admin') return '/admin-dashboard';
    return '/';
  };

  const isFoodieOrGuest = !user || user.role === 'foodie';

  return (
    <>
      <style>{`
        .hover-nav-link:hover {
          color: #ffffff !important;
          background-color: rgba(255, 255, 255, 0.12) !important;
        }
      `}</style>
      <nav className="navbar navbar-expand-xl navbar-dark sticky-top shadow-sm py-2" style={{ backgroundColor: '#0f172a', borderBottom: '1px solid rgba(255, 255, 255, 0.1)' }}>
        <div className="container-fluid px-3 px-lg-4">
          <Link className="navbar-brand fw-extrabold fs-4 text-white d-flex align-items-center gap-2 me-3 text-nowrap" to={getBrandDestination()} onClick={closeMenu} style={{ letterSpacing: "-0.5px" }}>
            <span className="bg-brand text-white rounded-circle d-flex align-items-center justify-content-center shadow-sm" style={{ width: '32px', height: '32px', fontSize: '16px' }}>
              <i className="bi bi-shop"></i>
            </span>
            Laari<span className="text-brand">Wala</span>
          </Link>

          <button
            className="navbar-toggler border-0 shadow-none"
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            aria-expanded={isOpen}
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className={`collapse navbar-collapse ${isOpen ? 'show' : ''} mt-3 mt-xl-0`}>
            <ul className="navbar-nav me-auto mb-2 mb-xl-0 align-items-xl-center gap-1 flex-nowrap">
              {/* Foodie & Guest Links Only */}
              {isFoodieOrGuest && (
                <>
                  <li className="nav-item">
                    <Link className={`${getNavLinkClass('/')} hover-nav-link`} to="/" onClick={closeMenu}>
                      <i className="bi bi-house-door-fill text-brand me-1"></i> Home
                    </Link>
                  </li>
                  <li className="nav-item">
                    <Link className={`${getNavLinkClass('/explore')} hover-nav-link`} to="/explore" onClick={closeMenu}>
                      <i className="bi bi-compass-fill text-warning me-1"></i> Explore Laaris
                    </Link>
                  </li>
                  <li className="nav-item">
                    <Link className={`${getNavLinkClass('/about')} hover-nav-link`} to="/about" onClick={closeMenu}>
                      <i className="bi bi-info-circle-fill text-info me-1"></i> About Us
                    </Link>
                  </li>
                  <li className="nav-item">
                    <Link className={`${getNavLinkClass('/orders')} hover-nav-link`} to="/orders" onClick={handleOrdersClick}>
                      <i className="bi bi-bag-check-fill text-success me-1"></i> {t('myOrders')}
                    </Link>
                  </li>
                </>
              )}

              {/* Vendor Link Only */}
              {user && user.role === 'vendor' && (
                <li className="nav-item ms-xl-1">
                  <Link className="nav-link fw-bold text-info px-2.5 py-1 rounded-pill bg-info bg-opacity-10 border border-info border-opacity-25 hover-nav-link d-inline-flex align-items-center gap-1 text-nowrap style-tiny" to="/vendor-dashboard" onClick={closeMenu}>
                    <i className="bi bi-speedometer2"></i> Vendor Panel
                  </Link>
                </li>
              )}

              {/* Admin Link Only */}
              {user && user.role === 'admin' && (
                <li className="nav-item ms-xl-1">
                  <Link className="nav-link fw-bold text-warning px-2.5 py-1 rounded-pill bg-warning bg-opacity-10 border border-warning border-opacity-25 hover-nav-link d-inline-flex align-items-center gap-1 text-nowrap style-tiny" to="/admin-dashboard" onClick={closeMenu}>
                    <i className="bi bi-shield-lock-fill"></i> Admin Panel
                  </Link>
                </li>
              )}
            </ul>

            <div className="d-flex align-items-center gap-2 flex-nowrap pt-3 pt-xl-0 border-top border-secondary border-opacity-25 border-xl-0">
              {/* Language Switcher - Strictly Vendor Only */}
              {user && user.role === 'vendor' && (
                <button
                  className="btn btn-outline-light btn-sm fw-bold rounded-pill px-2.5 py-1 shadow-sm d-inline-flex align-items-center gap-1 text-nowrap style-tiny"
                  onClick={toggleLanguage}
                >
                  <i className="bi bi-translate text-warning"></i> {lang === 'en' ? 'हिन्दी' : 'English'}
                </button>
              )}

              {user ? (
                <div className="d-flex align-items-center gap-2 flex-nowrap">
                  {user.role === 'foodie' || user.role === 'vendor' ? (
                    <Link to="/profile" className="text-decoration-none" onClick={closeMenu} title="View & Edit Profile">
                      <span 
                        className="fw-bold text-white style-tiny bg-secondary bg-opacity-25 px-2.5 py-1 rounded-pill border border-secondary border-opacity-50 text-truncate d-inline-block hover-nav-link" 
                        style={{ maxWidth: '130px', cursor: 'pointer' }}
                      >
                        <i className="bi bi-person-circle text-brand me-1"></i> {user.name}
                      </span>
                    </Link>
                  ) : (
                    <span 
                      className="fw-bold text-white style-tiny bg-secondary bg-opacity-25 px-2.5 py-1 rounded-pill border border-secondary border-opacity-50 text-truncate d-inline-block" 
                      style={{ maxWidth: '130px' }}
                      title={user.name}
                    >
                      <i className="bi bi-person-circle text-brand me-1"></i> {user.name}
                    </span>
                  )}

                  <button className="btn btn-outline-danger btn-sm rounded-pill px-2.5 py-1 fw-semibold shadow-sm d-inline-flex align-items-center gap-1 text-nowrap style-tiny" onClick={handleLogout}>
                    <i className="bi bi-box-arrow-right"></i> Logout
                  </button>
                </div>
              ) : (
                <div className="d-flex align-items-center gap-2 flex-nowrap">
                  <Link className="btn btn-outline-light btn-sm rounded-pill px-3 py-1 fw-semibold text-nowrap style-tiny" to="/login" onClick={closeMenu}>
                    <i className="bi bi-box-arrow-in-right"></i> Login
                  </Link>
                  <Link className="btn btn-brand btn-sm rounded-pill px-3 py-1 fw-semibold shadow-sm text-white text-nowrap style-tiny" to="/register" onClick={closeMenu}>
                    <i className="bi bi-person-plus-fill"></i> Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>
    </>
  );
}

export default Navbar;