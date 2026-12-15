import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function FoodDetailsPage() {
  const { id } = useParams();
  const [food, setFood] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user } = useAuth();
  const { addToCart } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    api
      .get(`/foods/${id}/`)
      .then((res) => setFood(res.data))
      .catch(() => setError('Food item not found.'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAdd = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    await addToCart(food.id, quantity);
    navigate('/cart');
  };

  if (loading) return <div className="page-container"><p>Loading...</p></div>;
  if (error || !food) return <div className="page-container"><div className="alert-error">{error || 'Not found'}</div></div>;

  return (
    <div className="page-container">
      <div className="details-card">
        {food.image && <img src={food.image} alt={food.name} className="details-img" />}
        <div>
          <span className="badge">{food.category_name}</span>
          <h2>{food.name}</h2>
          <p>{food.description}</p>
          <p className="price-lg">${Number(food.price).toFixed(2)}</p>
          <div className="qty-row">
            <label>
              Quantity:
              <input
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
              />
            </label>
            <button onClick={handleAdd} className="btn-primary">Add to Cart</button>
          </div>
        </div>
      </div>
    </div>
  );
}