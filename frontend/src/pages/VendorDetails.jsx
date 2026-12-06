import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import API from '../services/api';
import { socket } from '../services/socket';
import { useCart } from '../context/CartContext';

function VendorDetails() {
  const { id } = useParams();
  const [vendor, setVendor] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { addToCart } = useCart();

  useEffect(() => {
    fetchVendorDetails();
    fetchVendorReviews();

    const handleMenuUpdate = ({ vendorId: updatedVendorId, menu }) => {
      if (updatedVendorId === id) {
        setVendor((prev) => (prev ? { ...prev, menu } : prev));
      }
    };

    const handleStatusUpdate = ({ vendorId: updatedVendorId, isOpen }) => {
      if (updatedVendorId === id) {
        setVendor((prev) => (prev ? { ...prev, isOpen } : prev));
      }
    };

    socket.on('menu_updated', handleMenuUpdate);
    socket.on('vendor_status_updated', handleStatusUpdate);

    return () => {
      socket.off('menu_updated', handleMenuUpdate);
      socket.off('vendor_status_updated', handleStatusUpdate);
    };
  }, [id]);

  const fetchVendorDetails = async () => {
    try {
      setLoading(true);
      const { data } = await API.get(`/vendors/${id}`);
      setVendor(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch vendor details');
    } finally {
      setLoading(false);
    }
  };

  const fetchVendorReviews = async () => {
    try {
      const { data } = await API.get(`/reviews/vendor/${id}`);
      setReviews(data);
    } catch (err) {
      console.error('Error fetching reviews:', err);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-brand" role="status"></div>
      </div>
    );
  }

  if (error || !vendor) {
    return (
      <div className="container py-5 text-center">
        <div className="alert alert-danger d-inline-block rounded-pill px-4">{error || 'Vendor not found'}</div>
      </div>
    );
  }

  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  const lat = vendor.location?.lat || 23.0225;
  const lng = vendor.location?.lng || 72.5714;

  return (
    <div className="container py-4">
      {/* Vendor Profile Header Card */}
      <div className="card border-0 shadow-sm overflow-hidden mb-4 rounded-4 hover-lift">
        <div className="row g-0">
          <div className="col-md-5">
            <img
              src={vendor.image || 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=800'}
              alt={vendor.laariName}
              className="img-fluid h-100 w-100 object-fit-cover"
              style={{ minHeight: '220px' }}
            />
          </div>
          <div className="col-md-7 p-4 d-flex flex-column justify-content-between">
            <div>
              <div className="d-flex align-items-center gap-2 mb-2 flex-wrap">
                <span className="badge bg-brand text-white px-3 py-2 rounded-pill d-inline-flex align-items-center gap-1">
                  <i className="bi bi-tag-fill"></i> {vendor.category}
                </span>
                {vendor.isOpen ? (
                  <span className="badge bg-success px-3 py-2 rounded-pill d-inline-flex align-items-center gap-1">
                    <i className="bi bi-circle-fill small badge-live-pulse"></i> LIVE
                  </span>
                ) : (
                  <span className="badge bg-secondary px-3 py-2 rounded-pill d-inline-flex align-items-center gap-1">
                    <i className="bi bi-moon-fill"></i> OFFLINE
                  </span>
                )}
                <span className="badge bg-warning text-dark px-3 py-2 rounded-pill d-inline-flex align-items-center gap-1">
                  <i className="bi bi-star-fill"></i>
                  {vendor.rating ? vendor.rating.toFixed(1) : 'New'}
                </span>
              </div>
              <h2 className="fw-bold mb-1">{vendor.laariName}</h2>
              <p className="text-muted mb-2 d-inline-flex align-items-center gap-1">
                <i className="bi bi-geo-alt-fill text-brand"></i>
                {vendor.address || 'Ahmedabad, Gujarat'}
              </p>
              <p className="small text-secondary mb-0 d-inline-flex align-items-center gap-1">
                <i className="bi bi-clock-fill text-warning"></i>
                {vendor.timing || '10:00 AM - 10:00 PM'}
              </p>
            </div>
            <div className="mt-3 pt-3 border-top d-flex align-items-center justify-content-between">
              <div>
                <span className="fw-bold text-dark"><i className="bi bi-info-circle me-1"></i>Status: </span>
                <span className={vendor.isOpen ? 'text-success fw-bold' : 'text-danger fw-bold'}>
                  {vendor.isOpen ? 'OPEN NOW' : 'CLOSED'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        {/* Food Menu List */}
        <div className="col-md-7">
          <div className="card border-0 shadow-sm p-4 rounded-4">
            <h5 className="fw-bold mb-3 d-inline-flex align-items-center gap-2">
              <i className="bi bi-journal-richtext text-brand"></i> Food Menu ({vendor.menu?.length || 0})
            </h5>
            {!vendor.menu || vendor.menu.length === 0 ? (
              <p className="text-muted mb-0">No menu items added by this vendor yet.</p>
            ) : (
              vendor.menu.map((item) => (
                <div
                  key={item._id}
                  className="d-flex justify-content-between align-items-center border-bottom py-3"
                >
                  <div className="d-flex align-items-center gap-3">
                    <img
                      src={item.image || 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=300'}
                      alt={item.name}
                      style={{ width: '65px', height: '65px', objectFit: 'cover', borderRadius: '12px' }}
                    />
                    <div>
                      <h6 className="fw-bold mb-1 d-inline-flex align-items-center gap-1">
                        <i className="bi bi-fire text-danger" style={{ fontSize: '12px' }}></i>
                        {item.name}
                      </h6>
                      <small className="text-muted d-block">{item.description}</small>
                    </div>
                  </div>
                  <div className="text-end">
                    <span className="fw-bold text-brand d-block mb-2">₹{item.price}</span>
                    {item.isAvailable && vendor.isOpen ? (
                      <button
                        className="btn btn-sm btn-outline-brand fw-bold px-4 rounded-pill shadow-sm d-inline-flex align-items-center gap-1"
                        onClick={() => addToCart(item, vendor)}
                      >
                        <i className="bi bi-plus-circle-fill"></i> ADD
                      </button>
                    ) : (
                      <span className="badge bg-secondary rounded-pill px-3 py-2 d-inline-flex align-items-center gap-1">
                        <i className="bi bi-ban"></i> {!vendor.isOpen ? 'Stall Closed' : 'Out of Stock'}
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Live Location Map */}
        <div className="col-md-5">
          <div className="card border-0 shadow-sm p-4 rounded-4">
            <h5 className="fw-bold mb-3 d-inline-flex align-items-center gap-2">
              <i className="bi bi-radar text-success"></i> Live Location
            </h5>
            {apiKey && apiKey !== 'YOUR_ACTUAL_GOOGLE_MAPS_API_KEY' ? (
              <iframe
                title="Vendor Location"
                width="100%"
                height="250"
                style={{ border: 0, borderRadius: '12px' }}
                loading="lazy"
                allowFullScreen
                src={`https://www.google.com/maps/embed/v1/place?key=${apiKey}&q=${lat},${lng}`}
              ></iframe>
            ) : (
              <div className="alert alert-warning mb-0 rounded-3">
                <i className="bi bi-exclamation-triangle me-2"></i>
                Google Maps API key missing. Add <code>VITE_GOOGLE_MAPS_API_KEY</code> to your <code>.env</code> file.
              </div>
            )}
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline-primary btn-sm fw-bold mt-3 rounded-pill py-2 d-inline-flex align-items-center justify-content-center gap-1"
            >
              <i className="bi bi-map-fill"></i> Open in Google Maps
            </a>
          </div>
        </div>
      </div>

      {/* Customer Reviews Section */}
      <div className="card border-0 shadow-sm p-4 mt-4 rounded-4">
        <h5 className="fw-bold mb-3 d-inline-flex align-items-center gap-2">
          <i className="bi bi-chat-square-quote-fill text-warning"></i> Customer Reviews ({reviews.length})
        </h5>
        {reviews.length === 0 ? (
          <p className="text-muted mb-0">No reviews submitted for this vendor yet.</p>
        ) : (
          <div className="d-flex flex-column gap-3">
            {reviews.map((rev) => (
              <div key={rev._id} className="border-bottom pb-3">
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <span className="fw-bold d-inline-flex align-items-center gap-1">
                    <i className="bi bi-person-circle text-secondary"></i> {rev.user?.name || 'Foodie'}
                  </span>
                  <div className="text-warning small">
                    {[...Array(rev.rating)].map((_, i) => (
                      <i key={i} className="bi bi-star-fill me-1"></i>
                    ))}
                  </div>
                </div>
                {rev.comment && <p className="text-muted small mb-1">{rev.comment}</p>}
                <span className="text-secondary small d-inline-flex align-items-center gap-1" style={{ fontSize: '11px' }}>
                  <i className="bi bi-calendar3"></i> {new Date(rev.createdAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default VendorDetails;