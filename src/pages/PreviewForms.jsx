import React, { useState } from 'react';
import { Link } from 'react-router';

const password = { key: 'password', label: 'Password', type: 'password', autocomplete: 'new-password', minLength: 8, placeholder: 'Enter new password' };
const confirmation = { ...password, key: 'confirmation', label: 'Confirm Password', placeholder: 'Confirm new password' };

const recoveryForms = {
  recovery: {
    title: 'Forgot Password?',
    subtitle: "No worries, we'll send you reset instructions.",
    action: 'Reset Password',
    fields: [{ key: 'email', label: 'Email Address', type: 'email', autocomplete: 'email', placeholder: 'Enter your email' }],
    message: 'Recovery preview complete. Email delivery requires a configured mail provider.',
    links: [['/login', 'Back to log in']],
  },
  reset: {
    title: 'Reset Password',
    subtitle: 'Choose a new password for your account.',
    action: 'Update Password',
    fields: [password, confirmation],
    message: 'Password reset preview complete. Updating a password requires an email reset token.',
    links: [['/login', 'Back to log in']],
  },
};

export function ContactPage() {
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    setError('');
    setStatus('');
    setPending(true);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: String(values.get('name') || '').trim(),
          email: String(values.get('email') || '').trim(),
          subject: String(values.get('subject') || '').trim(),
          message: String(values.get('message') || '').trim(),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data?.error?.message || 'Unable to send message.');
        return;
      }
      setStatus(data.message || 'Message sent successfully.');
      form.reset();
    } catch {
      setError('Unable to reach the contact service.');
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="section">
      <div className="container">
        <div className="page-header">
          <h1>Contact Us</h1>
          <p>We&apos;d love to hear from you. Get in touch!</p>
        </div>

        <div className="contact-grid fade-in">
          <div className="stack-lg">
            <div className="stat-card">
              <div className="stat-icon" style={{ background: '#6c63ff26', color: 'var(--primary-light)' }}>✉</div>
              <div>
                <h2 style={{ fontSize: '1.05rem' }}>Email</h2>
                <p style={{ fontWeight: 600, marginTop: '2px' }}>support@eshop.com</p>
                <p className="label">We usually reply within 24 hours.</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon" style={{ background: '#43e97b26', color: 'var(--success)' }}>☎</div>
              <div>
                <h2 style={{ fontSize: '1.05rem' }}>Phone</h2>
                <p style={{ fontWeight: 600, marginTop: '2px' }}>+1 (555) 123-4567</p>
                <p className="label">Mon-Fri from 8am to 6pm.</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon" style={{ background: '#f7971e26', color: 'var(--warning)' }}>⌂</div>
              <div>
                <h2 style={{ fontSize: '1.05rem' }}>Office</h2>
                <p style={{ fontWeight: 600, marginTop: '2px' }}>123 Commerce St.</p>
                <p className="label">Los Angeles, CA 90001, USA</p>
              </div>
            </div>
          </div>

          <form className="card stack-lg" style={{ padding: '32px' }} onSubmit={handleSubmit}>
            <h2 style={{ fontSize: '1.35rem' }}>Send a Message</h2>
            <div className="form-group">
              <label className="form-label" htmlFor="contact-name">Your Name</label>
              <input id="contact-name" className="input" name="name" type="text" placeholder="John Doe" maxLength={120} required />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="contact-email">Your Email</label>
              <input id="contact-email" className="input" name="email" type="email" placeholder="john@example.com" maxLength={254} required />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="contact-subject">Subject</label>
              <input id="contact-subject" className="input" name="subject" type="text" placeholder="How can we help?" maxLength={160} required />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="contact-msg">Message</label>
              <textarea id="contact-msg" className="textarea" name="message" rows="5" placeholder="Write your message here..." maxLength={4000} required />
            </div>
            <button className="btn btn-primary btn-lg" style={{ alignSelf: 'flex-start' }} type="submit" disabled={pending}>
              {pending ? 'Sending...' : 'Send Message'}
            </button>
            {status && <p style={{ color: 'var(--success)', fontSize: '.9rem' }} role="status">{status}</p>}
            {error && <p style={{ color: 'var(--error)', fontSize: '.9rem' }} role="alert">{error}</p>}
          </form>
        </div>
      </div>
    </section>
  );
}

export default function PreviewForm({ kind }) {
  const { title, subtitle, action, fields, message, links } = recoveryForms[kind];
  const [notice, setNotice] = useState('');
  const [mismatch, setMismatch] = useState(false);

  function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    if (values.has('confirmation') && values.get('password') !== values.get('confirmation')) {
      setMismatch(true);
      setNotice('Enter the same password in both fields.');
      form.elements.namedItem('confirmation').focus();
      return;
    }
    setMismatch(false);
    setNotice(message);
    form.reset();
  }

  return (
    <section className="auth-page">
      <div className="auth-card fade-up">
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '8px' }}>{title}</h1>
        <p>{subtitle}</p>
        <form className="stack-lg" onSubmit={handleSubmit} onChange={() => {
          setMismatch(false);
          setNotice('');
        }}>
          {fields.map((field) => (
            <div className="form-group" key={field.key}>
              <label className="form-label" htmlFor={`preview-${field.key}`}>{field.label}</label>
              <input
                id={`preview-${field.key}`}
                className="input"
                name={field.key}
                type={field.type || 'text'}
                placeholder={field.placeholder}
                autoComplete={field.autocomplete}
                minLength={field.minLength}
                required
                aria-invalid={mismatch && field.key === 'confirmation'}
                aria-describedby={field.key === 'confirmation' && mismatch ? 'preview-status' : undefined}
              />
            </div>
          ))}
          <button className="btn btn-primary btn-lg" style={{ width: '100%', justifyContent: 'center' }} type="submit">
            {action}
          </button>
          {notice && (
            <p
              style={{ color: mismatch ? 'var(--error)' : 'var(--primary-light)', margin: 0, fontSize: '.9rem' }}
              role="status"
              id="preview-status"
            >
              {notice}
            </p>
          )}
          {links && (
            <div style={{ textAlign: 'center', fontSize: '.9rem' }}>
              {links.map(([to, label]) => <Link key={to} className="text-link" to={to}>{label}</Link>)}
            </div>
          )}
        </form>
      </div>
    </section>
  );
}
