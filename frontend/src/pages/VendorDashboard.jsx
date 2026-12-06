import React, { useState, useEffect } from 'react';
import API from '../services/api';
import { socket } from '../services/socket';
import { uploadImageToCloudinary } from '../utils/cloudinary';
import { useLanguage } from '../context/LanguageContext';
import { showToast } from '../utils/alert';

function VendorDashboard() {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState('orders');
  const [vendor, setVendor] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [newItem, setNewItem] = useState({ name: '', price: '', description: '', isVeg: true, image: '' });
  const [uploading, setUploading] = useState(false);
  const [locating, setLocating] = useState(false);

  const fetchVendorProfile = async () => {
    try {
      const { data } = await API.get('/vendors/profile/me');
      setVendor(data);
    } catch (err) {
      console.error('Error fetching vendor profile:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchOrders = async () => {
    setOrdersLoading(true);
    try {
      const { data } = await API.get('/orders/vendor');
      setOrders(data);
    } catch (err) {
      console.error('Error fetching vendor orders:', err);
    } finally {
      setOrdersLoading(false);
    }
  };

  useEffect(() => {
    fetchVendorProfile();
    fetchOrders();
  }, []);

  useEffect(() => {
    if (vendor?._id) {
      socket.emit('join_vendor_room', vendor._id);
      const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');

      const handleNewOrder = (newOrder) => {
        setOrders((prev) => [newOrder, ...prev]);
        audio.play().catch((err) => console.warn('Audio auto-play restricted:', err));
      };

      const handleStatusUpdate = ({ vendorId, isOpen }) => {
        if (vendorId === vendor._id.toString()) {
          setVendor((prev) => (prev ? { ...prev, isOpen } : prev));
        }
      };

      socket.on('new_order_received', handleNewOrder);
      socket.on('vendor_status_updated', handleStatusUpdate);

      return () => {
        socket.off('new_order_received', handleNewOrder);
        socket.off('vendor_status_updated', handleStatusUpdate);
      };
    }
  }, [vendor]);

  const handleUpdateLocation = async () => {
    if (!navigator.geolocation) {
      showToast.error('Geolocation is not supported by your browser');
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const { data } = await API.put('/vendors/profile/location', { lat: latitude, lng: longitude });
          setVendor(data);
          showToast.success('📍 Live GPS location updated successfully!');
        } catch (err) {
          showToast.error('Failed to update GPS location on server.');
        } finally {
          setLocating(false);
        }
      },
      (error) => {
        setLocating(false);
        showToast.error('Unable to retrieve your location. Please check GPS permissions.');
      },
      { enableHighAccuracy: true }
    );
  };

  const handleGenerateAIDescription = () => {
    if (!newItem.name) {
      showToast.error('Please enter dish name first!');
      return;
    }
    const name = newItem.name.toLowerCase();
    let desc = `Fresh and delicious ${newItem.name} prepared hot with authentic Indian street spices.`;
    if (name.includes('vadapav') || name.includes('vada')) {
      desc = 'Crispy golden potato vada tucked inside soft toasted bun with spicy garlic chutney & butter.';
    } else if (name.includes('bhaji') || name.includes('pav')) {
      desc = 'Rich spicy mashed vegetable curry topped with fresh butter, cilantro, and toasted pav.';
    } else if (name.includes('dosa')) {
      desc = 'Crispy golden crepe served hot with aromatic coconut chutney and fresh sambar.';
    }
    setNewItem((prev) => ({ ...prev, description: desc }));
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      await API.put(`/orders/${orderId}/status`, { status: newStatus });
      fetchOrders();
      fetchVendorProfile(); 
      showToast.success('Order status updated');
    } catch (err) {
      showToast.error(err.response?.data?.message || 'Failed to update order status');
    }
  };

  const handleToggleStatus = async () => {
    try {
      const { data } = await API.put('/vendors/profile/me', { isOpen: !vendor.isOpen });
      setVendor(data);
      showToast.success(`Stall is now ${data.isOpen ? 'LIVE' : 'CLOSED'}`);
    } catch (err) {
      showToast.error('Failed to update stall status');
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
      const imageUrl = await uploadImageToCloudinary(file);
      setNewItem((prev) => ({ ...prev, image: imageUrl }));
      showToast.success('Dish photo uploaded successfully!');
    } catch (err) {
      showToast.error('Failed to upload image. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleAddItem = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...newItem, price: Number(newItem.price) };
      const { data } = await API.post('/vendors/menu', payload);
      setVendor({ ...vendor, menu: data });
      setNewItem({ name: '', price: '', description: '', isVeg: true, image: '' });
      showToast.success('New dish added to menu!');
    } catch (err) {
      showToast.error('Failed to add menu item');
    }
  };

  const handleToggleItem = async (itemId) => {
    try {
      const { data } = await API.put(`/vendors/menu/${itemId}/toggle`);
      setVendor({ ...vendor, menu: data });
      showToast.success('Item availability updated');
    } catch (err) {
      showToast.error('Failed to toggle item availability');
    }
  };

  const handleDeleteItem = async (itemId) => {
    const isConfirmed = await showToast.confirm(
      'Delete dish?', 
      'This will remove the item from your menu.', 
      'Yes, delete'
    );
    if (!isConfirmed) return;

    try {
      const { data } = await API.delete(`/vendors/menu/${itemId}`);
      setVendor({ ...vendor, menu: data });
      showToast.success('Dish removed from menu');
    } catch (err) {
      showToast.error('Failed to delete item');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Pending': return 'bg-warning text-dark';
      case 'Accepted': return 'bg-info text-dark';
      case 'Preparing': return 'bg-primary';
      case 'Ready': return 'bg-success';
      case 'Completed': return 'bg-secondary';
      case 'Cancelled': return 'bg-danger';
      default: return 'bg-dark';
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-brand" role="status"></div>
      </div>
    );
  }

  if (!vendor) {
    return (
      <div className="container py-5 text-center">
        <h4>No Vendor Profile Found</h4>
        <p className="text-muted">Please make sure you are logged in with a vendor account.</p>
      </div>
    );
  }

  return (
    <div className="container py-4">
      {/* Vendor Profile Header Card */}
      <div className="card border-0 shadow-sm p-4 mb-4 bg-white rounded-4 hover-lift">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
          <div>
            <h2 className="fw-bold m-0 d-inline-flex align-items-center gap-2">
              <i className="bi bi-shop text-brand"></i> {vendor.laariName}
            </h2>
            
            <div className="d-flex align-items-center gap-2 mt-1 mb-1">
              <span className="text-muted small">Category:</span>
              <span className="badge bg-light text-dark border fw-bold px-2 py-1 d-inline-flex align-items-center gap-1">
                <i className="bi bi-tag-fill text-warning"></i> {vendor.category || 'Street Food'}
              </span>
            </div>

            <p className="text-muted mb-1 small d-inline-flex align-items-center gap-1">
              <i className="bi bi-geo-alt-fill text-danger"></i> {vendor.address}
            </p>
            
            {/* Separate Cash vs Online Earnings Breakdown */}
            <div className="d-flex align-items-center gap-2 mt-3 flex-wrap">
              <div className="badge bg-success fs-6 px-3 py-2 shadow-sm d-inline-flex align-items-center gap-1">
                <i className="bi bi-wallet2"></i> Total: ₹{vendor.walletBalance || 0}
              </div>
              <div className="badge bg-primary fs-6 px-3 py-2 shadow-sm d-inline-flex align-items-center gap-1">
                <i className="bi bi-cash-stack"></i> Cash: ₹{vendor.cashEarnings || 0}
              </div>
              <div className="badge bg-info text-dark fs-6 px-3 py-2 shadow-sm d-inline-flex align-items-center gap-1">
                <i className="bi bi-credit-card"></i> Online/UPI: ₹{vendor.onlineEarnings || 0}
              </div>
              <button
                className="btn btn-outline-primary btn-sm fw-bold rounded-pill px-3 d-inline-flex align-items-center gap-1 ms-auto"
                onClick={handleUpdateLocation}
                disabled={locating}
              >
                <i className="bi bi-radar"></i>
                {locating ? 'Updating GPS...' : 'Update Live Location'}
              </button>
            </div>
          </div>

          <div className="d-flex align-items-center gap-2 flex-wrap">
            <button
              className={`btn ${vendor.isOpen ? 'btn-success' : 'btn-danger'} px-4 py-2 fw-bold rounded-pill shadow-sm d-inline-flex align-items-center gap-2`}
              onClick={handleToggleStatus}
            >
              <i className="bi bi-power"></i>
              {vendor.isOpen ? t('stallOpen') : t('stallClosed')}
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <ul className="nav nav-pills mb-4 gap-2">
        <li className="nav-item">
          <button
            className={`nav-link fw-bold rounded-pill px-4 d-inline-flex align-items-center gap-2 ${activeTab === 'orders' ? 'active btn-brand shadow-sm' : 'bg-light text-dark'}`}
            onClick={() => setActiveTab('orders')}
          >
            <i className="bi bi-basket3-fill"></i> {t('incomingOrders')} ({orders.length})
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link fw-bold rounded-pill px-4 d-inline-flex align-items-center gap-2 ${activeTab === 'menu' ? 'active btn-brand shadow-sm' : 'bg-light text-dark'}`}
            onClick={() => setActiveTab('menu')}
          >
            <i className="bi bi-journal-richtext"></i> {t('menuManagement')} ({vendor.menu?.length || 0})
          </button>
        </li>
      </ul>

      {/* Orders Tab Content */}
      {activeTab === 'orders' && (
        <div className="card border-0 shadow-sm p-4 rounded-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="fw-bold m-0 d-inline-flex align-items-center gap-2">
              <i className="bi bi-bell-fill text-warning"></i> {t('incomingOrders')}
            </h5>
            <button className="btn btn-sm btn-outline-secondary rounded-pill px-3 d-inline-flex align-items-center gap-1" onClick={fetchOrders}>
              <i className="bi bi-arrow-clockwise"></i> Refresh Orders
            </button>
          </div>

          {ordersLoading ? (
            <div className="text-center py-4">
              <div className="spinner-border spinner-border-sm text-brand" role="status"></div>
            </div>
          ) : orders.length === 0 ? (
            <p className="text-muted py-3">No orders received yet.</p>
          ) : (
            <div className="row g-4">
              {orders.map((order) => {
                const isLocked = order.status === 'Completed' || order.status === 'Cancelled';
                return (
                  <div key={order._id} className="col-md-6 col-lg-4">
                    <div className="card border-0 shadow-sm p-4 h-100 d-flex flex-column rounded-4 hover-lift bg-light">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <span className="fw-bold d-inline-flex align-items-center gap-1">
                          <i className="bi bi-receipt"></i> Order #{order._id.slice(-6)}
                        </span>
                        <span className={`badge ${getStatusBadge(order.status)} px-2 py-1`}>{order.status}</span>
                      </div>

                      {/* Eat Now vs Parcel & Payment Mode Badges */}
                      <div className="d-flex gap-2 mb-2 flex-wrap">
                        <span className={`badge ${order.orderType === 'Parcel' ? 'bg-danger' : 'bg-success'} small`}>
                          <i className={`bi ${order.orderType === 'Parcel' ? 'bi-box-seam' : 'bi-shop'} me-1`}></i>
                          {order.orderType || 'Eat Now'}
                        </span>
                        <span className="badge bg-secondary small">
                          <i className="bi bi-credit-card me-1"></i> {order.paymentMethod}
                        </span>
                      </div>

                      <p className="mb-1 text-muted small d-inline-flex align-items-center gap-1">
                        <i className="bi bi-person-fill"></i> <strong>Customer:</strong> {order.user?.name || 'Customer'}
                      </p>
                      <p className="mb-2 text-muted small d-inline-flex align-items-center gap-1">
                        <i className="bi bi-telephone-fill"></i> <strong>Phone:</strong> {order.user?.phone || 'N/A'}
                      </p>

                      <hr className="my-2" />

                      <div className="flex-grow-1">
                        <h6 className="small fw-bold text-uppercase text-secondary mb-2">Items Ordered:</h6>
                        <ul className="list-unstyled mb-2">
                          {order.items.map((item, idx) => (
                            <li key={idx} className="d-flex justify-content-between small py-1">
                              <span>{item.qty}x {item.name}</span>
                              <span className="fw-bold">₹{item.price * item.qty}</span>
                            </li>
                          ))}
                        </ul>

                        {/* Cooking Add-ons (Oil/Butter/Cheese) */}
                        {order.addOns && order.addOns.length > 0 && (
                          <div className="mb-2">
                            <small className="fw-bold text-dark d-block">Preferences:</small>
                            <div className="d-flex gap-1 flex-wrap mt-1">
                              {order.addOns.map((addon, i) => (
                                <span key={i} className="badge bg-warning text-dark style-tiny px-2 py-1">
                                  <i className="bi bi-check2 me-1"></i>{addon}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Special Cooking Instructions Box */}
                        {order.specialInstructions && (
                          <div className="p-2 mb-2 bg-white rounded-3 border border-warning style-tiny">
                            <strong className="text-danger d-block mb-0">
                              <i className="bi bi-exclamation-circle me-1"></i> Instructions:
                            </strong>
                            <span className="text-dark fst-italic">"{order.specialInstructions}"</span>
                          </div>
                        )}
                      </div>

                      <div className="d-flex justify-content-between align-items-center fw-bold fs-6 mb-3 border-top pt-2">
                        <span>Total Amount:</span>
                        <span className="text-brand">₹{order.totalAmount}</span>
                      </div>

                      <div className="mt-auto">
                        <label className="form-label small fw-bold d-inline-flex align-items-center gap-1">
                          <i className="bi bi-pencil-square"></i> Update Status:
                        </label>
                        <select
                          className="form-select form-select-sm rounded-3 py-2"
                          value={order.status}
                          disabled={isLocked}
                          onChange={(e) => handleUpdateOrderStatus(order._id, e.target.value)}
                        >
                          <option value="Pending">Pending</option>
                          <option value="Accepted">Accepted</option>
                          <option value="Preparing">Preparing</option>
                          <option value="Ready">Ready for Pickup</option>
                          <option value="Completed">Completed</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                        {isLocked && (
                          <span className="small text-muted style-tiny d-block mt-1">
                            🔒 Status locked ({order.status})
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Menu Management Tab Content */}
      {activeTab === 'menu' && (
        <div className="row g-4">
          <div className="col-lg-4">
            <div className="card border-0 shadow-sm p-4 rounded-4">
              <h5 className="fw-bold mb-3 d-inline-flex align-items-center gap-2">
                <i className="bi bi-plus-circle-fill text-brand"></i> {t('addDish')}
              </h5>
              <form onSubmit={handleAddItem}>
                <div className="mb-3">
                  <label className="form-label fw-bold">{t('dishName')}</label>
                  <input
                    type="text"
                    className="form-control rounded-3 py-2"
                    placeholder="e.g. Butter Cheese Vadapav"
                    value={newItem.name}
                    onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-bold">{t('price')}</label>
                  <input
                    type="number"
                    className="form-control rounded-3 py-2"
                    placeholder="40"
                    value={newItem.price}
                    onChange={(e) => setNewItem({ ...newItem, price: e.target.value })}
                    required
                  />
                </div>

                <div className="mb-3">
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <label className="form-label fw-bold m-0">{t('description')}</label>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary py-1 px-2 rounded-pill style-tiny d-inline-flex align-items-center gap-1"
                      onClick={handleGenerateAIDescription}
                    >
                      <i className="bi bi-magic"></i> {t('generateAI')}
                    </button>
                  </div>
                  <textarea
                    className="form-control rounded-3"
                    rows="2"
                    placeholder="Spicy potato patty with butter toasted bun..."
                    value={newItem.description}
                    onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                  ></textarea>
                </div>

                <div className="mb-3">
                  <label className="form-label fw-bold d-inline-flex align-items-center gap-1">
                    <i className="bi bi-image"></i> Dish Photo
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    className="form-control rounded-3 py-2"
                    onChange={handleFileChange}
                    disabled={uploading}
                  />
                  {uploading && <span className="small text-muted d-block mt-1">Uploading to Cloudinary...</span>}
                  {newItem.image && <span className="small text-success d-block mt-1"><i className="bi bi-check-circle"></i> Image uploaded!</span>}
                </div>

                <button type="submit" className="btn btn-brand w-100 rounded-pill fw-bold py-2 shadow-sm d-inline-flex align-items-center justify-content-center gap-1 text-white" disabled={uploading}>
                  <i className="bi bi-plus-lg"></i> Add Dish
                </button>
              </form>
            </div>
          </div>

          <div className="col-lg-8">
            <div className="card border-0 shadow-sm p-4 rounded-4">
              <h5 className="fw-bold mb-3 d-inline-flex align-items-center gap-2">
                <i className="bi bi-menu-app-fill text-success"></i> Current Live Menu ({vendor.menu?.length || 0})
              </h5>
              {!vendor.menu || vendor.menu.length === 0 ? (
                <p className="text-muted">No items in menu yet. Add your first dish using the form!</p>
              ) : (
                <div className="list-group list-group-flush">
                  {vendor.menu.map((item) => (
                    <div
                      key={item._id}
                      className="list-group-item d-flex justify-content-between align-items-center py-3 px-0 border-bottom"
                    >
                      <div className="d-flex align-items-center gap-3">
                        {item.image && (
                          <img
                            src={item.image}
                            alt={item.name}
                            style={{ width: '55px', height: '55px', objectFit: 'cover', borderRadius: '12px' }}
                          />
                        )}
                        <div>
                          <h6 className="fw-bold mb-1 d-inline-flex align-items-center gap-2">
                            {item.name} <span className="text-brand">₹{item.price}</span>
                          </h6>
                          <p className="text-muted small mb-0">{item.description}</p>
                        </div>
                      </div>

                      <div className="d-flex align-items-center gap-2">
                        <button
                          className={`btn btn-sm rounded-pill px-3 d-inline-flex align-items-center gap-1 ${
                            item.isAvailable ? 'btn-outline-success' : 'btn-outline-secondary'
                          }`}
                          onClick={() => handleToggleItem(item._id)}
                        >
                          <i className={`bi ${item.isAvailable ? 'bi-check-circle-fill' : 'bi-x-circle-fill'}`}></i>
                          {item.isAvailable ? 'In Stock' : 'Sold Out'}
                        </button>
                        <button
                          className="btn btn-sm btn-outline-danger rounded-pill px-3 d-inline-flex align-items-center gap-1"
                          onClick={() => handleDeleteItem(item._id)}
                        >
                          <i className="bi bi-trash3-fill"></i> Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default VendorDashboard;