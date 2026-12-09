function parseUser(payload) {
  const user = payload?.user;
  if (!user || typeof user.id !== 'string' || typeof user.name !== 'string' || typeof user.email !== 'string') {
    throw new Error('Unexpected authentication response.');
  }
  return user;
}

async function readErrorMessage(response, fallback) {
  try {
    const payload = await response.json();
    const message = payload?.error?.message;
    if (typeof message === 'string' && message.trim()) return message;
  } catch {
    // Ignore non-JSON error bodies and fall back to the default message.
  }
  return fallback;
}

async function postJson(path, body, fallbackError) {
  let response;
  try {
    response = await fetch(path, {
      method: 'POST',
      credentials: 'same-origin',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error('Unable to reach the authentication service.');
  }

  if (!response.ok) {
    const error = new Error(await readErrorMessage(response, fallbackError));
    error.status = response.status;
    throw error;
  }

  return response.json();
}

export async function fetchCurrentUser(signal) {
  const response = await fetch('/api/me', {
    signal,
    credentials: 'same-origin',
    headers: { Accept: 'application/json' },
  });

  if (response.status === 401) return null;
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, 'Unable to verify your session.'));
  }
  return parseUser(await response.json());
}

export async function registerAccount({ name, email, password, confirmation }) {
  return postJson(
    '/api/auth/register',
    { name, email, password, confirmation },
    'Unable to create your account.',
  );
}

export async function verifyEmailCode({ email, code }) {
  const payload = await postJson(
    '/api/auth/verify-email',
    { email, code },
    'Unable to verify your email.',
  );
  return parseUser(payload);
}

export async function resendVerificationCode({ email }) {
  return postJson(
    '/api/auth/resend-code',
    { email },
    'Unable to resend verification code.',
  );
}

export async function loginAccount({ email, password }) {
  const payload = await postJson(
    '/api/auth/login',
    { email, password },
    'Unable to sign in.',
  );
  return parseUser(payload);
}

export async function logoutAccount() {
  await postJson('/api/auth/logout', {}, 'Unable to sign out.');
}

export async function requestPasswordReset({ email }) {
  return postJson(
    '/api/auth/forgot-password',
    { email },
    'Unable to request password reset.',
  );
}

export async function resetUserPassword({ email, code, password, confirmation }) {
  return postJson(
    '/api/auth/reset-password',
    { email, code, password, confirmation },
    'Unable to reset password.',
  );
}
