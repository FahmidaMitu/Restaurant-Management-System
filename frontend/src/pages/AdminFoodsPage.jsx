import React, { useEffect, useState } from 'react';
import api from '../api/axios';

export default function AdminFoodsPage() {
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    category: '',
    name: '',
    description: '',
    price: '',
    is_available: true,
    image: null,
  });
  const [editingId, setEditingId] = useState(null);

  const loadAll = async () => {
    const [fRes, cRes] = await Promise.all([api.get('/foods/'), api.get('/categories/')]);
    setFoods(fRes.data);
    setCategories(cRes.data);
    if (!form.category && cRes.data.length > 0) {
      setForm((prev) => ({ ...prev, category: cRes.data[0].id }));
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = new FormData();
    data.append('category', form.category);
    data.append('name', form.name);
    data.append('description', form.description);
    data.append('price', form.price);
    data.append('is_available', form.is_available);
    if (form.image) {
      data.append('image', form.image);
    }

    if (editingId) {
      await api.patch(`/foods/${editingId}/`, data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    } else {
      await api.post('/foods/', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    }
    setEditingId(null);
    setForm((prev) => ({ ...prev, name: '', description: '', price: '', is_available: true, image: null }));
    loadAll();
  };

  const handleDelete = async (id) => {
    await api.delete(`/foods/${id}/`);
    loadAll();
  };

  const toggleAvailability = async (food) => {
    await api.patch(`/foods/${food.id}/`, { is_available: !food.is_available });
    loadAll();
  };

  return (
    <div className="page-container">
      <h2>Food / Menu Management</h2>
      <form onSubmit={handleSubmit} className="card p-4 form-stack mb-4">
        <div className="grid-3">
          <label>
            Category
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <label>
            Food Name
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </label>
          <label>
            Price ($)
            <input type="number" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
          </label>
        </div>
        <label>
          Description
          <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </label>
        <div className="flex-between">
          <label>
            Food Image
            <input type="file" accept="image/*" onChange={(e) => setForm({ ...form, image: e.target.files[0] })} />
          </label>
          <label>
            <input
              type="checkbox"
              checked={form.is_available}
              onChange={(e) => setForm({ ...form, is_available: e.target.checked })}
            />{' '}
            Available
          </label>
          <button type="submit" className="btn-primary">{editingId ? 'Update Food' : 'Add Food Item'}</button>
        </div>
      </form>

      <table className="data-table">
        <thead>
          <tr><th>Name</th><th>Category</th><th>Price</th><th>Status</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {foods.map((f) => (
            <tr key={f.id}>
              <td>{f.name}</td>
              <td>{f.category_name}</td>
              <td>${Number(f.price).toFixed(2)}</td>
              <td>{f.is_available ? 'Available' : 'Unavailable'}</td>
              <td>
                <button className="btn-secondary-sm mr-2" onClick={() => toggleAvailability(f)}>
                  Toggle Availability
                </button>
                <button
                  className="btn-secondary-sm mr-2"
                  onClick={() => {
                    setEditingId(f.id);
                    setForm({
                      category: f.category,
                      name: f.name,
                      description: f.description,
                      price: f.price,
                      is_available: f.is_available,
                      image: null,
                    });
                  }}
                >
                  Edit
                </button>
                <button className="btn-danger-sm" onClick={() => handleDelete(f.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}