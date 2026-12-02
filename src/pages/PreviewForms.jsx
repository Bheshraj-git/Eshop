import React, { useState } from 'react';
import { Link } from 'react-router';

const name = { key: 'name', label: 'Name', autocomplete: 'name' };
const email = { key: 'email', label: 'Email address', type: 'email', autocomplete: 'email' };
const password = { key: 'password', label: 'Password', type: 'password', autocomplete: 'new-password', minLength: 8 };
const confirmation = { ...password, key: 'confirmation', label: 'Confirm password' };

const forms = {
  contact: {
    title: 'Contact', action: 'Preview message', fields: [name, email, { key: 'subject', label: 'Subject' }, { key: 'message', label: 'Message', multiline: true }],
    message: 'Message preview complete. Delivery will be available once the contact service is connected.',
  },
  login: {
    title: 'Sign in', action: 'Preview sign-in', fields: [email, { ...password, minLength: undefined, autocomplete: 'current-password' }],
    message: 'Sign-in preview complete. Account access will be available once authentication is connected.',
    links: [['/forgot-password', 'Forgot password?'], ['/register', 'Create an account']],
  },
  register: {
    title: 'Create an account', action: 'Preview registration', fields: [name, email, password, confirmation],
    message: 'Registration preview complete. Account creation will be available once authentication is connected.',
    links: [['/login', 'Back to sign in']],
  },
  recovery: {
    title: 'Forgot password', action: 'Preview recovery request', fields: [email],
    message: 'Recovery preview complete. Email delivery will be available once the recovery service is connected.',
    links: [['/login', 'Back to sign in']],
  },
  reset: {
    title: 'Reset password', action: 'Preview password reset', fields: [password, confirmation],
    message: 'Password reset preview complete. Updating an account password requires the recovery service.',
    links: [['/login', 'Back to sign in']],
  },
};

export default function PreviewForm({ kind }) {
  const { title, action, fields, message, links } = forms[kind];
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
      <p className="page-description">Frontend preview. Form values stay on this page.</p>
      <form className="route-panel preview-form" onSubmit={handleSubmit} onChange={() => {
        setMismatch(false);
        setNotice('');
      }}>
        {fields.map((field) => (
          <label key={field.key}>
            {field.label}
            {field.multiline ? <textarea name={field.key} rows="5" required /> : (
              <input name={field.key} type={field.type || 'text'} autoComplete={field.autocomplete}
                minLength={field.minLength} required aria-invalid={mismatch && field.key === 'confirmation'}
                aria-describedby={field.key === 'confirmation' && mismatch ? 'preview-status' : undefined} />
            )}
          </label>
        ))}
        <button className="button" type="submit">{action}</button>
        <p className="form-status" role="status" id="preview-status">{notice}</p>
        {links && <div className="card-actions">{links.map(([to, label]) => <Link key={to} className="text-link" to={to}>{label}</Link>)}</div>}
      </form>
    </section>
  );
}
