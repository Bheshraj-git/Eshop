import { useEffect, useState } from 'react';
import {
  fetchCurrentUser,
  loginAccount,
  logoutAccount,
  registerAccount,
  resendVerificationCode,
  verifyEmailCode,
} from './data/authApi.js';

/**
 * Manages the authenticated customer/admin session across page reloads
 * and exposes sign-in, registration, email verification, and sign-out actions.
 */
export default function useAuth() {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState('loading');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    fetchCurrentUser(controller.signal)
      .then((currentUser) => {
        if (controller.signal.aborted) return;
        setUser(currentUser);
        setStatus('ready');
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setStatus('error');
      });

    return () => controller.abort();
  }, []);

  async function signIn(credentials) {
    const signedInUser = await loginAccount(credentials);
    setUser(signedInUser);
    setStatus('ready');
    setNotice(`Signed in as ${signedInUser.name}.`);
    return signedInUser;
  }

  async function register(details) {
    const result = await registerAccount(details);
    if (result?.user) {
      setUser(result.user);
      setStatus('ready');
      setNotice(`Account created. Signed in as ${result.user.name}.`);
    }
    return result;
  }

  async function verifyEmail(details) {
    const verifiedUser = await verifyEmailCode(details);
    setUser(verifiedUser);
    setStatus('ready');
    setNotice(`Email verified. Signed in as ${verifiedUser.name}.`);
    return verifiedUser;
  }

  async function resendCode(email) {
    return resendVerificationCode({ email });
  }

  async function signOut() {
    await logoutAccount();
    setUser(null);
    setStatus('ready');
    setNotice('Signed out.');
  }

  function updateUser(nextUser) {
    setUser(nextUser);
    setNotice('Profile updated.');
  }

  return { user, status, notice, signIn, register, verifyEmail, resendCode, signOut, updateUser };
}
