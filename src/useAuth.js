import { useEffect, useState } from 'react';
import { fetchCurrentUser, loginAccount, logoutAccount, registerAccount } from './data/authApi.js';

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
    const createdUser = await registerAccount(details);
    setUser(createdUser);
    setStatus('ready');
    setNotice(`Account created. Signed in as ${createdUser.name}.`);
    return createdUser;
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

  return { user, status, notice, signIn, register, signOut, updateUser };
}
