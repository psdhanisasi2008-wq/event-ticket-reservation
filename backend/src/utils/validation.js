export function normalizeEmail(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

export function validateRegistration({ name, email, password }) {
  const errors = [];
  if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 100) {
    errors.push('Name must be between 2 and 100 characters');
  }
  if (!/^\S+@\S+\.\S+$/.test(normalizeEmail(email))) {
    errors.push('A valid email address is required');
  }
  if (typeof password !== 'string' || password.length < 8 || password.length > 72) {
    errors.push('Password must be between 8 and 72 characters');
  } else if (!/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/\d/.test(password)) {
    errors.push('Password must include uppercase, lowercase, and numeric characters');
  }
  return errors;
}

export function validateLogin({ email, password }) {
  const errors = [];
  if (!/^\S+@\S+\.\S+$/.test(normalizeEmail(email))) {
    errors.push('A valid email address is required');
  }
  if (typeof password !== 'string' || password.length === 0) {
    errors.push('Password is required');
  }
  return errors;
}
