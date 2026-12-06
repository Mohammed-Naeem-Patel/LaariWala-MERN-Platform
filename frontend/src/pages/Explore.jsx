import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import API from '../services/api';
import { socket } from '../services/socket';

function RecenterMap({ location }) {
  const map = useMap();
  useEffect(() => {
    if (location?.lat && location?.lng) {
      map.flyTo([location.lat, location.lng], 15);
    }
  }, [location, map]);
  return null;
}

function Explore() {
  const [vendors, setVendors] = useState([]);
  const [categories, setCategories] = useState([]);
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [centerLoc, setCenterLoc] = useState({ lat: 23.0225, lng: 72.5714 });

  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  
  // Get search query from URL (?search=...) if it exists
  const searchQueryFromUrl = searchParams.get('search') || '';
  const [search, setSearch] = useState(searchQueryFromUrl);

  // Sync search state if URL params change externally
  useEffect(() => {
    const query = searchParams.get('search') || '';
    setSearch(query);
  }, [searchParams]);

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchVendors();

    socket.on('vendor_location_updated', ({ vendorId, location }) => {
      setVendors((prev) =>
        prev.map((v) => (v._id === vendorId ? { ...v, location } : v))
      );
      if (location?.lat && location?.lng) {
        setCenterLoc(location);
      }
    });

    return () => {
      socket.off('vendor_location_updated');
    };
  }, [category, search]);

  const fetchCategories = async () => {
    try {
      const { data } = await API.get('/categories');
      setCategories(data);
    } catch (err) {
      console.error('Failed to load categories:', err);
    }
  };

  const fetchVendors = async () => {
    try {
      setLoading(true);
      const params = {};
      if (category !== 'All') params.category = category;
      if (search) params.search = search;

      const { data } = await API.get('/vendors', { params });
      setVendors(data);

      const openVendors = data.filter((v) => v.isOpen && v.location);
      if (openVendors.length > 0) {
        setCenterLoc(openVendors[0].location);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Handle typing inside Explore page search box and update URL query params
  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearch(val);
    if (val) {
      setSearchParams({ search: val });
    } else {
      setSearchParams({});
    }
  };

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center flex-wrap mb-4">
        <div>
          <h2 className="fw-bold text-dark m-0 d-inline-flex align-items-center gap-2">
            <i className="bi bi-compass-fill text-brand"></i> Explore Street Food Vendors
          </h2>
          <p className="text-muted m-0">Find live food laaris near your location in real time</p>
        </div>
      </div>

      {/* Map Widget */}
      <div className="card border-0 shadow-sm overflow-hidden mb-4" style={{ height: '400px', borderRadius: '16px' }}>
        <MapContainer
          center={[centerLoc.lat, centerLoc.lng]}
          zoom={13}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://openstreetmap.org">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <RecenterMap location={centerLoc} />

          {vendors
            .filter((v) => v.isOpen && v.location)
            .map((vendor) => (
              <Marker
                key={vendor._id}
                position={[vendor.location.lat, vendor.location.lng]}
              >
                <Popup>
                  <div style={{ minWidth: '160px' }}>
                    <h6 className="fw-bold mb-1 d-inline-flex align-items-center gap-1">
                      <i className="bi bi-shop text-brand"></i> {vendor.laariName}
                    </h6>
                    <p className="small text-muted mb-1 d-inline-flex align-items-center gap-1">
                      <i className="bi bi-tag-fill text-warning"></i> {vendor.category}
                    </p>
                    <button
                      className="btn btn-sm btn-brand w-100 mt-2 rounded-pill fw-bold d-inline-flex align-items-center justify-content-center gap-1"
                      onClick={() => navigate(`/vendor/${vendor._id}`)}
                    >
                      <i className="bi bi-eye-fill"></i> View Menu
                    </button>
                  </div>
                </Popup>
              </Marker>
            ))}
        </MapContainer>
      </div>

      {/* Filter and Search Section */}
      <div className="row g-3 mb-4">
        <div className="col-md-6">
          <div className="input-group shadow-sm rounded-pill overflow-hidden border">
            <span className="input-group-text bg-white border-0 ps-3">
              <i className="bi bi-search text-muted"></i>
            </span>
            <input
              type="text"
              className="form-control border-0 py-2"
              placeholder="Search vendor or dish name..."
              value={search}
              onChange={handleSearchChange}
            />
          </div>
        </div>

        <div className="col-md-6">
          <div className="d-flex gap-2 overflow-auto py-1">
            <button
              className={`btn btn-sm text-nowrap rounded-pill px-4 fw-bold d-inline-flex align-items-center gap-1 ${
                category === 'All' ? 'btn-brand shadow-sm' : 'bg-white text-dark border'
              }`}
              onClick={() => setCategory('All')}
            >
              <i className="bi bi-grid-fill"></i> All
            </button>
            {categories.map((cat) => (
              <button
                key={cat._id}
                className={`btn btn-sm text-nowrap rounded-pill px-4 fw-bold d-inline-flex align-items-center gap-1 ${
                  category === cat.name ? 'btn-brand shadow-sm' : 'bg-white text-dark border'
                }`}
                onClick={() => setCategory(cat.name)}
              >
                <i className="bi bi-tag-fill"></i> {cat.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Vendor Cards Grid */}
      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-brand" role="status"></div>
        </div>
      ) : vendors.length === 0 ? (
        <div className="card border-0 shadow-sm p-5 text-center rounded-4">
          <i className="bi bi-shop-window display-4 text-muted d-block mb-3"></i>
          <h5>No Vendors Found</h5>
          <p className="text-muted">Try adjusting your search query or category filter.</p>
        </div>
      ) : (
        <div className="row g-4">
          {vendors.map((vendor) => (
            <div key={vendor._id} className="col-md-6 col-lg-4">
              <div className="card h-100 border-0 shadow-sm overflow-hidden hover-lift rounded-4 position-relative">
                <div className="position-absolute top-0 end-0 m-3 z-1">
                  <span className={`badge ${vendor.isOpen ? 'bg-success' : 'bg-secondary'} px-3 py-2 shadow-sm fw-bold d-inline-flex align-items-center gap-1`}>
                    <i className={`bi bi-circle-fill small ${vendor.isOpen ? 'badge-live-pulse' : ''}`}></i>
                    {vendor.isOpen ? 'LIVE' : 'CLOSED'}
                  </span>
                </div>
                <img
                  src={vendor.image || 'https://images.unsplash.com/photo-1626132647523-66f5bf380027?w=500'}
                  className="card-img-top"
                  alt={vendor.laariName}
                  style={{ height: '210px', objectFit: 'cover' }}
                />
                <div className="card-body d-flex flex-column p-4">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <h5 className="card-title fw-bold m-0 d-inline-flex align-items-center gap-1">
                      <i className="bi bi-shop text-brand"></i> {vendor.laariName}
                    </h5>
                    <span className="badge bg-warning text-dark px-2 py-1 d-inline-flex align-items-center gap-1">
                      <i className="bi bi-star-fill text-dark"></i>
                      {vendor.rating ? vendor.rating.toFixed(1) : '4.5'}
                    </span>
                  </div>
                  <span className="badge bg-light text-dark align-self-start mb-2 border fw-normal px-2 py-1 d-inline-flex align-items-center gap-1">
                    <i className="bi bi-tag-fill text-warning"></i> {vendor.category}
                  </span>
                  <p className="card-text text-muted small flex-grow-1">{vendor.description}</p>
                  <p className="text-secondary small mb-3 d-inline-flex align-items-center gap-1">
                    <i className="bi bi-geo-alt-fill text-brand"></i>
                    {vendor.address}
                  </p>
                  <button
                    className="btn btn-outline-brand w-100 fw-bold rounded-pill py-2 d-inline-flex align-items-center justify-content-center gap-2"
                    onClick={() => navigate(`/vendor/${vendor._id}`)}
                  >
                    <i className="bi bi-arrow-right-circle-fill"></i> View Vendor Details
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Explore;