# Backend (Firebase & Data Layer)

Contains the Firebase setup, auth/task services, local `AsyncStorage` fallback, error mapping, and Firestore security rules.

- `firebase.js` — initializes Firebase only when `EXPO_PUBLIC_FIREBASE_*` keys are set in `frontend/.env`
- `authService.js` — signup, login, logout, and auth listener
- `taskService.js` — task CRUD and real-time subscription
- `localStore.js` — offline/demo fallback using `AsyncStorage`
- `errors.js` — maps Firebase error codes to readable messages
- `firestore.rules` — paste and publish in Firebase Console under Firestore > Rules
