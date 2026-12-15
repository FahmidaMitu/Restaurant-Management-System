import React, { useEffect, useState } from 'react';
import api from '../api/axios';

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [editingId, setEditingId] = useState(null);

  const load = () => api.get('/categories/').then((res) => setCategories(res.data));

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editingId) {
      await api.put(`/categories/${editingId}/`, { name, description });
    } else {
      await api.post('/categories/', { name, description });
    }
    setName('');
    setDescription('');
    setEditingId(null);
    load();
  };

  const startEdit = (cat) => {
    setEditingId(cat.id);
    setName(cat.name);
    setDescription(cat.description);
  };

  const handleDelete = async (id) => {
    await api.delete(`/categories/${id}/`);
    load();
  };

  return (
    <div className="page-container">
      <h2>Category Management</h2>
      <form onSubmit={handleSubmit} className="card p-4 form-inline-box mb-4">
        <input placeholder="Category name" value={name} onChange={(e) => setName(e.target.value)} required />
        <input placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} />
        <button type="submit" className="btn-primary">{editingId ? 'Update' : 'Add Category'}</button>
        {editingId && (
          <button type="button" className="btn-secondary" onClick={() => { setEditingId(null); setName(''); setDescription(''); }}>
            Cancel
          </button>
        )}
      </form>

      <table className="data-table">
        <thead>
          <tr><th>Name</th><th>Description</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {categories.map((c) => (
            <tr key={c.id}>
              <td>{c.name}</td>
              <td>{c.description}</td>
              <td>
                <button className="btn-secondary-sm mr-2" onClick={() => startEdit(c)}>Edit</button>
                <button className="btn-danger-sm" onClick={() => handleDelete(c.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}