import React from 'react';
import { Link } from 'react-router-dom';

function About() {
  return (
    <div className="d-flex flex-column min-vh-100 bg-white">
      {/* Hero Header */}
      <section className="py-5 text-white position-relative" style={{ backgroundColor: '#0f172a' }}>
        <div className="container py-5 text-center">
          <span className="badge bg-brand text-white fw-bold px-3 py-2 rounded-pill mb-3">
            📖 About LaariWala
          </span>
          <h1 className="display-4 fw-bold mb-3">Empowering Street Food Heroes</h1>
          <p className="lead text-white-50 mx-auto" style={{ maxWidth: '700px' }}>
            Bridging the gap between traditional Indian street carts (laaris) and modern digital foodies through real-time GPS tracking and live ordering.
          </p>
        </div>
      </section>

      {/* Who We Are & Why Choose Us */}
      <section className="py-5">
        <div className="container py-4">
          <div className="row g-5 align-items-center mb-5">
            <div className="col-lg-6">
              <h2 className="fw-bold mb-3 text-dark">Who We Are</h2>
              <p className="text-muted lh-base">
                LaariWala is Ahmedabad's premier street food marketplace. Street vendors are the heartbeat of our food culture, yet they face challenges when carts change locations or customers cannot find them. We built LaariWala to give every vendor a digital storefront and GPS tracking beacon.
              </p>
              <p className="text-muted lh-base">
                Whether it is piping hot Vadapav, crispy Pani Puri, or buttery Pav Bhaji, our platform connects food lovers directly with street cart owners instantly.
              </p>
            </div>
            <div className="col-lg-6">
              <div className="p-4 rounded-4 bg-light border shadow-sm">
                <h4 className="fw-bold mb-3 text-brand">Why Choose LaariWala?</h4>
                <ul className="list-unstyled d-flex flex-column gap-3 mb-0">
                  <li className="d-flex align-items-start gap-3">
                    <i className="bi bi-check-circle-fill text-success fs-5"></i>
                    <div>
                      <strong>Live GPS Tracking:</strong> Track when vendors shift positions on the street map in real time.
                    </div>
                  </li>
                  <li className="d-flex align-items-start gap-3">
                    <i className="bi bi-check-circle-fill text-success fs-5"></i>
                    <div>
                      <strong>Direct Vendor Support:</strong> 100% of your earnings and reviews support hardworking local families.
                    </div>
                  </li>
                  <li className="d-flex align-items-start gap-3">
                    <i className="bi bi-check-circle-fill text-success fs-5"></i>
                    <div>
                      <strong>Dynamic Live Menus:</strong> Check stock availability and real-time prices before ordering.
                    </div>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* How Our System Works */}
          <div className="text-center mb-5 pt-4">
            <h2 className="fw-bold text-dark">How Our System Works</h2>
            <p className="text-muted">A seamless 3-step experience for foodies and street vendors</p>
          </div>

          <div className="row g-4 text-center">
            <div className="col-md-4">
              <div className="card border-0 shadow-sm p-4 rounded-4 h-100 hover-lift">
                <div className="bg-brand bg-opacity-10 text-brand rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3" style={{ width: '60px', height: '60px', fontSize: '24px' }}>
                  <i className="bi bi-search"></i>
                </div>
                <h5 className="fw-bold">1. Discover & Track</h5>
                <p className="text-muted small mb-0">Browse nearby laaris on our interactive Leaflet map and check if their stall is live.</p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card border-0 shadow-sm p-4 rounded-4 h-100 hover-lift">
                <div className="bg-brand bg-opacity-10 text-brand rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3" style={{ width: '60px', height: '60px', fontSize: '24px' }}>
                  <i className="bi bi-cart-plus"></i>
                </div>
                <h5 className="fw-bold">2. Order Instantly</h5>
                <p className="text-muted small mb-0">Add delicious street dishes to your cart and place orders via Cash on Delivery or Online.</p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card border-0 shadow-sm p-4 rounded-4 h-100 hover-lift">
                <div className="bg-brand bg-opacity-10 text-brand rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3" style={{ width: '60px', height: '60px', fontSize: '24px' }}>
                  <i className="bi bi-bell-fill"></i>
                </div>
                <h5 className="fw-bold">3. Live Status Updates</h5>
                <p className="text-muted small mb-0">Receive instant WebSocket alerts as the vendor accepts, prepares, and gets your food ready.</p>
              </div>
            </div>
          </div>

          <div className="text-center mt-5">
            <Link to="/explore" className="btn btn-brand rounded-pill px-5 py-3 fw-bold shadow-sm">
              Explore Laaris Now 🚀
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default About;