import React, { useState } from 'react';

/**
 * Contact Us page with store contact cards and a persistent message form.
 */
export default function ContactPage() {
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
