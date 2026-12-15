import React from 'react';
import { Link } from 'react-router-dom';

export default function HomePage() {
  return (
    <div className="page-container">
      <section className="hero">
        <h1>Freshly Crafted Meals, Seamless Table & Order Management</h1>
        <p>
          Browse our menu, reserve tables, place orders in real time, and manage kitchen & billing workflows effortlessly.
        </p>
        <div className="hero-actions">
          <Link to="/menu" className="btn-primary">Explore Menu</Link>
          <Link to="/register" className="btn-secondary">Create Account</Link>
        </div>
      </section>
    </div>
  );
}