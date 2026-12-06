import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';

const vendorIcon = new L.Icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/684/684908.png',
  iconSize: [38, 38],
  iconAnchor: [19, 38],
  popupAnchor: [0, -38],
});

function VendorMap({ vendors }) {
  const defaultCenter = [23.0225, 72.5714];

  return (
    <div className="card border-0 shadow-sm overflow-hidden mb-4 rounded-4 hover-lift" style={{ height: '420px' }}>
      <MapContainer
        center={defaultCenter}
        zoom={13}
        scrollWheelZoom={false}
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {vendors.map((vendor) => (
          <Marker
            key={vendor._id}
            position={[vendor.location?.lat || 23.0225, vendor.location?.lng || 72.5714]}
            icon={vendorIcon}
          >
            <Popup>
              <div style={{ maxWidth: '210px' }} className="p-1">
                <h6 className="fw-bold mb-1 text-dark">{vendor.laariName}</h6>
                <span className="badge bg-brand text-white mb-2 px-2 py-1">{vendor.category}</span>
                <p className="small text-muted mb-2">{vendor.address}</p>
                <div className="d-flex justify-content-between align-items-center pt-2 border-top">
                  <span className="badge bg-warning text-dark px-2 py-1">
                    <i className="bi bi-star-fill text-dark me-1"></i>
                    {vendor.rating || '4.5'}
                  </span>
                  <span className={`badge ${vendor.isOpen ? 'bg-success' : 'bg-secondary'} px-2 py-1`}>
                    {vendor.isOpen ? 'Open Now' : 'Closed'}
                  </span>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}

export default VendorMap;