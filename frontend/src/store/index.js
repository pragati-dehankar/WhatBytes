import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import taskReducer from './taskSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    tasks: taskReducer,
  },
  // dueDate stays as a Date object in state
  middleware: (getDefaultMiddleware) => getDefaultMiddleware({ serializableCheck: false }),
});
