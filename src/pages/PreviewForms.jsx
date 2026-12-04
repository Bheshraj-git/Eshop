import React, { useState } from 'react';
import { Link } from 'react-router';

const password = { key: 'password', label: 'Password', type: 'password', autocomplete: 'new-password', minLength: 8 };
const confirmation = { ...password, key: 'confirmation', label: 'Confirm password' };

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
    <section className="route-page">
      <h1>Contact Us</h1>
      <p className="page-description">We&apos;d love to hear from you. Get in touch!</p>
      <div className="contact-layout">
        <div className="contact-cards">
          <div className="route-panel">
            <h2>Email</h2>
            <p>support@eshop.com</p>
            <p className="page-description">We usually reply within 24 hours.</p>
          </div>
          <div className="route-panel">
            <h2>Phone</h2>
            <p>+1 (555) 123-4567</p>
            <p className="page-description">Mon-Fri from 8am to 6pm.</p>
          </div>
          <div className="route-panel">
            <h2>Office</h2>
            <p>123 Commerce St.</p>
            <p className="page-description">Los Angeles, CA 90001, USA</p>
          </div>
        </div>
        <form className="route-panel preview-form" onSubmit={handleSubmit}>
          <h2>Send a Message</h2>
          <label>Your Name<input name="name" type="text" placeholder="John Doe" maxLength={120} required /></label>
          <label>Your Email<input name="email" type="email" placeholder="john@example.com" maxLength={254} required /></label>
          <label>Subject<input name="subject" type="text" placeholder="How can we help?" maxLength={160} required /></label>
          <label>Message<textarea name="message" rows="5" placeholder="Write your message here..." maxLength={4000} required /></label>
          <button className="button button-gradient" type="submit" disabled={pending}>
            {pending ? 'Sending...' : 'Send Message'}
          </button>
          {status && <p className="form-status" role="status">{status}</p>}
          {error && <p className="form-status" role="alert">{error}</p>}
        </form>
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
    <section className="route-page form-page">
      <h1>{title}</h1>
      <p className="page-description">{subtitle}</p>
      <form className="route-panel preview-form" onSubmit={handleSubmit} onChange={() => {
        setMismatch(false);
        setNotice('');
      }}>
        {fields.map((field) => (
          <label key={field.key}>
            {field.label}
            <input
              name={field.key}
              type={field.type || 'text'}
              placeholder={field.placeholder}
              autoComplete={field.autocomplete}
              minLength={field.minLength}
              required
              aria-invalid={mismatch && field.key === 'confirmation'}
              aria-describedby={field.key === 'confirmation' && mismatch ? 'preview-status' : undefined}
            />
          </label>
        ))}
        <button className="button button-gradient" type="submit">{action}</button>
        <p className="form-status" role="status" id="preview-status">{notice}</p>
        {links && <div className="card-actions">{links.map(([to, label]) => <Link key={to} className="text-link" to={to}>{label}</Link>)}</div>}
      </form>
    </section>
  );
}
