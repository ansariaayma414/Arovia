import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: 'customer',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState({ message: '', errors: null });

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const validateClientSide = () => {
    if (formData.full_name.trim().length < 2) {
      return 'Full name must be at least 2 characters.';
    }
    if (!formData.email.trim()) {
      return 'Please provide a valid email address.';
    }
    if (formData.password.length < 8) {
      return 'Password must be at least 8 characters long.';
    }
    if (
      !/[A-Z]/.test(formData.password) ||
      !/[a-z]/.test(formData.password) ||
      !/[0-9]/.test(formData.password)
    ) {
      return 'Password must include uppercase, lowercase, and at least one number.';
    }
    if (formData.password !== formData.confirmPassword) {
      return 'Passwords do not match.';
    }
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError({ message: '', errors: null });

    const validationError = validateClientSide();
    if (validationError) {
      setError({ message: validationError, errors: null });
      return;
    }

    setSubmitting(true);
    try {
      const data = await register({
        full_name: formData.full_name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        password: formData.password,
        role: formData.role,
      });

      const target = data.user.role === 'provider' ? '/dashboard/provider' : '/dashboard/customer';
      navigate(target, { replace: true });
    } catch (err) {
      setError({
        message: err.message || 'Registration failed. Please try again.',
        errors: err.errors || null,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-lg items-center px-4 py-12">
      <div className="card w-full p-7">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-slate-900">Create your Arovia account</h1>
          <p className="mt-1 text-sm text-slate-500">
            Find medicines &amp; blood availability, or list your healthcare facility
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
            <span className="mb-1.5 block text-sm font-medium text-slate-700">Account type</span>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setFormData((prev) => ({ ...prev, role: 'customer' }))}
                className={`rounded-lg border px-3 py-2.5 text-sm font-semibold transition ${
                  formData.role === 'customer'
                    ? 'border-brand-600 bg-brand-50 text-brand-700'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                Customer
                <span className="block text-xs font-normal text-slate-500">
                  Discover resources
                </span>
              </button>
              <button
                type="button"
                onClick={() => setFormData((prev) => ({ ...prev, role: 'provider' }))}
                className={`rounded-lg border px-3 py-2.5 text-sm font-semibold transition ${
                  formData.role === 'provider'
                    ? 'border-brand-600 bg-brand-50 text-brand-700'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                Provider
                <span className="block text-xs font-normal text-slate-500">
                  Manage inventory
                </span>
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="full_name" className="mb-1.5 block text-sm font-medium text-slate-700">
              Full name
            </label>
            <input
              id="full_name"
              name="full_name"
              type="text"
              required
              value={formData.full_name}
              onChange={handleChange}
              placeholder="e.g. Aayma Ansari"
              className="input-field"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
              <label htmlFor="phone" className="mb-1.5 block text-sm font-medium text-slate-700">
                Phone <span className="text-xs font-normal text-slate-400">(optional)</span>
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleChange}
                placeholder="9820001234"
                className="input-field"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-slate-700">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                required
                value={formData.password}
                onChange={handleChange}
                placeholder="Min 8 chars, A-Z, a-z, 0-9"
                className="input-field"
              />
            </div>

            <div>
              <label htmlFor="confirmPassword" className="mb-1.5 block text-sm font-medium text-slate-700">
                Confirm password
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                required
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Re-enter password"
                className="input-field"
              />
            </div>
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
