# Gig Tasks

Task manager built with Expo, React Native Paper, Redux Toolkit, and Firebase.

## Folders

- `frontend/` — Expo app (screens, components, navigation, Redux store, theme)
- `backend/` — Firebase setup, auth/task services, local fallback, and `firestore.rules`

## Run locally

```bash
cd frontend
npm install
npm run web      # browser
npm start        # Expo Go QR code
```

Without `frontend/.env`, the app runs completely free offline using `AsyncStorage` (browser `localStorage` on web). A demo account is preloaded with sample tasks:

- **Email:** `demo@gigtasks.app`
- **Password:** `demo123`

You can also sign up with any new email and password locally.

## Connect Firebase

1. Create a Firebase project and register a Web app.
2. Enable **Authentication > Email/Password**.
3. Create a **Firestore Database**.
4. Copy `frontend/.env.example` to `frontend/.env` and paste your Firebase keys.
5. Publish `backend/firestore.rules` in **Firestore > Rules**.
6. Restart Expo from `frontend/`.
