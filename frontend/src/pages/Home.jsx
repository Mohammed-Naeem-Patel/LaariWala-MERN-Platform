import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../services/api';
import { socket } from '../services/socket';
import { showToast } from '../utils/alert';

function Home() {
  const [stats, setStats] = useState({
    activeStalls: 0,
    totalVendors: 0,
    rating: '4.8'
  });

  const [categoryCounts, setCategoryCounts] = useState({
    'Pani Puri & Chaat': 0,
    'South Indian': 0,
    'Pav Bhaji & Vadapav': 0,
    'Chinese & Indo-Western': 0
  });

  const [liveReviews, setLiveReviews] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  // State to manage the active playing video modal safely
  const [activeVideo, setActiveVideo] = useState(null);

  useEffect(() => {
    const fetchLiveStatsAndReviews = async () => {
      try {
        const vendorRes = await API.get('/vendors');
        const ratingRes = await API.get('/reviews/stats/average').catch(() => ({ data: { averageRating: '4.8' } }));
        
        // Fetch recent reviews for live feed ticker
        const reviewsRes = await API.get('/reviews/recent').catch(() => ({ data: [] }));
        if (Array.isArray(reviewsRes.data)) {
          setLiveReviews(reviewsRes.data.slice(0, 3));
        }

        let activeCount = 0;
        let totalCount = 0;

        if (Array.isArray(vendorRes.data)) {
          const data = vendorRes.data;
          activeCount = data.filter((v) => v.isOpen).length;
          totalCount = data.length;

          const counts = {
            'Pani Puri & Chaat': 0,
            'South Indian': 0,
            'Pav Bhaji & Vadapav': 0,
            'Chinese & Indo-Western': 0
          };

          data.forEach((v) => {
            const cat = v.category;
            if (counts[cat] !== undefined) {
              counts[cat] += 1;
            } else {
              if (cat && cat.toLowerCase().includes('chaat')) counts['Pani Puri & Chaat'] += 1;
              else if (cat && cat.toLowerCase().includes('south')) counts['South Indian'] += 1;
              else if (cat && (cat.toLowerCase().includes('pav') || cat.toLowerCase().includes('vada'))) counts['Pav Bhaji & Vadapav'] += 1;
              else counts['Chinese & Indo-Western'] += 1;
            }
          });

          setCategoryCounts(counts);
        }

        setStats({
          activeStalls: activeCount,
          totalVendors: totalCount,
          rating: ratingRes.data.averageRating || '4.8'
        });

      } catch (err) {
        console.error('Failed to fetch public stats:', err);
      }
    };

    fetchLiveStatsAndReviews();

    // Socket listeners for real-time updates without page reload
    socket.on('vendor_status_updated', () => {
      fetchLiveStatsAndReviews();
    });

    socket.on('new_review_posted', (newReview) => {
      setLiveReviews((prev) => [newReview, ...prev.slice(0, 2)]);
    });

    return () => {
      socket.off('vendor_status_updated');
      socket.off('new_review_posted');
    };
  }, []);

  const handleSearchSubmit = async (e) => {
    e.preventDefault();
    const trimmedQuery = searchQuery.trim();

    if (!trimmedQuery) {
      navigate('/explore');
      return;
    }

    try {
      const { data } = await API.get('/vendors', { params: { search: trimmedQuery } });
      
      if (Array.isArray(data) && data.length > 0) {
        navigate(`/explore?search=${encodeURIComponent(trimmedQuery)}`);
      } else {
        showToast.error("Sorry, this vendor doesn't exist. Try searching for another active street food cart!");
      }
    } catch (err) {
      console.error('Search validation error:', err);
      showToast.error('An error occurred while searching. Please try again.');
    }
  };

  const categories = [
    { name: 'Pani Puri & Chaat', icon: 'bi-egg-fried', count: `${categoryCounts['Pani Puri & Chaat']} Vendors`, bg: 'bg-danger text-white' },
    { name: 'South Indian', icon: 'bi-disc', count: `${categoryCounts['South Indian']} Vendors`, bg: 'bg-warning text-dark' },
    { name: 'Pav Bhaji & Vadapav', icon: 'bi-basket2-fill', count: `${categoryCounts['Pav Bhaji & Vadapav']} Vendors`, bg: 'bg-success text-white' },
    { name: 'Chinese & Indo-Western', icon: 'bi-fire', count: `${categoryCounts['Chinese & Indo-Western']} Vendors`, bg: 'bg-primary text-white' },
  ];

  const reelVideos = [
    { 
      id: 1, 
      title: 'Spicy Pani Puri Splash', 
      vendor: 'Shreeji Laari', 
      thumb: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=500',
      videoUrl: 'https://media.w3.org/2010/05/sintel/trailer.mp4'
    },
    { 
      id: 2, 
      title: 'Crispy Butter Vadapav', 
      vendor: 'Ahmedabad Chaat', 
      thumb: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=500',
      videoUrl: 'https://media.w3.org/2010/05/sintel/trailer.mp4'
    },
    { 
      id: 3, 
      title: 'Tawa Pulav Live', 
      vendor: 'Manek Chowk', 
      thumb: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=500',
      videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4'
    },
    { 
      id: 4, 
      title: 'Cheese Burst Dosa', 
      vendor: 'South Express', 
      thumb: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=500',
      videoUrl: 'https://vjs.zencdn.net/v/oceans.mp4'
    },
    { 
      id: 5, 
      title: 'Amdavadi Sev Khamani', 
      vendor: 'Khamanwala', 
      thumb: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=500',
      videoUrl: 'https://media.w3.org/2010/05/sintel/trailer.mp4'
    },
    { 
      id: 6, 
      title: 'Tandoori Momos', 
      vendor: 'Smoke Street', 
      thumb: 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=500',
      videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4'
    },
  ];

  return (
    <div className="d-flex flex-column min-vh-100" style={{ backgroundColor: '#fcfdff' }}>
      {/* Hero Section */}
      <section 
        className="py-5 position-relative text-white overflow-hidden shadow"
        style={{
          backgroundImage: 'linear-gradient(rgba(0, 0, 0, 0.65), rgba(0, 0, 0, 0.75)), url("https://images.unsplash.com/photo-1601050690597-df0568f70950?w=1600&auto=format&fit=crop&q=80")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          minHeight: '620px',
          display: 'flex',
          alignItems: 'center'
        }}
      >
        <div className="container py-lg-5 position-relative z-1">
          <div className="row align-items-center g-5">
            <div className="col-lg-7 text-center text-lg-start">
              <span className="badge bg-white text-danger fw-bold px-3 py-2 rounded-pill mb-3 border shadow-sm">
                🚀 Live Street Vendor Discovery & Tracking
              </span>
              <h1 className="display-4 fw-black text-white mb-3" style={{ lineHeight: "1.1", letterSpacing: "-1.5px" }}>
                Your Favorite <span className="text-warning">Laariwala</span>, Delivered Live.
              </h1>
              <p className="lead text-light mb-4 fs-5 opacity-90">
                Discover authentic street food vendors, track your favorite food carts in real-time across the street layout, and get instant cravings sorted.
              </p>

              <form onSubmit={handleSearchSubmit} className="p-2 bg-white rounded-pill shadow-lg d-flex align-items-center mx-auto mx-lg-0" style={{ maxWidth: '500px' }}>
                <i className="bi bi-search text-muted ms-3 me-2 fs-5"></i>
                <input 
                  type="text" 
                  className="form-control border-0 shadow-none bg-transparent" 
                  placeholder="Search 'Spicy Chaat' or vendor name..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <button type="submit" className="btn btn-brand rounded-pill px-4 py-2 fw-semibold text-white text-decoration-none border-0">
                  Search
                </button>
              </form>
            </div>

            {/* Stats Box - Visible on both Mobile and Desktop */}
            <div className="col-lg-5">
              <div className="position-relative p-4 rounded-4 shadow-2xl mx-auto" 
                   style={{ 
                     background: 'rgba(255, 255, 255, 0.12)', 
                     backdropFilter: 'blur(16px)', 
                     border: '1px solid rgba(255, 255, 255, 0.3)',
                     maxWidth: '420px'
                   }}>
                <div className="d-flex align-items-center gap-3 mb-3">
                  <div className="bg-success rounded-circle p-2 text-white shadow-sm d-flex align-items-center justify-content-center" style={{ width: '45px', height: '45px' }}>
                    <i className="bi bi-geo-alt-fill fs-5"></i>
                  </div>
                  <div>
                    <h6 className="mb-0 fw-bold text-white">Live GPS Radar Active</h6>
                    <small className="text-light opacity-75">Ahmedabad Street Grid</small>
                  </div>
                </div>
                <hr className="border-light opacity-25" />
                <div className="d-flex justify-content-between text-center pt-2">
                  <div>
                    <h4 className="fw-bold text-warning mb-0">{stats.activeStalls}</h4>
                    <small className="text-light opacity-75">Active Laaris</small>
                  </div>
                  <div className="border-end border-light opacity-25"></div>
                  <div>
                    <h4 className="fw-bold text-warning mb-0">
                      <i className="bi bi-star-fill text-warning me-1" style={{ fontSize: '13px' }}></i>
                      {stats.rating}
                    </h4>
                    <small className="text-light opacity-75">Foodie Rating</small>
                  </div>
                  <div className="border-end border-light opacity-25"></div>
                  <div>
                    <h4 className="fw-bold text-warning mb-0">{stats.totalVendors}</h4>
                    <small className="text-light opacity-75">Total Stalls</small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Categories Grid */}
      <section className="py-5" style={{ background: 'linear-gradient(180deg, #fcfdff 0%, #f1f5f9 100%)' }}>
        <div className="container py-4">
          <div className="text-center mb-5">
            <span className="badge bg-warning bg-opacity-10 text-dark fw-bold px-3 py-1.5 rounded-pill mb-2 border border-warning border-opacity-25">
              ✨ Curated Cravings
            </span>
            <h2 className="fw-bold text-dark">Popular Food Categories</h2>
            <p className="text-muted">Explore authentic street delicacies curated by top local vendors</p>
          </div>
          <div className="row g-4">
            {categories.map((cat, idx) => (
              <div key={idx} className="col-6 col-md-3">
                <Link to="/explore" className="text-decoration-none">
                  <div className="card h-100 border-0 shadow-sm text-center p-4 hover-lift rounded-4 bg-white position-relative overflow-hidden border-top border-4 border-warning">
                    <div className={`rounded-circle mx-auto d-flex align-items-center justify-content-center mb-3 shadow-sm ${cat.bg}`} style={{ width: '65px', height: '65px' }}>
                      <i className={`bi ${cat.icon} fs-4`}></i>
                    </div>
                    <h6 className="fw-bold card-title text-dark mb-1">{cat.name}</h6>
                    <small className="text-muted fw-semibold">{cat.count}</small>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Gorgeous Dark Slate Contrast Section: Live Real-Time Foodie Reviews */}
      {liveReviews.length > 0 && (
        <section className="py-5 position-relative overflow-hidden text-white" style={{ backgroundColor: '#0f172a', borderTop: '1px solid rgba(255,255,255,0.08)', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          <div className="container py-3 position-relative z-1">
            <div className="d-flex align-items-center justify-content-between mb-4 flex-wrap gap-2">
              <div>
                <span className="badge bg-danger bg-opacity-25 text-danger fw-bold px-3 py-1.5 rounded-pill mb-2 d-inline-flex align-items-center gap-1.5 border border-danger border-opacity-50">
                  <span className="spinner-grow spinner-grow-sm text-danger" role="status" style={{ width: '8px', height: '8px' }}></span>
                  Live Socket Feed
                </span>
                <h3 className="fw-bold text-white m-0">What Foodies Are Saying Right Now</h3>
              </div>
              <span className="text-white-50 small">Instant real-time reviews across Ahmedabad street grid</span>
            </div>

            <div className="row g-4">
              {liveReviews.map((rev, idx) => (
                <div key={rev._id || idx} className="col-md-4">
                  <div className="card h-100 border-0 p-4 rounded-4 shadow-lg text-white position-relative overflow-hidden hover-lift"
                       style={{ 
                         backgroundColor: 'rgba(255, 255, 255, 0.06)', 
                         backdropFilter: 'blur(12px)',
                         border: '1px solid rgba(255, 255, 255, 0.12)' 
                       }}>
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <div className="d-flex align-items-center gap-2">
                        <div className="bg-brand text-white rounded-circle d-flex align-items-center justify-content-center fw-bold shadow-sm" style={{ width: '38px', height: '38px', fontSize: '15px' }}>
                          {rev.user?.name ? rev.user.name.charAt(0).toUpperCase() : 'F'}
                        </div>
                        <div>
                          <h6 className="mb-0 fw-bold text-white small">{rev.user?.name || 'Verified Foodie'}</h6>
                          <small className="text-info" style={{ fontSize: '11px' }}>
                            <i className="bi bi-shop me-1"></i>{rev.vendor?.laariName || 'Street Laari'}
                          </small>
                        </div>
                      </div>
                      <div className="bg-warning bg-opacity-10 px-2.5 py-1 rounded-pill border border-warning border-opacity-25 text-warning small fw-bold d-inline-flex align-items-center gap-1">
                        <i className="bi bi-star-fill text-warning" style={{ fontSize: '11px' }}></i> {rev.rating}.0
                      </div>
                    </div>
                    <p className="text-light opacity-90 small mb-0 fst-italic">
                      "{rev.comment || 'An absolute delight on the street!'}"
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Distinct Visual Section: Vertical Mobile-Style Reel Stories with Clickable Play */}
      <section className="py-5 bg-white">
        <div className="container py-4">
          <div className="d-flex justify-content-between align-items-end mb-4 flex-wrap gap-3">
            <div>
              <span className="badge bg-danger bg-opacity-10 text-danger fw-bold px-3 py-2 rounded-pill mb-2">
                🎥 Street Reels & Stories
              </span>
              <h2 className="fw-bold text-dark m-0">Live Street Highlights (Tap to Play)</h2>
            </div>
            <Link to="/explore" className="btn btn-outline-brand rounded-pill px-4 fw-semibold">
              Explore All Laaris <i className="bi bi-arrow-right ms-1"></i>
            </Link>
          </div>

          <div className="row g-4">
            {reelVideos.map((video) => (
              <div key={video.id} className="col-6 col-sm-4 col-md-3 col-lg-2">
                <div className="d-flex flex-column h-100" style={{ cursor: 'pointer', pointerEvents: 'auto' }} onClick={() => setActiveVideo(video)}>
                  {/* Reel Thumbnail Container */}
                  <div className="card border-0 shadow-sm rounded-4 overflow-hidden hover-lift position-relative mb-2" style={{ aspectRatio: '9/16' }}>
                    <img 
                      src={video.thumb} 
                      alt={video.title} 
                      className="w-100 h-100 object-fit-cover"
                    />
                    {/* True Dead-Center Play Button Overlay */}
                    <div className="position-absolute top-0 start-0 w-100 h-100" style={{ backgroundColor: 'rgba(0, 0, 0, 0.2)' }}>
                      <div 
                        className="rounded-circle text-white d-flex align-items-center justify-content-center shadow-lg position-absolute"
                        style={{ 
                          width: '48px', 
                          height: '48px', 
                          backgroundColor: 'rgba(255, 255, 255, 0.35)', 
                          backdropFilter: 'blur(8px)',
                          border: '1px solid rgba(255, 255, 255, 0.6)',
                          top: '50%',
                          left: '50%',
                          transform: 'translate(-50%, -50%)'
                        }}
                      >
                        <i className="bi bi-play-fill fs-3 text-white ms-1"></i>
                      </div>
                    </div>
                  </div>

                  {/* Details Outside and Below the Reel */}
                  <div>
                    <span className="text-brand small fw-bold d-block text-truncate" style={{ fontSize: '12px' }}>
                      <i className="bi bi-geo-alt-fill me-1"></i>{video.vendor}
                    </span>
                    <h6 className="fw-bold text-dark mb-0 small text-truncate" style={{ lineHeight: '1.3' }}>
                      {video.title}
                    </h6>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Highlights with Soft Tint Background */}
      <section className="py-5" style={{ backgroundColor: '#f8fafc', borderTop: '1px solid #e2e8f0' }}>
        <div className="container py-4">
          <div className="text-center mb-5">
            <span className="badge bg-primary bg-opacity-10 text-primary fw-bold px-3 py-1.5 rounded-pill mb-2">
              🛡️ Why Choose Us
            </span>
            <h2 className="fw-bold text-dark">Built for Foodies & Street Vendors</h2>
          </div>
          <div className="row text-center g-4">
            <div className="col-md-4">
              <div className="p-4 rounded-4 bg-white h-100 hover-lift border shadow-sm">
                <div className="text-brand fs-1 mb-3"><i className="bi bi-radar"></i></div>
                <h5 className="fw-bold text-dark">Live GPS Tracking</h5>
                <p className="text-muted small mb-0">Never miss your favorite food cart when they shift locations on the street.</p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="p-4 rounded-4 bg-white h-100 hover-lift border shadow-sm">
                <div className="text-brand fs-1 mb-3"><i className="bi bi-journal-check"></i></div>
                <h5 className="fw-bold text-dark">Dynamic Stock Menus</h5>
                <p className="text-muted small mb-0">Check real-time item availability, pricing, and daily street specials.</p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="p-4 rounded-4 bg-white h-100 hover-lift border shadow-sm">
                <div className="text-brand fs-1 mb-3"><i className="bi bi-shield-check"></i></div>
                <h5 className="fw-bold text-dark">Verified Street Heroes</h5>
                <p className="text-muted small mb-0">Support authentic local vendors with transparent ratings and reviews.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Playable Video Reel Modal Popup */}
      {activeVideo && (
        <div 
          className="modal fade show d-block" 
          tabIndex="-1" 
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.9)', zIndex: 1080, pointerEvents: 'auto' }}
          onClick={() => setActiveVideo(null)}
        >
          <div 
            className="modal-dialog modal-dialog-centered modal-sm" 
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content bg-dark text-white border-0 rounded-4 overflow-hidden shadow-lg">
              <div className="modal-header border-0 pb-0 justify-content-between align-items-center px-3 pt-3">
                <div>
                  <span className="badge bg-brand text-white small mb-1">{activeVideo.vendor}</span>
                  <h6 className="modal-title fw-bold text-truncate text-white">{activeVideo.title}</h6>
                </div>
                <button 
                  type="button" 
                  className="btn-close btn-close-white shadow-none" 
                  style={{ pointerEvents: 'auto' }}
                  onClick={() => setActiveVideo(null)}
                ></button>
              </div>
              <div className="modal-body p-0 text-center bg-black position-relative mt-2" style={{ aspectRatio: '9/16' }}>
                <video 
                  key={activeVideo.id}
                  className="w-100 h-100 object-fit-cover" 
                  controls 
                  autoPlay 
                  muted
                  playsInline
                  preload="metadata"
                >
                  <source src={activeVideo.videoUrl} type="video/mp4" />
                  Your browser does not support playing this video.
                </video>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Home;