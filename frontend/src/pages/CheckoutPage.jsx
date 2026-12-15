import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useCart } from '../context/CartContext';

export default function CheckoutPage() {
  const { cart, fetchCart } = useCart();
  const [tables, setTables] = useState([]);
  const [tableId, setTableId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/tables/').then((res) => setTables(res.data)).catch(() => {});
  }, []);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await api.post('/orders/', {
        table_id: tableId ? Number(tableId) : null,
        payment_method: paymentMethod,
        notes,
      });
      await fetchCart();
      navigate(`/orders/${res.data.id}`);
    } catch (err) {
      const errData = err.response?.data;
      setError(
        typeof errData === 'string'
          ? errData
          : JSON.stringify(errData) || 'Failed to place order.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container">
      <h2>Checkout & Billing</h2>
      {error && <div className="alert-error">{error}</div>}
      <div className="grid-2">
        <div className="card p-4">
          <h3>Order Summary</h3>
          {(cart.items || []).map((item) => (
            <div key={item.id} className="summary-row">
              <span>{item.quantity} x {item.food_item_detail?.name}</span>
              <span>${Number(item.subtotal).toFixed(2)}</span>
            </div>
          ))}
          <hr />
          <div className="summary-row">
            <strong>Total Amount</strong>
            <strong>${Number(cart.total_amount).toFixed(2)}</strong>
          </div>
        </div>

        <form onSubmit={handlePlaceOrder} className="card p-4 form-stack">
          <h3>Order & Payment Details</h3>
          <label>
            Dine-in Table (Optional)
            <select value={tableId} onChange={(e) => setTableId(e.target.value)}>
              <option value="">Takeaway / Delivery</option>
              {tables.map((t) => (
                <option key={t.id} value={t.id}>
                  Table {t.table_number} ({t.seating_capacity} seats - {t.status})
                </option>
              ))}
            </select>
          </label>
          <label>
            Payment Method
            <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
              <option value="CASH">Cash</option>
              <option value="CARD">Card</option>
              <option value="MOBILE_BANKING">Mobile Banking</option>
            </select>
          </label>
          <label>
            Special Instructions
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} />
          </label>
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? 'Placing Order...' : 'Place Order'}
          </button>
        </form>
      </div>
    </div>
  );
}