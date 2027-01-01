import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

function getRoleRedirect(role) {
  if (role === 'admin') return '/dashboard/admin';
  if (role === 'provider') return '/dashboard/provider';
  return '/dashboard/customer';
}

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [formData, setFormData] = useState({ email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState({ message: '', errors: null });

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError({ message: '', errors: null });

    if (!formData.email.trim() || !formData.password) {
      setError({ message: 'Please enter both email and password.', errors: null });
      return;
    }

    setSubmitting(true);
    try {
      const data = await login({
        email: formData.email.trim(),
        password: formData.password,
      });

      const fromPath = location.state?.from?.pathname;
      const target = fromPath || getRoleRedirect(data.user.role);
      navigate(target, { replace: true });
    } catch (err) {
      setError({
        message: err.message || 'Login failed. Please check your credentials.',
        errors: err.errors || null,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md items-center px-4 py-12">
      <div className="card w-full p-7">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-slate-900">Welcome back</h1>
          <p className="mt-1 text-sm text-slate-500">
            Sign in to access your Arovia account
          </p>
        </div>

        {error.message && (
          <div
            role="alert"
            className="mb-4 flex items-start justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            <div>
              <p className="font-medium">{error.message}</p>
              {Array.isArray(error.errors) && error.errors.length > 0 && (
                <ul className="mt-1.5 list-inside list-disc space-y-0.5 text-xs text-red-700">
                  {error.errors.map((err, idx) => (
                    <li key={`${err.field || idx}-${idx}`}>
                      {err.field ? <span className="font-semibold">{err.field}: </span> : null}
                      {err.message}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <button
              type="button"
              onClick={() => setError({ message: '', errors: null })}
              className="rounded p-0.5 text-red-600 transition hover:bg-red-100"
              aria-label="Dismiss error"
            >
              ✕
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-slate-700">
              Email address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={formData.email}
              onChange={handleChange}
              placeholder="you@example.com"
              className="input-field"
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-slate-700">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              className="input-field"
            />
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Don&apos;t have an account?{' '}
          <Link to="/register" className="font-semibold text-brand-600 hover:text-brand-700">
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}
