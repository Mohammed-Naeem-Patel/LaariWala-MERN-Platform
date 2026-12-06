import React, { useState, useEffect } from 'react';
import API from '../services/api';
import { socket } from '../services/socket';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { showToast } from '../utils/alert';

function Orders() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const fetchOrders = async () => {
    try {
      const { data } = await API.get('/orders/me');
      setOrders(data);
    } catch (err) {
      console.error('Failed to load orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();

    if (user?._id) {
      socket.emit('join_user_room', user._id);
      const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');

      const handleStatusUpdate = (updatedOrder) => {
        setOrders((prevOrders) =>
          prevOrders.map((order) =>
            order._id === updatedOrder._id ? { ...order, status: updatedOrder.status } : order
          )
        );
        audio.play().catch((err) => console.warn('Audio play restricted:', err));
      };

      socket.on('order_status_updated', handleStatusUpdate);

      return () => {
        socket.off('order_status_updated', handleStatusUpdate);
      };
    }
  }, [user]);

  const handleDownloadReceipt = (order) => {
    const receiptWin = window.open('', '_blank');
    const itemsTableRows = order.items
      .map(
        (item) => `
        <tr>
          <td style="padding: 8px; border-bottom: 1px solid #eee;">${item.name}</td>
          <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: center;">${item.qty}</td>
          <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: right;">₹${item.price * item.qty}</td>
        </tr>`
      )
      .join('');

    receiptWin.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>LaariWala Receipt - Order #${order._id.slice(-6)}</title>
          <style>
            body { font-family: 'Helvetica Neue', Arial, sans-serif; padding: 25px; color: #333; max-width: 450px; margin: auto; }
            .header { text-align: center; border-bottom: 2px dashed #ff4757; padding-bottom: 15px; margin-bottom: 15px; }
            .brand { color: #ff4757; font-size: 24px; font-weight: bold; margin: 0; }
            .stall-name { font-size: 18px; font-weight: bold; margin: 5px 0; color: #2f3542; }
            .meta { font-size: 12px; color: #747d8c; margin-bottom: 15px; }
            .table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 14px; }
            .table th { background: #f1f2f6; padding: 8px; text-align: left; }
            .total { font-weight: bold; font-size: 18px; text-align: right; margin-top: 20px; border-top: 2px solid #2f3542; padding-top: 10px; }
            .footer { text-align: center; font-size: 11px; color: #a4b0be; margin-top: 30px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1 class="brand">LaariWala</h1>
            <div class="stall-name">${order.vendor?.laariName || 'Street Vendor Stall'}</div>
            <div class="meta">
              <div><strong>Order ID:</strong> #${order._id}</div>
              <div><strong>Date:</strong> ${new Date(order.createdAt).toLocaleString()}</div>
            </div>
          </div>

          <table class="table">
            <thead>
              <tr>
                <th>Item</th>
                <th style="text-align: center;">Qty</th>
                <th style="text-align: right;">Amount</th>
              </tr>
            </thead>
            <tbody>
              ${itemsTableRows}
            </tbody>
          </table>

          <div class="total">Total Paid: ₹${order.totalAmount}</div>
          <div class="footer">Thank you for supporting local street food vendors! ❤️</div>

          <script>
            window.onload = function() { window.print(); }
          </script>
        </body>
      </html>
    `);
    receiptWin.document.close();
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!selectedOrder) return;

    setSubmittingReview(true);
    try {
      await API.post('/reviews', {
        orderId: selectedOrder._id,
        rating,
        comment,
      });

      showToast.success('Thank you! Your review has been submitted.');
      setOrders((prev) =>
        prev.map((o) => (o._id === selectedOrder._id ? { ...o, isReviewed: true } : o))
      );
      setSelectedOrder(null);
    } catch (err) {
      showToast.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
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

  return (
    <div className="container py-4">
      <h3 className="fw-bold mb-4 d-inline-flex align-items-center gap-2">
        <i className="bi bi-bag-check-fill text-brand"></i> {t('myOrders')}
      </h3>

      {orders.length === 0 ? (
        <div className="card border-0 shadow-sm p-5 text-center rounded-4">
          <i className="bi bi-bag-x display-4 text-muted mb-3"></i>
          <h5>No orders placed yet</h5>
          <p className="text-muted">Explore nearby laaris and place your first order!</p>
        </div>
      ) : (
        <div className="row g-4">
          {orders.map((order) => (
            <div key={order._id} className="col-md-6 col-lg-4">
              <div className="card border-0 shadow-sm p-4 h-100 d-flex flex-column rounded-4 hover-lift">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <h6 className="fw-bold m-0 d-inline-flex align-items-center gap-1">
                    <i className="bi bi-shop text-brand"></i> {order.vendor?.laariName || 'Laari Stall'}
                  </h6>
                  <span className={`badge ${getStatusBadge(order.status)} px-2 py-1`}>{order.status}</span>
                </div>
                <p className="small text-muted mb-2 d-inline-flex align-items-center gap-1">
                  <i className="bi bi-calendar-event text-secondary"></i>
                  {new Date(order.createdAt).toLocaleDateString()} at {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
                <hr className="my-2" />
                <div className="flex-grow-1">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="d-flex justify-content-between small text-secondary py-1">
                      <span className="d-inline-flex align-items-center gap-1">
                        <i className="bi bi-dot text-brand fs-5"></i> {item.qty} x {item.name}
                      </span>
                      <span className="fw-semibold">₹{item.price * item.qty}</span>
                    </div>
                  ))}
                </div>
                <hr className="my-2" />
                <div className="d-flex justify-content-between align-items-center fw-bold mb-3">
                  <span className="d-inline-flex align-items-center gap-1">
                    <i className="bi bi-cash-stack text-success"></i> Total
                  </span>
                  <span className="text-brand fs-5">₹{order.totalAmount}</span>
                </div>

                <button
                  className="btn btn-sm btn-outline-primary w-100 mb-2 fw-bold rounded-pill py-2 d-inline-flex align-items-center justify-content-center gap-1"
                  onClick={() => handleDownloadReceipt(order)}
                >
                  <i className="bi bi-receipt"></i> {t('downloadReceipt')}
                </button>

                {order.status === 'Completed' && (
                  <div className="mt-auto">
                    {order.isReviewed ? (
                      <button className="btn btn-sm btn-outline-secondary w-100 disabled rounded-pill py-2 d-inline-flex align-items-center justify-content-center gap-1" disabled>
                        <i className="bi bi-check-circle-fill text-success"></i> Reviewed
                      </button>
                    ) : (
                      <button
                        className="btn btn-sm btn-brand w-100 fw-bold rounded-pill py-2 shadow-sm d-inline-flex align-items-center justify-content-center gap-1"
                        onClick={() => setSelectedOrder(order)}
                      >
                        <i className="bi bi-star-fill"></i> {t('writeReview')}
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedOrder && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow rounded-4 p-3">
              <div className="modal-header border-0 pb-0">
                <h5 className="fw-bold m-0 d-inline-flex align-items-center gap-2">
                  <i className="bi bi-star-fill text-warning"></i> Rate & Review Vendor
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setSelectedOrder(null)}
                ></button>
              </div>
              <form onSubmit={handleSubmitReview}>
                <div className="modal-body py-3">
                  <p className="text-muted small mb-3">
                    Feedback for <strong className="text-dark">{selectedOrder.vendor?.laariName}</strong>
                  </p>

                  <div className="mb-3 text-center">
                    <label className="form-label d-block fw-bold small text-muted">Tap to Rate</label>
                    <div className="d-flex justify-content-center gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <i
                          key={star}
                          className={`bi ${star <= rating ? 'bi-star-fill text-warning' : 'bi-star text-muted'} display-6`}
                          style={{ cursor: 'pointer' }}
                          onClick={() => setRating(star)}
                        ></i>
                      ))}
                    </div>
                  </div>

                  <div className="mb-2">
                    <label className="form-label fw-bold small d-inline-flex align-items-center gap-1">
                      <i className="bi bi-chat-left-text-fill text-primary"></i> Your Review (Optional)
                    </label>
                    <textarea
                      className="form-control rounded-3"
                      rows="3"
                      placeholder="How was the food quality, speed, and taste?"
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                    ></textarea>
                  </div>
                </div>

                <div className="modal-footer border-0 pt-0">
                  <button
                    type="button"
                    className="btn btn-light rounded-pill px-4 fw-semibold"
                    onClick={() => setSelectedOrder(null)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-brand px-4 fw-bold rounded-pill shadow-sm d-inline-flex align-items-center gap-1"
                    disabled={submittingReview}
                  >
                    {submittingReview ? (
                      <>
                        <span className="spinner-border spinner-border-sm" role="status"></span> Submitting...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-send-fill"></i> Submit Review
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Orders;