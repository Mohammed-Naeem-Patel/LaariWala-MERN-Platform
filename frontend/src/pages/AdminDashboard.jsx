import React, { useState, useEffect } from 'react';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { socket } from '../services/socket';
import { showToast } from '../utils/alert';

function AdminDashboard() {
  const { user, token } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [vendors, setVendors] = useState([]);
  const [foodies, setFoodies] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/login');
      return;
    }
    fetchAdminData();

    socket.on('vendor_status_updated', ({ vendorId, isOpen }) => {
      setVendors((prev) =>
        prev.map((v) => (v._id === vendorId ? { ...v, isOpen } : v))
      );
      setStats((prev) => {
        if (!prev) return prev;
        const diff = isOpen ? 1 : -1;
        return { ...prev, activeStalls: Math.max(0, prev.activeStalls + diff) };
      });
    });

    socket.on('admin_user_deleted', ({ userId, vendorId }) => {
      setFoodies((prev) => prev.filter((f) => f._id !== userId));
      setVendors((prev) => prev.filter((v) => v._id !== vendorId && v.user?._id !== userId));
      fetchAdminData();
    });

    socket.on('category_updated', () => {
      fetchAdminData();
    });

    return () => {
      socket.off('vendor_status_updated');
      socket.off('admin_user_deleted');
      socket.off('category_updated');
    };
  }, [user]);

  const fetchAdminData = async () => {
    if (!user || user.role !== 'admin') return;
    setRefreshing(true);
    try {
      const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};

      const [statsRes, vendorsRes, foodiesRes, catRes, ordersRes] = await Promise.all([
        API.get('/admin/stats', config),
        API.get('/admin/vendors', config),
        API.get('/admin/foodies', config),
        API.get('/admin/categories', config),
        API.get('/admin/orders', config),
      ]);

      setStats(statsRes.data);
      setVendors(vendorsRes.data);
      setFoodies(foodiesRes.data);
      setCategories(catRes.data);
      setOrders(ordersRes.data);
    } catch (err) {
      console.error('Failed to load admin data:', err);
      if (err.response?.status === 401 || err.response?.status === 403) {
        navigate('/login');
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleToggleVendorStatus = async (vendorId) => {
    try {
      const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
      await API.put(`/admin/vendors/${vendorId}/toggle-status`, {}, config);
      showToast.success('Stall status updated successfully');
    } catch (err) {
      showToast.error('Failed to update stall status');
    }
  };

  // Safely delete either user account or vendor record directly
  const handleDeleteVendorOrUser = async (vendorId, userId) => {
    const isConfirmed = await showToast.confirm(
      'Delete record permanently?', 
      'This action cannot be undone.', 
      'Yes, delete'
    );
    if (!isConfirmed) return;

    try {
      const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
      if (userId) {
        await API.delete(`/admin/users/${userId}`, config);
      } else {
        await API.delete(`/admin/vendors/${vendorId}`, config);
      }
      showToast.success('Deleted successfully');
      fetchAdminData();
    } catch (err) {
      showToast.error('Failed to delete record');
    }
  };

  const handleDeleteFoodie = async (userId) => {
    const isConfirmed = await showToast.confirm(
      'Delete foodie account?', 
      'This action cannot be undone.', 
      'Yes, delete'
    );
    if (!isConfirmed) return;

    try {
      const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
      await API.delete(`/admin/users/${userId}`, config);
      showToast.success('Foodie account deleted');
      fetchAdminData();
    } catch (err) {
      showToast.error('Failed to delete foodie');
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    try {
      const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
      await API.post('/admin/categories', { name: newCatName, description: newCatDesc }, config);
      setNewCatName('');
      setNewCatDesc('');
      showToast.success('Category added successfully!');
      fetchAdminData();
    } catch (err) {
      showToast.error(err.response?.data?.message || 'Failed to add category');
    }
  };

  const handleDeleteCategory = async (catId) => {
    const isConfirmed = await showToast.confirm(
      'Delete category?', 
      'This will remove it from the platform.', 
      'Yes, delete'
    );
    if (!isConfirmed) return;

    try {
      const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
      await API.delete(`/admin/categories/${catId}`, config);
      showToast.success('Category deleted successfully');
      fetchAdminData();
    } catch (err) {
      showToast.error('Failed to delete category');
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-brand" role="status"></div>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold m-0 text-dark">Super-Admin Dashboard</h2>
          <p className="text-muted mb-0">LaariWala Platform Controls & Analytics</p>
        </div>
        <button 
          className="btn btn-outline-secondary btn-sm fw-bold rounded-pill px-3 shadow-sm" 
          onClick={fetchAdminData}
          disabled={refreshing}
        >
          <i className={`bi bi-arrow-clockwise me-1 ${refreshing ? 'spinner-border spinner-border-sm' : ''}`}></i>
          {refreshing ? 'Reloading...' : 'Refresh Analytics'}
        </button>
      </div>

      {/* 4 Stat Cards with Bootstrap Icons */}
      <div className="row g-3 mb-4">
        <div className="col-md-3">
          <div className="card border-0 shadow-sm p-3 bg-primary text-white rounded-4 hover-lift d-flex flex-row align-items-center justify-content-between">
            <div>
              <span className="small text-white-50">Gross Platform Volume</span>
              <h3 className="fw-bold m-0 mt-1">₹{stats?.totalRevenue || 0}</h3>
            </div>
            <div className="fs-1 text-white-50 opacity-50"><i className="bi bi-currency-rupee"></i></div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card border-0 shadow-sm p-3 bg-success text-white rounded-4 hover-lift d-flex flex-row align-items-center justify-content-between">
            <div>
              <span className="small text-white-50">Active Stalls</span>
              <h3 className="fw-bold m-0 mt-1">{stats?.activeStalls || 0} / {stats?.totalVendors || 0}</h3>
            </div>
            <div className="fs-1 text-white-50 opacity-50"><i className="bi bi-shop"></i></div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card border-0 shadow-sm p-3 bg-dark text-white rounded-4 hover-lift d-flex flex-row align-items-center justify-content-between">
            <div>
              <span className="small text-white-50">Total Orders</span>
              <h3 className="fw-bold m-0 mt-1">{stats?.totalOrders || 0}</h3>
            </div>
            <div className="fs-1 text-white-50 opacity-50"><i className="bi bi-bag-check-fill"></i></div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card border-0 shadow-sm p-3 bg-warning text-dark rounded-4 hover-lift d-flex flex-row align-items-center justify-content-between">
            <div>
              <span className="small text-dark-50">Registered Foodies</span>
              <h3 className="fw-bold m-0 mt-1">{stats?.totalFoodies || 0}</h3>
            </div>
            <div className="fs-1 text-dark opacity-50"><i className="bi bi-people-fill"></i></div>
          </div>
        </div>
      </div>

      <ul className="nav nav-pills mb-4 gap-2">
        {['overview', 'vendors', 'foodies', 'categories', 'orders'].map((tab) => (
          <li key={tab} className="nav-item">
            <button
              className={`nav-link fw-bold text-capitalize rounded-pill px-4 ${activeTab === tab ? 'active btn-brand shadow-sm' : 'bg-light text-dark'}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          </li>
        ))}
      </ul>

      {activeTab === 'overview' && (
        <div className="row g-4">
          <div className="col-md-6">
            <div className="card border-0 shadow-sm p-4 h-100 rounded-4 hover-lift">
              <h5 className="fw-bold mb-3">System Health Overview</h5>
              <ul className="list-group list-group-flush">
                <li className="list-group-item d-flex justify-content-between align-items-center py-3">
                  <span>Gross Platform Volume (Completed Sales)</span>
                  <span className="fw-bold text-success fs-5">₹{stats?.totalRevenue || 0}</span>
                </li>
                <li className="list-group-item d-flex justify-content-between align-items-center py-3">
                  <span>Registered Vendors</span>
                  <span className="fw-bold">{stats?.totalVendors || 0}</span>
                </li>
                <li className="list-group-item d-flex justify-content-between align-items-center py-3">
                  <span>Registered Foodies</span>
                  <span className="fw-bold">{stats?.totalFoodies || 0}</span>
                </li>
              </ul>
            </div>
          </div>
          <div className="col-md-6">
            <div className="card border-0 shadow-sm p-4 h-100 rounded-4 hover-lift">
              <h5 className="fw-bold mb-3">Recent Platform Orders</h5>
              {orders.length === 0 ? (
                <p className="text-muted">No orders placed on platform yet.</p>
              ) : (
                <ul className="list-group list-group-flush">
                  {orders.slice(0, 5).map((o) => (
                    <li key={o._id} className="list-group-item d-flex justify-content-between align-items-center py-2">
                      <div>
                        <strong>Order #{o._id.slice(-6)}</strong>
                        <div className="small text-muted">{o.vendor?.laariName || 'Stall'}</div>
                      </div>
                      <div className="text-end">
                        <span className="fw-bold text-brand">₹{o.totalAmount}</span>
                        <div><span className="badge bg-secondary style-tiny">{o.status}</span></div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'vendors' && (
        <div className="card border-0 shadow-sm p-4 rounded-4">
          <h5 className="fw-bold mb-3">Manage Vendors ({vendors.length})</h5>
          <div className="table-responsive">
            <table className="table align-middle">
              <thead className="table-light">
                <tr>
                  <th>Stall Name</th>
                  <th>Category</th>
                  <th>Owner</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {vendors.map((v) => {
                  const userId = v.user?._id || v.user;
                  return (
                    <tr key={v._id}>
                      <td>
                        <strong>{v.laariName}</strong>
                        <div className="small text-muted">{v.address}</div>
                      </td>
                      <td><span className="badge bg-light text-dark border">{v.category}</span></td>
                      <td>{v.user?.name || 'N/A'}<div className="small text-muted">{v.user?.phone}</div></td>
                      <td>
                        <span className={`badge ${v.isOpen ? 'bg-success' : 'bg-secondary'} px-2 py-1`}>
                          {v.isOpen ? 'LIVE' : 'CLOSED'}
                        </span>
                      </td>
                      <td>
                        <button
                          className={`btn btn-sm ${v.isOpen ? 'btn-outline-danger' : 'btn-outline-success'} me-2 rounded-pill px-3`}
                          onClick={() => handleToggleVendorStatus(v._id)}
                        >
                          {v.isOpen ? 'Force Close' : 'Open Stall'}
                        </button>
                        <button 
                          className="btn btn-sm btn-outline-danger rounded-pill px-3" 
                          onClick={() => handleDeleteVendorOrUser(v._id, userId)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'foodies' && (
        <div className="card border-0 shadow-sm p-4 rounded-4">
          <h5 className="fw-bold mb-3">Manage Registered Foodies ({foodies.length})</h5>
          <div className="table-responsive">
            <table className="table align-middle">
              <thead className="table-light">
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {foodies.map((f) => (
                  <tr key={f._id}>
                    <td className="fw-bold">{f.name}</td>
                    <td>{f.email}</td>
                    <td>{f.phone || 'N/A'}</td>
                    <td>
                      <button className="btn btn-sm btn-outline-danger rounded-pill px-3" onClick={() => handleDeleteFoodie(f._id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'categories' && (
        <div className="row g-4">
          <div className="col-md-4">
            <div className="card border-0 shadow-sm p-4 rounded-4">
              <h5 className="fw-bold mb-3">Add Food Category</h5>
              <form onSubmit={handleAddCategory}>
                <div className="mb-3">
                  <label className="form-label fw-bold">Category Name</label>
                  <input
                    type="text"
                    className="form-control py-2 rounded-3"
                    placeholder="e.g. Desserts"
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="btn btn-brand w-100 rounded-pill fw-bold py-2 shadow-sm">+ Add Category</button>
              </form>
            </div>
          </div>
          <div className="col-md-8">
            <div className="card border-0 shadow-sm p-4 rounded-4">
              <h5 className="fw-bold mb-3">Platform Categories</h5>
              <ul className="list-group list-group-flush">
                {categories.map((cat) => (
                  <li key={cat._id} className="list-group-item d-flex justify-content-between align-items-center py-3 px-0 border-bottom">
                    <span className="fw-bold">{cat.name}</span>
                    <button className="btn btn-sm btn-outline-danger rounded-pill px-3" onClick={() => handleDeleteCategory(cat._id)}>
                      Delete
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="card border-0 shadow-sm p-4 rounded-4">
          <h5 className="fw-bold mb-3">All Platform Orders ({orders.length})</h5>
          <div className="table-responsive">
            <table className="table align-middle">
              <thead className="table-light">
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Vendor Stall</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o._id}>
                    <td>#{o._id.slice(-6)}</td>
                    <td>{o.user?.name || 'Customer'}</td>
                    <td>{o.vendor?.laariName || 'Stall'}</td>
                    <td className="fw-bold text-brand">₹{o.totalAmount}</td>
                    <td><span className="badge bg-secondary px-2 py-1">{o.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;