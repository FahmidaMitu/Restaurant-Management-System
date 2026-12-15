import React, { useEffect, useState } from 'react';
import api from '../api/axios';

export default function AdminTablesPage() {
  const [tables, setTables] = useState([]);
  const [tableNumber, setTableNumber] = useState('');
  const [capacity, setCapacity] = useState(4);
  const [statusVal, setStatusVal] = useState('AVAILABLE');

  const loadTables = () => api.get('/tables/').then((res) => setTables(res.data));

  useEffect(() => {
    loadTables();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    await api.post('/tables/', {
      table_number: tableNumber,
      seating_capacity: Number(capacity),
      status: statusVal,
    });
    setTableNumber('');
    loadTables();
  };

  const handleStatusChange = async (id, newStatus) => {
    await api.patch(`/tables/${id}/`, { status: newStatus });
    loadTables();
  };

  const handleDelete = async (id) => {
    await api.delete(`/tables/${id}/`);
    loadTables();
  };

  return (
    <div className="page-container">
      <h2>Restaurant Table Management</h2>
      <form onSubmit={handleAdd} className="card p-4 form-inline-box mb-4">
        <input placeholder="Table # (e.g. T-06)" value={tableNumber} onChange={(e) => setTableNumber(e.target.value)} required />
        <input type="number" min="1" value={capacity} onChange={(e) => setCapacity(e.target.value)} required />
        <select value={statusVal} onChange={(e) => setStatusVal(e.target.value)}>
          <option value="AVAILABLE">Available</option>
          <option value="RESERVED">Reserved</option>
          <option value="OCCUPIED">Occupied</option>
        </select>
        <button type="submit" className="btn-primary">Add Table</button>
      </form>

      <table className="data-table">
        <thead>
          <tr><th>Table #</th><th>Capacity</th><th>Status</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {tables.map((t) => (
            <tr key={t.id}>
              <td>{t.table_number}</td>
              <td>{t.seating_capacity} seats</td>
              <td>
                <select value={t.status} onChange={(e) => handleStatusChange(t.id, e.target.value)}>
                  <option value="AVAILABLE">AVAILABLE</option>
                  <option value="RESERVED">RESERVED</option>
                  <option value="OCCUPIED">OCCUPIED</option>
                </select>
              </td>
              <td>
                <button className="btn-danger-sm" onClick={() => handleDelete(t.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}