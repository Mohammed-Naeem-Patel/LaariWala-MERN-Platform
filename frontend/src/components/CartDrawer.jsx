import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';

function CartDrawer() {
  const { cartItems, vendorInfo, addToCart, removeFromCart, clearCart, totalAmount } = useCart();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [orderType, setOrderType] = useState('Eat Now');
  const [selectedAddOns, setSelectedAddOns] = useState([]);
  const [specialInstructions, setSpecialInstructions] = useState('');
  const navigate = useNavigate();

  if (!cartItems || cartItems.length === 0) return null;

  const cookingPreferences = ['Oil', 'Butter', 'Cheese'];

  const toggleAddOn = (pref) => {
    setSelectedAddOns((prev) =>
      prev.includes(pref) ? prev.filter((item) => item !== pref) : [...prev, pref]
    );
  };

  const handleCheckout = async () => {
    if (!user) {
      Swal.fire({
        icon: 'warning',
        title: 'Authentication Required',
        text: 'Please login to place an order.',
        confirmButtonColor: '#ff4757',
      });
      navigate('/login');
      return;
    }

    try {
      setLoading(true);
      const orderData = {
        vendorId: vendorInfo._id,
        items: cartItems.map((item) => ({
          name: item.name,
          price: item.price,
          qty: item.qty,
        })),
        totalAmount,
        paymentMethod,
        orderType,
        addOns: selectedAddOns,
        specialInstructions,
      };

      await API.post('/orders', orderData);

      Swal.fire({
        icon: 'success',
        title: 'Order Placed Successfully!',
        text: `Your ${orderType.toLowerCase()} order is being prepared by the vendor.`,
        confirmButtonColor: '#2ed573',
        timer: 2500,
      });

      setSelectedAddOns([]);
      setSpecialInstructions('');
      setOrderType('Eat Now');
      clearCart();
      navigate('/orders');
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Order Failed',
        text: err.response?.data?.message || 'Failed to place order. Please try again.',
        confirmButtonColor: '#ff4757',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="position-fixed bottom-0 end-0 m-3 m-sm-4 shadow-xl rounded-4 border bg-white overflow-hidden animate-slide-up"
      style={{ zIndex: 1050, width: '390px', maxWidth: 'calc(100vw - 2rem)' }}
    >
      <div className="bg-dark text-white p-3 d-flex justify-content-between align-items-center">
        <h6 className="m-0 fw-bold d-inline-flex align-items-center gap-2 text-truncate">
          <i className="bi bi-cart-check-fill text-brand fs-5"></i>
          <span className="text-truncate">Your Order ({vendorInfo?.laariName})</span>
        </h6>
        <button className="btn-close btn-close-white shadow-none" onClick={clearCart}></button>
      </div>

      {/* Scrollable Items + Customization Section */}
      <div className="p-3 overflow-auto" style={{ maxHeight: '320px' }}>
        {cartItems.map((item) => (
          <div key={item._id} className="d-flex justify-content-between align-items-center mb-2 pb-2 border-bottom">
            <div>
              <h6 className="m-0 small fw-bold text-dark d-inline-flex align-items-center gap-1">
                <i className="bi bi-egg-fried text-warning"></i> {item.name}
              </h6>
              <small className="text-muted d-block">₹{item.price} × {item.qty}</small>
            </div>
            <div className="btn-group btn-group-sm shadow-sm rounded-pill overflow-hidden border">
              <button className="btn btn-light px-2 fw-bold" onClick={() => removeFromCart(item._id)}>
                <i className="bi bi-dash"></i>
              </button>
              <span className="btn btn-white disabled text-dark fw-bold px-3">{item.qty}</span>
              <button className="btn btn-light px-2 fw-bold" onClick={() => addToCart(item, vendorInfo)}>
                <i className="bi bi-plus"></i>
              </button>
            </div>
          </div>
        ))}

        {/* Dine-in (Eat Now) vs Parcel Selector */}
        <div className="mt-3 mb-2">
          <label className="form-label small fw-bold text-secondary mb-1 d-block">
            <i className="bi bi-bag-heart text-danger me-1"></i> Serving Preference:
          </label>
          <div className="btn-group w-100" role="group">
            <button
              type="button"
              className={`btn btn-sm fw-semibold ${orderType === 'Eat Now' ? 'btn-brand text-white' : 'btn-outline-secondary'}`}
              onClick={() => setOrderType('Eat Now')}
            >
              <i className="bi bi-shop me-1"></i> Eat Now (At Laari)
            </button>
            <button
              type="button"
              className={`btn btn-sm fw-semibold ${orderType === 'Parcel' ? 'btn-brand text-white' : 'btn-outline-secondary'}`}
              onClick={() => setOrderType('Parcel')}
            >
              <i className="bi bi-box-seam me-1"></i> Parcel (Takeaway)
            </button>
          </div>
        </div>

        {/* Oil / Butter / Cheese Options */}
        <div className="mt-3 mb-2">
          <label className="form-label small fw-bold text-secondary mb-1 d-block">
            <i className="bi bi-droplet-half text-warning me-1"></i> Preparation Preference (Optional):
          </label>
          <div className="d-flex gap-2 flex-wrap">
            {cookingPreferences.map((pref) => {
              const isSelected = selectedAddOns.includes(pref);
              return (
                <button
                  key={pref}
                  type="button"
                  onClick={() => toggleAddOn(pref)}
                  className={`btn btn-sm rounded-pill px-3 fw-semibold border ${
                    isSelected ? 'btn-warning text-dark border-warning shadow-sm' : 'btn-light text-muted'
                  }`}
                  style={{ fontSize: '12px' }}
                >
                  {isSelected ? <i className="bi bi-check-circle-fill me-1"></i> : <i className="bi bi-plus-circle me-1"></i>}
                  {pref}
                </button>
              );
            })}
          </div>
        </div>

        {/* Personal Custom Instructions */}
        <div className="mt-3">
          <label className="form-label small fw-bold text-secondary mb-1 d-block">
            <i className="bi bi-chat-left-text text-primary me-1"></i> Special Cooking Instructions:
          </label>
          <textarea
            className="form-control form-control-sm rounded-3"
            rows="2"
            placeholder="e.g., Keep low spice, extra chutney, no onion..."
            value={specialInstructions}
            onChange={(e) => setSpecialInstructions(e.target.value)}
          />
        </div>
      </div>

      <div className="p-3 bg-light border-top">
        <div className="d-flex justify-content-between mb-2 align-items-center">
          <span className="fw-bold text-secondary d-inline-flex align-items-center gap-1">
            <i className="bi bi-receipt-cutoff text-primary"></i> Total Amount:
          </span>
          <span className="fw-extrabold text-brand fs-5">₹{totalAmount}</span>
        </div>

        <div className="mb-3">
          <label className="form-label small fw-bold text-secondary d-inline-flex align-items-center gap-1 mb-1">
            <i className="bi bi-credit-card-2-front"></i> Payment Mode:
          </label>
          <select
            className="form-select form-select-sm rounded-3 py-2 fw-semibold"
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
          >
            <option value="COD">💵 Cash on Delivery (COD)</option>
            <option value="Online">💳 Online Payment / UPI</option>
          </select>
        </div>

        <button
          className="btn btn-brand w-100 fw-bold py-2 rounded-pill shadow-sm d-inline-flex align-items-center justify-content-center gap-2 text-white"
          onClick={handleCheckout}
          disabled={loading}
        >
          {loading ? (
            <>
              <span className="spinner-border spinner-border-sm" role="status"></span> Processing Order...
            </>
          ) : (
            <>
              <i className="bi bi-bag-check-fill"></i> Confirm & Place Order
            </>
          )}
        </button>
      </div>
    </div>
  );
}

export default CartDrawer;