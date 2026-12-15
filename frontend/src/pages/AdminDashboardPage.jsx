import React, { useEffect, useState } from 'react';
import api from '../api/axios';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get('/dashboard/').then((res) => setStats(res.data)).catch(() => {});
  }, []);

  if (!stats) return <div className="page-container"><p>Loading dashboard...</p></div>;

  return (
    <div className="page-container">
      <h2>Admin Dashboard & Sales Report</h2>
      <div className="grid-4">
        <div className="stat-card"><h4>Total Food Items</h4><p>{stats.total_food_items}</p></div>
        <div className="stat-card"><h4>Total Categories</h4><p>{stats.total_categories}</p></div>
        <div className="stat-card"><h4>Total Customers</h4><p>{stats.total_customers}</p></div>
        <div className="stat-card"><h4>Total Orders</h4><p>{stats.total_orders}</p></div>
        <div className="stat-card"><h4>Today's Orders</h4><p>{stats.todays_orders}</p></div>
        <div className="stat-card"><h4>Total Sales</h4><p>${Number(stats.total_sales).toFixed(2)}</p></div>
      </div>

      <h3 className="mt-4">Recent Orders</h3>
      <table className="data-table">
        <thead>
          <tr>
            <th>Order #</th>
            <th>Customer</th>
            <th>Status</th>
            <th>Payment</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          {(stats.recent_orders || []).map((o) => (
            <tr key={o.id}>
              <td>{o.order_number}</td>
              <td>{o.customer_name}</td>
              <td>{o.status}</td>
              <td>{o.payment?.payment_status}</td>
              <td>${Number(o.total_amount).toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}