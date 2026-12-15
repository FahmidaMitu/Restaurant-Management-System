import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/axios';

export default function OrderDetailsPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);

  const loadOrder = async () => {
    try {
      const res = await api.get(`/orders/${id}/`);
      setOrder(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrder();
  }, [id]);

  const handlePayNow = async () => {
    if (!order?.payment?.id) return;
    setPaying(true);
    try {
      await api.post(`/payments/${order.payment.id}/pay/`, {
        payment_method: order.payment.payment_method,
      });
      await loadOrder();
    } finally {
      setPaying(false);
    }
  };

  if (loading) return <div className="page-container"><p>Loading order...</p></div>;
  if (!order) return <div className="page-container"><p>Order not found.</p></div>;

  return (
    <div className="page-container">
      <div className="card p-4">
        <div className="flex-between">
          <div>
            <h2>Order {order.order_number}</h2>
            <p className="muted">Placed on {new Date(order.created_at).toLocaleString()}</p>
          </div>
          <span className="badge">{order.status}</span>
        </div>

        <hr />
        <h3>Items</h3>
        <table className="data-table">
          <thead>
            <tr>
              <th>Food</th>
              <th>Unit Price</th>
              <th>Qty</th>
              <th>Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {(order.items || []).map((item) => (
              <tr key={item.id}>
                <td>{item.food_name}</td>
                <td>${Number(item.unit_price).toFixed(2)}</td>
                <td>{item.quantity}</td>
                <td>${Number(item.subtotal).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="bill-box">
          <h3>Bill & Payment</h3>
          <p><strong>Total Amount:</strong> ${Number(order.total_amount).toFixed(2)}</p>
          <p><strong>Payment Method:</strong> {order.payment?.payment_method}</p>
          <p><strong>Payment Status:</strong> {order.payment?.payment_status}</p>
          {order.payment?.payment_status !== 'PAID' && (
            <button onClick={handlePayNow} className="btn-primary mt-2" disabled={paying}>
              {paying ? 'Processing...' : 'Complete Payment (Simulate)'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}