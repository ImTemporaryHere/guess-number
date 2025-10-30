import { useState } from 'react';
import { useAuthControllerLoginMutation } from '../../generated/api';
import './Login.css';

interface LoginProps {
  onLoginSuccess: (token: string, user: { id: string; name: string; email: string }) => void;
}

export function Login({ onLoginSuccess }: LoginProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [login, { isLoading, error }] = useAuthControllerLoginMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const result = await login({
        loginDto: {
          name,
          email,
        },
      }).unwrap();

      localStorage.setItem('accessToken', result.accessToken);
      onLoginSuccess(result.accessToken, result.user);
    } catch (err) {
      console.error('Login failed:', err);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <div className="login-icon">🎮</div>
          <h2>Welcome to Guess Number!</h2>
          <p>Enter your details to start playing</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="name">Your Name</label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="John Doe"
              required
              disabled={isLoading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="john@example.com"
              required
              disabled={isLoading}
            />
          </div>

          {error && (
            <div className="error-message">
              Failed to login. Please try again.
            </div>
          )}

          <button type="submit" className="login-button" disabled={isLoading}>
            {isLoading ? 'Signing in...' : 'Start Playing'}
          </button>
        </form>

        <div className="login-footer">
          <p>No password required - just enter your name and email!</p>
        </div>
      </div>
    </div>
  );
}
