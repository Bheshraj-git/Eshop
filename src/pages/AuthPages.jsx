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
    <section className="auth-page">
      <div className="auth-card fade-up">
        <h2>{title}</h2>
        <p>Signed in as <strong>{auth.user.name}</strong> ({auth.user.email}).</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
          <Link className="btn btn-primary" to="/products">Browse products</Link>
          <button className="btn btn-secondary" type="button" disabled={pending} onClick={handleSignOut}>
            {pending ? 'Signing out...' : 'Sign out'}
          </button>
        </div>
        {error && <p style={{ color: 'var(--error)', marginTop: '16px', marginBottom: 0 }} role="alert">{error}</p>}
      </div>
    </section>
  );
}

function VerificationStep({ email, initialMessage, auth, onBack }) {
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [status, setStatus] = useState(initialMessage || '');
  const [pending, setPending] = useState(false);
  const [resending, setResending] = useState(false);

  async function handleVerify(event) {
    event.preventDefault();
    setError('');
    setPending(true);
    try {
      await auth.verifyEmail({ email, code: code.trim() });
      navigate('/');
    } catch (err) {
      setError(err.message || 'Unable to verify your email.');
    } finally {
      setPending(false);
    }
  }

  async function handleResend() {
    setError('');
    setStatus('');
    setResending(true);
    try {
      const res = await auth.resendCode(email);
      setStatus(res.message || 'A new 6-digit verification code has been sent.');
    } catch (err) {
      setError(err.message || 'Unable to resend verification code.');
    } finally {
      setResending(false);
    }
  }

  return (
    <section className="auth-page">
      <div className="auth-card fade-up">
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '8px' }}>Verify Email</h1>
        <p>Enter the 6-digit code sent to <strong>{email}</strong>.</p>
        <form className="stack-lg" onSubmit={handleVerify}>
          <div className="form-group">
            <label className="form-label" htmlFor="verify-code">6-Digit Verification Code</label>
            <input
              id="verify-code"
              className="input"
              name="code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              maxLength={6}
              placeholder="123456"
              value={code}
              onChange={(event) => {
                setError('');
                setCode(event.target.value.replace(/\D/g, '').slice(0, 6));
              }}
              style={{ textAlign: 'center', fontSize: '1.4rem', letterSpacing: '0.35em', fontWeight: 700 }}
              required
            />
          </div>
          {status && <p style={{ color: 'var(--primary-light)', margin: 0, fontSize: '.9rem' }} role="status">{status}</p>}
          {error && <p style={{ color: 'var(--error)', margin: 0, fontSize: '.9rem' }} role="alert">{error}</p>}
          <button
            className="btn btn-primary btn-lg"
            style={{ width: '100%', justifyContent: 'center' }}
            type="submit"
            disabled={pending || code.length !== 6}
          >
            {pending ? 'Verifying...' : 'Verify & Sign In'}
          </button>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={resending}
              onClick={handleResend}
            >
              {resending ? 'Sending...' : 'Resend Code'}
            </button>
            {onBack && (
              <button type="button" className="text-link" style={{ background: 'none', border: 'none', cursor: 'pointer' }} onClick={onBack}>
                Use another email
              </button>
            )}
          </div>
        </form>
      </div>
    </section>
  );
}

export function LoginPage({ auth }) {
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const [unverifiedEmail, setUnverifiedEmail] = useState('');
  const [verifyingEmail, setVerifyingEmail] = useState('');

  if (auth.user) return <SignedInPanel title="Welcome Back" auth={auth} />;
  if (verifyingEmail) {
    return (
      <VerificationStep
        email={verifyingEmail}
        initialMessage="Click Resend Code if you need a fresh 6-digit code."
        auth={auth}
        onBack={() => setVerifyingEmail('')}
      />
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const email = String(values.get('email') || '').trim();
    const password = String(values.get('password') || '');

    setError('');
    setUnverifiedEmail('');
    setPending(true);
    try {
      await auth.signIn({ email, password });
      form.reset();
      navigate('/');
    } catch (err) {
      setError(err.message || 'Unable to sign in.');
      if (err.status === 403) setUnverifiedEmail(email);
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="auth-page">
      <div className="auth-card fade-up">
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '8px' }}>Welcome Back</h1>
        <p>Please enter your details to sign in.</p>
        {auth.status === 'loading' && <div className="spinner" role="status" aria-label="Checking your session" />}
        <form className="stack-lg" onSubmit={handleSubmit} onChange={() => {
          setError('');
          setUnverifiedEmail('');
        }}>
          <div className="form-group">
            <label className="form-label" htmlFor="login-email">Email Address</label>
            <input id="login-email" className="input" name="email" type="email" placeholder="Enter your email" autoComplete="email" maxLength={254} required />
          </div>
          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label className="form-label" htmlFor="login-password">Password</label>
              <Link className="text-link" style={{ fontSize: '.85rem' }} to="/forgot-password">Forgot Password?</Link>
            </div>
            <input id="login-password" className="input" name="password" type="password" placeholder="Enter your password" autoComplete="current-password" maxLength={128} required />
          </div>
          {error && <p style={{ color: 'var(--error)', margin: 0, fontSize: '.9rem' }} role="alert">{error}</p>}
          {unverifiedEmail && (
            <button
              type="button"
              className="btn btn-outline"
              style={{ width: '100%', justifyContent: 'center' }}
              onClick={() => setVerifyingEmail(unverifiedEmail)}
            >
              Verify Email ({unverifiedEmail})
            </button>
          )}
          <button
            className="btn btn-primary btn-lg"
            style={{ width: '100%', justifyContent: 'center' }}
            type="submit"
            disabled={pending}
          >
            {pending ? 'Signing In...' : 'Sign In'}
          </button>
          <p style={{ textAlign: 'center', margin: 0, fontSize: '.9rem' }}>
            Don&apos;t have an account? <Link className="text-link" to="/register">Create an account</Link>
          </p>
        </form>
      </div>
    </section>
  );
}

export function RegisterPage({ auth }) {
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [mismatch, setMismatch] = useState(false);
  const [pending, setPending] = useState(false);
  const [verification, setVerification] = useState(null);

  if (auth.user) return <SignedInPanel title="Create Account" auth={auth} />;
  if (verification) {
    return (
      <VerificationStep
        email={verification.email}
        initialMessage={verification.message}
        auth={auth}
        onBack={() => setVerification(null)}
      />
    );
  }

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
      const result = await auth.register({ name, email, password, confirmation });
      if (result?.requiresVerification) {
        setVerification({ email: result.email || email, message: result.message });
      } else {
        form.reset();
        navigate('/');
      }
    } catch (err) {
      setError(err.message || 'Unable to create your account.');
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="auth-page">
      <div className="auth-card fade-up">
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '8px' }}>Create Account</h1>
        <p>Join our premium shopping platform today.</p>
        {auth.status === 'loading' && <div className="spinner" role="status" aria-label="Checking your session" />}
        <form className="stack-lg" onSubmit={handleSubmit} onChange={() => {
          setMismatch(false);
          setError('');
        }}>
          <div className="form-group">
            <label className="form-label" htmlFor="reg-name">Full Name</label>
            <input id="reg-name" className="input" name="name" type="text" placeholder="John Doe" autoComplete="name" maxLength={120} required />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="reg-email">Email Address</label>
            <input id="reg-email" className="input" name="email" type="email" placeholder="Enter your email" autoComplete="email" maxLength={254} required />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="reg-pass">Password</label>
            <input id="reg-pass" className="input" name="password" type="password" placeholder="Create a password" autoComplete="new-password" minLength={8} maxLength={128} required />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="reg-confirm">Confirm Password</label>
            <input
              id="reg-confirm"
              className="input"
              name="confirmation"
              type="password"
              placeholder="Confirm your password"
              autoComplete="new-password"
              minLength={8}
              maxLength={128}
              required
              aria-invalid={mismatch}
              aria-describedby={mismatch ? 'register-status' : undefined}
            />
          </div>
          {error && <p style={{ color: 'var(--error)', margin: 0, fontSize: '.9rem' }} role="alert" id="register-status">{error}</p>}
          <button
            className="btn btn-primary btn-lg"
            style={{ width: '100%', justifyContent: 'center' }}
            type="submit"
            disabled={pending}
          >
            {pending ? 'Sending Code...' : 'Sign Up'}
          </button>
          <p style={{ textAlign: 'center', margin: 0, fontSize: '.9rem' }}>
            Already have an account? <Link className="text-link" to="/login">Sign in</Link>
          </p>
        </form>
      </div>
    </section>
  );
}
