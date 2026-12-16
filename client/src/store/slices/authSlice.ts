import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AuthUser } from '@vendora/shared';

interface AuthState {
  user: AuthUser | null;
  loading: boolean;
}

function loadInitialUser(): AuthUser | null {
  try {
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    if (storedUser && token) {
      const parsed = JSON.parse(storedUser) as Omit<AuthUser, 'token'>;
      return { ...parsed, token };
    }
  } catch {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  }
  return null;
}

const initialState: AuthState = {
  user: loadInitialUser(),
  loading: false
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginSuccess(state, action: PayloadAction<AuthUser>) {
      const userData = action.payload;
      if (!userData || !userData.token) return;
      const { token, ...userWithoutToken } = userData;
      localStorage.setItem('user', JSON.stringify(userWithoutToken));
      localStorage.setItem('token', token);
      state.user = userData;
    },
    logout(state) {
      localStorage.removeItem('user');
      localStorage.removeItem('token');
      state.user = null;
    }
  }
});

export const { loginSuccess, logout } = authSlice.actions;
export default authSlice.reducer;
