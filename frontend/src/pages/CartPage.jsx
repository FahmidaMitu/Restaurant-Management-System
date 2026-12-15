import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

export default function CartPage() {
  const { cart, loading, updateQuantity, removeItem } = useCart();
  const navigate = useNavigate();

  if (loading) return <div className="page-container"><p>Loading cart...</p></div>;

  const items = cart.items || [];

  return (
    <div className="page-container">
      <h2>Shopping Cart</h2>
      {items.length === 0 ? (
        <div className="card p-4">
          <p>Your cart is currently empty.</p>
          <Link to="/menu" className="btn-primary mt-2">Browse Menu</Link>
        </div>
      ) : (
        <>
          <table className="data-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Unit Price</th>
                <th>Quantity</th>
                <th>Subtotal</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td>{item.food_item_detail?.name}</td>
                  <td>${Number(item.food_item_detail?.price || 0).toFixed(2)}</td>
                  <td>
                    <button
                      className="btn-secondary-sm"
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    >
                      -
                    </button>
                    <span className="mx-2">{item.quantity}</span>
                    <button
                      className="btn-secondary-sm"
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    >
                      +
                    </button>
                  </td>
                  <td>${Number(item.subtotal).toFixed(2)}</td>
                  <td>
                    <button className="btn-danger-sm" onClick={() => removeItem(item.id)}>
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="cart-summary">
            <h3>Total: ${Number(cart.total_amount).toFixed(2)}</h3>
            <button className="btn-primary" onClick={() => navigate('/checkout')}>
              Proceed to Checkout
            </button>
          </div>
        </>
      )}
    </div>
  );
}