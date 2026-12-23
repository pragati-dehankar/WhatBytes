const errorMap = {
  'auth/invalid-credential': 'Wrong email or password.',
  'auth/invalid-email': 'Please enter a valid email.',
  'auth/email-already-in-use': 'Email is already registered.',
  'auth/weak-password': 'Password should be at least 6 characters.',
  'auth/too-many-requests': 'Too many tries. Wait a bit and try again.',
  'auth/network-request-failed': 'Check your internet connection.',
  'permission-denied': "You don't have permission for that.",
};

export function formatError(err) {
  if (err?.code && errorMap[err.code]) {
    return new Error(errorMap[err.code]);
  }
  if (err?.message) {
    return new Error(err.message);
  }
  return new Error('Something went wrong.');
}
