import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

export default function MyOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/orders/')
      .then((res) => setOrders(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-container"><p>Loading orders...</p></div>;

  return (
    <div className="page-container">
      <h2>My Orders</h2>
      {orders.length === 0 ? (
        <p>You have not placed any orders yet.</p>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>Order #</th>
              <th>Status</th>
              <th>Payment</th>
              <th>Total</th>
              <th>Date</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td>{o.order_number}</td>
                <td><span className="badge">{o.status}</span></td>
                <td>{o.payment?.payment_status || 'PENDING'} ({o.payment?.payment_method})</td>
                <td>${Number(o.total_amount).toFixed(2)}</td>
                <td>{new Date(o.created_at).toLocaleString()}</td>
                <td><Link to={`/orders/${o.id}`} className="btn-secondary-sm">View Bill & Track</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}