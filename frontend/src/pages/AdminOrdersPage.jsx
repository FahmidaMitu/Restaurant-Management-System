import React, { useEffect, useState } from 'react';
import api from '../api/axios';

const STATUSES = ['PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'COMPLETED', 'CANCELLED'];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);

  const loadOrders = () => api.get('/orders/').then((res) => setOrders(res.data));

  useEffect(() => {
    loadOrders();
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    await api.patch(`/orders/${orderId}/status/`, { status: newStatus });
    loadOrders();
  };

  const handleMarkPaid = async (paymentId) => {
    if (!paymentId) return;
    await api.post(`/payments/${paymentId}/pay/`, { payment_status: 'PAID' });
    loadOrders();
  };

  return (
    <div className="page-container">
      <h2>Order & Payment Management</h2>
      <table className="data-table">
        <thead>
          <tr>
            <th>Order #</th>
            <th>Customer</th>
            <th>Total</th>
            <th>Order Status</th>
            <th>Payment</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id}>
              <td>{o.order_number}</td>
              <td>{o.customer_name}</td>
              <td>${Number(o.total_amount).toFixed(2)}</td>
              <td>
                <select value={o.status} onChange={(e) => handleStatusChange(o.id, e.target.value)}>
                  {STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}
                </select>
              </td>
              <td>
                {o.payment?.payment_status === 'PAID' ? (
                  <span className="badge">PAID ({o.payment.payment_method})</span>
                ) : (
                  <button className="btn-primary-sm" onClick={() => handleMarkPaid(o.payment?.id)}>
                    Mark Paid
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}