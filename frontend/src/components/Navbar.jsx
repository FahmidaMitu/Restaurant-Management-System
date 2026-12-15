import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="nav-brand">
        <Link to="/">DineFlow RMS</Link>
      </div>
      <div className="nav-links">
        <Link to="/">Home</Link>
        <Link to="/menu">Menu</Link>
        {user && !isAdmin && (
          <>
            <Link to="/cart">Cart ({cartCount})</Link>
            <Link to="/my-orders">My Orders</Link>
            <Link to="/profile">Profile</Link>
          </>
        )}
        {isAdmin && (
          <>
            <Link to="/admin">Dashboard</Link>
            <Link to="/admin/categories">Categories</Link>
            <Link to="/admin/foods">Foods</Link>
            <Link to="/admin/tables">Tables</Link>
            <Link to="/admin/orders">Orders</Link>
            <Link to="/admin/customers">Customers</Link>
          </>
        )}
        {!user ? (
          <>
            <Link to="/login" className="btn-link">Login</Link>
            <Link to="/register" className="btn-primary-sm">Register</Link>
          </>
        ) : (
          <button onClick={handleLogout} className="btn-secondary-sm">
            Logout ({user.username})
          </button>
        )}
      </div>
    </nav>
  );
}