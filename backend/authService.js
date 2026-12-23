import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db, hasFirebase } from './firebase';
import { formatError } from './errors';
import { localLogin, localLogout, localSignup, onLocalAuth } from './localStore';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function mapUser(fbUser) {
  return {
    id: fbUser.uid,
    name: fbUser.displayName || '',
    email: fbUser.email || '',
  };
}

export async function signup(name, email, password, confirm) {
  const cleanEmail = email.trim();
  if (!emailRegex.test(cleanEmail)) throw new Error('Please enter a valid email.');
  if (password.length < 6) throw new Error('Password must be at least 6 characters.');
  if (password !== confirm) throw new Error('Passwords do not match.');

  if (!hasFirebase) {
    return localSignup(name, cleanEmail, password);
  }

  try {
    const cleanName = name.trim();
    const res = await createUserWithEmailAndPassword(auth, cleanEmail, password);

    if (cleanName) {
      await updateProfile(res.user, { displayName: cleanName });
    }

    await setDoc(doc(db, 'users', res.user.uid), {
      name: cleanName,
      email: res.user.email,
      createdAt: serverTimestamp(),
    });

    return {
      id: res.user.uid,
      name: cleanName,
      email: res.user.email || '',
    };
  } catch (err) {
    throw formatError(err);
  }
}

export async function login(email, password) {
  const cleanEmail = email.trim();
  if (!emailRegex.test(cleanEmail)) throw new Error('Please enter a valid email.');
  if (!password) throw new Error('Please enter your password.');

  if (!hasFirebase) {
    return localLogin(cleanEmail, password);
  }

  try {
    const res = await signInWithEmailAndPassword(auth, cleanEmail, password);
    return mapUser(res.user);
  } catch (err) {
    throw formatError(err);
  }
}

export async function logout() {
  if (!hasFirebase) {
    await localLogout();
    return;
  }

  try {
    await signOut(auth);
  } catch (err) {
    throw formatError(err);
  }
}

export function watchAuth(onChange) {
  if (!hasFirebase) {
    return onLocalAuth(onChange);
  }
  return onAuthStateChanged(auth, (fbUser) => {
    onChange(fbUser ? mapUser(fbUser) : null);
  });
}
