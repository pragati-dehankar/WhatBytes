import { createAsyncThunk, createSlice, isRejected } from '@reduxjs/toolkit';
import { addTask, deleteTask, editTask, toggleTaskStatus } from '../../../backend/taskService';

const defaultFilter = { priority: 'all', status: 'all' };

const initialState = {
  items: [],
  filter: defaultFilter,
  loading: false,
  error: '',
};

export const saveTask = createAsyncThunk('tasks/save', async ({ id, data }, { getState }) => {
  const uid = getState().auth.user?.id;
  if (!uid) throw new Error('Sign in first.');
  if (id) {
    await editTask(uid, id, data);
  } else {
    await addTask(uid, data);
  }
});

export const toggleTask = createAsyncThunk('tasks/toggle', async (task, { getState }) => {
  const uid = getState().auth.user?.id;
  if (!uid) throw new Error('Sign in first.');
  await toggleTaskStatus(uid, task.id, !task.isCompleted);
});

export const removeTask = createAsyncThunk('tasks/remove', async (taskId, { getState }) => {
  const uid = getState().auth.user?.id;
  if (!uid) throw new Error('Sign in first.');
  await deleteTask(uid, taskId);
});

const taskSlice = createSlice({
  name: 'tasks',
  initialState,
  reducers: {
    setTasks(state, action) {
      state.items = action.payload;
      state.loading = false;
      state.error = '';
    },
    setLoading(state, action) {
      state.loading = action.payload;
    },
    setError(state, action) {
      state.loading = false;
      state.error = action.payload;
    },
    setFilter(state, action) {
      state.filter = { ...state.filter, ...action.payload };
    },
    resetFilters(state) {
      state.filter = defaultFilter;
    },
    clearTasks() {
      return initialState;
    },
    clearError(state) {
      state.error = '';
    },
  },
  extraReducers: (builder) => {
    builder.addMatcher(isRejected(saveTask, toggleTask, removeTask), (state, action) => {
      state.error = action.error?.message || 'Could not update tasks.';
    });
  },
});

export const { setTasks, setLoading, setError, setFilter, resetFilters, clearTasks, clearError } =
  taskSlice.actions;

export default taskSlice.reducer;
