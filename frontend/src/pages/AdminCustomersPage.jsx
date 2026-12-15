import React, { useEffect, useState } from 'react';
import api from '../api/axios';

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState([]);

  useEffect(() => {
    api.get('/customers/').then((res) => setCustomers(res.data)).catch(() => {});
  }, []);

  return (
    <div className="page-container">
      <h2>Customer Information</h2>
      <table className="data-table">
        <thead>
          <tr><th>Username</th><th>Name</th><th>Email</th><th>Phone</th><th>Address</th></tr>
        </thead>
        <tbody>
          {customers.map((c) => (
            <tr key={c.id}>
              <td>{c.username}</td>
              <td>{c.first_name} {c.last_name}</td>
              <td>{c.email}</td>
              <td>{c.phone || '-'}</td>
              <td>{c.address || '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}