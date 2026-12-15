import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const result = await login(username, password);
    if (result.ok) {
      if (result.user.role === 'ADMIN' || result.user.role === 'STAFF') {
        navigate('/admin');
      } else {
        navigate('/menu');
      }
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="auth-card">
      <h2>Sign In</h2>
      {error && <div className="alert-error">{error}</div>}
      <form onSubmit={handleSubmit} className="form-stack">
        <label>
          Username
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </label>
        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Signing in...' : 'Login'}
        </button>
      </form>
      <p className="mt-3">
        New customer? <Link to="/register">Register here</Link>
      </p>
    </div>
  );
}