import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Button } from '../ui/Button';

export function AdminLogin() {
  const { login } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      showToast({
        title: 'Welcome Back',
        message: 'Signed in to Vinay Maisuriya SuperAdmin.',
        variant: 'success',
      });
    } catch (err) {
      setError(err.message || 'Invalid credentials');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="admin-login-screen">
      <div className="admin-login-card">
        <div className="admin-login-badge">
          <ShieldCheck size={20} />
        </div>
        <h1>SuperAdmin Portal</h1>
        <p className="admin-login-sub">
          Sign in to control every word, image, program, podcast, and booking across your website.
        </p>

        {error && <div className="admin-login-error" role="alert">{error}</div>}

        <form onSubmit={handleSubmit} className="admin-login-form">
          <div className="field-group">
            <label className="field-label" htmlFor="admin-login-email">SuperAdmin ID (Email)</label>
            <div className="admin-input-icon-wrap">
              <Mail size={16} className="admin-input-icon" />
              <input
                id="admin-login-email"
                type="email"
                autoComplete="username"
                className="field-input admin-input-with-icon"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="admin-login-password">Password</label>
            <div className="admin-input-icon-wrap">
              <Lock size={16} className="admin-input-icon" />
              <input
                id="admin-login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                className="field-input admin-input-with-icon"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="admin-eye-btn"
                onClick={() => setShowPassword((p) => !p)}
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <Button type="submit" variant="gold" size="lg" loading={submitting} style={{ width: '100%' }}>
            Sign In to SuperAdmin
          </Button>
        </form>

        <Link to="/" className="admin-back-link">
          <ArrowLeft size={15} />
          Back to Public Website
        </Link>
      </div>
    </div>
  );
}
