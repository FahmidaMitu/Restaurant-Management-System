import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function MenuPage() {
  const [categories, setCategories] = useState([]);
  const [foods, setFoods] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const { user } = useAuth();
  const { addToCart } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError('');
      try {
        const [catRes, foodRes] = await Promise.all([
          api.get('/categories/'),
          api.get('/foods/', { params: selectedCategory ? { category: selectedCategory } : {} }),
        ]);
        setCategories(catRes.data);
        setFoods(foodRes.data);
      } catch (err) {
        setError('Unable to load menu items.');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [selectedCategory]);

  const handleAdd = async (foodId) => {
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      await addToCart(foodId, 1);
      setToast('Added item to cart!');
      setTimeout(() => setToast(''), 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Could not add item to cart.');
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h2>Restaurant Menu</h2>
        <div className="filter-bar">
          <button
            className={selectedCategory === '' ? 'chip active' : 'chip'}
            onClick={() => setSelectedCategory('')}
          >
            All
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              className={String(selectedCategory) === String(c.id) ? 'chip active' : 'chip'}
              onClick={() => setSelectedCategory(c.id)}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {toast && <div className="alert-success">{toast}</div>}
      {error && <div className="alert-error">{error}</div>}
      {loading ? (
        <p>Loading menu...</p>
      ) : (
        <div className="grid-3">
          {foods.map((food) => (
            <div key={food.id} className="card">
              {food.image && <img src={food.image} alt={food.name} className="food-img" />}
              <div className="card-body">
                <span className="badge">{food.category_name}</span>
                <h3>{food.name}</h3>
                <p className="muted">{food.description}</p>
                <div className="card-footer">
                  <strong>${Number(food.price).toFixed(2)}</strong>
                  <div className="btn-group">
                    <Link to={`/foods/${food.id}`} className="btn-secondary-sm">Details</Link>
                    <button onClick={() => handleAdd(food.id)} className="btn-primary-sm">
                      Add to Cart
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}