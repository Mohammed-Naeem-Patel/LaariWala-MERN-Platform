import React from 'react';
import { GoogleMap, LoadScript, MarkerF, InfoWindowF } from '@react-google-maps/api';

const mapContainerStyle = {
  width: '100%',
  height: '320px',
  borderRadius: '16px',
};

function GoogleVendorMap({ location, laariName, address }) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

  const center = {
    lat: location?.lat || 23.0225,
    lng: location?.lng || 72.5714,
  };

  if (!apiKey) {
    return (
      <div className="alert alert-warning text-center my-3 rounded-4 p-4 shadow-sm" role="alert">
        <i className="bi bi-exclamation-triangle-fill text-warning fs-3 mb-2 d-block"></i>
        <strong>Google Maps API key missing.</strong>
        <p className="small text-muted mb-0 mt-1">Add <code>VITE_GOOGLE_MAPS_API_KEY</code> to your <code>.env</code> file.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden shadow-sm rounded-4 border">
      <LoadScript googleMapsApiKey={apiKey}>
        <GoogleMap mapContainerStyle={mapContainerStyle} center={center} zoom={15}>
          <MarkerF position={center}>
            <InfoWindowF position={center}>
              <div className="p-1">
                <strong className="d-block text-dark">{laariName}</strong>
                <small className="text-muted">{address}</small>
              </div>
            </InfoWindowF>
          </MarkerF>
        </GoogleMap>
      </LoadScript>
    </div>
  );
}

export default GoogleVendorMap;