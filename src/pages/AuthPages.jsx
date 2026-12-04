import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router';

function SignedInPanel({ title, auth }) {
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  async function handleSignOut() {
    setError('');
    setPending(true);
    try {
      await auth.signOut();
    } catch (err) {
      setError(err.message || 'Unable to sign out.');
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="route-page form-page">
      <h1>{title}</h1>
      <div className="route-panel preview-form">
        <p>Signed in as <strong>{auth.user.name}</strong> ({auth.user.email}).</p>
        <div className="card-actions">
          <Link className="button" to="/products">Browse products</Link>
          <button className="button button-secondary" type="button" disabled={pending} onClick={handleSignOut}>
            {pending ? 'Signing out...' : 'Sign out'}
          </button>
        </div>
        {error && <p className="form-status" role="alert">{error}</p>}
      </div>
    </section>
  );
}

export function LoginPage({ auth }) {
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  if (auth.user) return <SignedInPanel title="Sign in" auth={auth} />;

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const email = String(values.get('email') || '').trim();
    const password = String(values.get('password') || '');

    setError('');
    setPending(true);
    try {
      await auth.signIn({ email, password });
      form.reset();
      navigate('/');
    } catch (err) {
      setError(err.message || 'Unable to sign in.');
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="route-page form-page">
      <h1>Sign in</h1>
      <p className="page-description">Sign in with your Eshop account.</p>
      {auth.status === 'loading' && <p className="page-description" role="status">Checking your session...</p>}
      <form className="route-panel preview-form" onSubmit={handleSubmit} onChange={() => setError('')}>
        <label>
          Email address
          <input name="email" type="email" autoComplete="email" maxLength={254} required />
        </label>
        <label>
          Password
          <input name="password" type="password" autoComplete="current-password" maxLength={128} required />
        </label>
        <button className="button" type="submit" disabled={pending}>
          {pending ? 'Signing in...' : 'Sign in'}
        </button>
        {error && <p className="form-status" role="alert">{error}</p>}
        <div className="card-actions">
          <Link className="text-link" to="/forgot-password">Forgot password?</Link>
          <Link className="text-link" to="/register">Create an account</Link>
        </div>
      </form>
    </section>
  );
}

export function RegisterPage({ auth }) {
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [mismatch, setMismatch] = useState(false);
  const [pending, setPending] = useState(false);

  if (auth.user) return <SignedInPanel title="Create an account" auth={auth} />;

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const name = String(values.get('name') || '').trim();
    const email = String(values.get('email') || '').trim();
    const password = String(values.get('password') || '');
    const confirmation = String(values.get('confirmation') || '');

    if (password !== confirmation) {
      setMismatch(true);
      setError('Enter the same password in both fields.');
      form.elements.namedItem('confirmation').focus();
      return;
    }

    setMismatch(false);
    setError('');
    setPending(true);
    try {
      await auth.register({ name, email, password, confirmation });
      form.reset();
      navigate('/');
    } catch (err) {
      setError(err.message || 'Unable to create your account.');
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="route-page form-page">
      <h1>Create an account</h1>
      <p className="page-description">Register for an Eshop customer account.</p>
      {auth.status === 'loading' && <p className="page-description" role="status">Checking your session...</p>}
      <form className="route-panel preview-form" onSubmit={handleSubmit} onChange={() => {
        setMismatch(false);
        setError('');
      }}>
        <label>
          Name
          <input name="name" type="text" autoComplete="name" maxLength={120} required />
        </label>
        <label>
          Email address
          <input name="email" type="email" autoComplete="email" maxLength={254} required />
        </label>
        <label>
          Password
          <input name="password" type="password" autoComplete="new-password" minLength={8} maxLength={128} required />
        </label>
        <label>
          Confirm password
          <input
            name="confirmation"
            type="password"
            autoComplete="new-password"
            minLength={8}
            maxLength={128}
            required
            aria-invalid={mismatch}
            aria-describedby={mismatch ? 'register-status' : undefined}
          />
        </label>
        <button className="button" type="submit" disabled={pending}>
          {pending ? 'Creating account...' : 'Create account'}
        </button>
        {error && <p className="form-status" role="alert" id="register-status">{error}</p>}
        <div className="card-actions">
          <Link className="text-link" to="/login">Back to sign in</Link>
        </div>
      </form>
    </section>
  );
}
