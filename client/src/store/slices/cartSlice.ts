import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Cart } from '@vendora/shared';
import axiosClient from '../../api/axiosClient';
import { logout } from './authSlice';

interface NotificationState {
  open: boolean;
  message: string;
  severity: 'success' | 'error' | 'info' | 'warning';
}

interface CartState {
  cart: Cart | null;
  loading: boolean;
  notification: NotificationState;
}

const initialState: CartState = {
  cart: null,
  loading: false,
  notification: {
    open: false,
    message: '',
    severity: 'success'
  }
};

export const fetchCart = createAsyncThunk<Cart | null>(
  'cart/fetchCart',
  async (_, { getState }) => {
    const state = getState() as { auth: { user: { token?: string } | null } };
    if (!state.auth.user) return null;
    const response = await axiosClient.get<Cart>('/api/cart');
    return response.data;
  }
);

export const addToCart = createAsyncThunk<
  Cart,
  { productId: string; quantity?: number },
  { rejectValue: string }
>('cart/addToCart', async ({ productId, quantity = 1 }, { rejectWithValue }) => {
  try {
    const response = await axiosClient.post<Cart>('/api/cart/add', { productId, quantity });
    return response.data;
  } catch (err: unknown) {
    const msg =
      (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
      'Error adding to cart';
    return rejectWithValue(msg);
  }
});

export const updateQuantity = createAsyncThunk<
  Cart,
  { productId: string; quantity: number },
  { rejectValue: string }
>('cart/updateQuantity', async ({ productId, quantity }, { rejectWithValue }) => {
  try {
    const response = await axiosClient.put<Cart>(`/api/cart/update/${productId}`, { quantity });
    return response.data;
  } catch (err: unknown) {
    const msg =
      (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
      'Error updating quantity';
    return rejectWithValue(msg);
  }
});

export const removeItem = createAsyncThunk<Cart, string, { rejectValue: string }>(
  'cart/removeItem',
  async (productId, { rejectWithValue }) => {
    try {
      const response = await axiosClient.delete<Cart>(`/api/cart/remove/${productId}`);
      return response.data;
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Error removing item';
      return rejectWithValue(msg);
    }
  }
);

export const emptyCart = createAsyncThunk<Cart, void, { rejectValue: string }>(
  'cart/emptyCart',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosClient.delete<Cart>('/api/cart/empty');
      return response.data;
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Error emptying cart';
      return rejectWithValue(msg);
    }
  }
);

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    closeCartNotification(state) {
      state.notification.open = false;
    },
    showCartNotification(
      state,
      action: PayloadAction<{
        message: string;
        severity?: 'success' | 'error' | 'info' | 'warning';
      }>
    ) {
      state.notification = {
        open: true,
        message: action.payload.message,
        severity: action.payload.severity || 'success'
      };
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(logout, (state) => {
        state.cart = null;
      })
      .addCase(fetchCart.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCart.fulfilled, (state, action) => {
        state.loading = false;
        state.cart = action.payload;
      })
      .addCase(fetchCart.rejected, (state) => {
        state.loading = false;
      })
      .addCase(addToCart.fulfilled, (state, action) => {
        state.cart = action.payload;
        state.notification = {
          open: true,
          message: 'Item added to cart successfully',
          severity: 'success'
        };
      })
      .addCase(addToCart.rejected, (state, action) => {
        state.notification = {
          open: true,
          message: action.payload || 'Error adding to cart',
          severity: 'error'
        };
      })
      .addCase(updateQuantity.fulfilled, (state, action) => {
        state.cart = action.payload;
      })
      .addCase(updateQuantity.rejected, (state, action) => {
        state.notification = {
          open: true,
          message: action.payload || 'Error updating quantity',
          severity: 'error'
        };
      })
      .addCase(removeItem.fulfilled, (state, action) => {
        state.cart = action.payload;
        state.notification = {
          open: true,
          message: 'Item removed from cart',
          severity: 'success'
        };
      })
      .addCase(removeItem.rejected, (state, action) => {
        state.notification = {
          open: true,
          message: action.payload || 'Error removing item',
          severity: 'error'
        };
      })
      .addCase(emptyCart.fulfilled, (state, action) => {
        state.cart = action.payload;
        state.notification = {
          open: true,
          message: 'Cart emptied successfully',
          severity: 'success'
        };
      })
      .addCase(emptyCart.rejected, (state, action) => {
        state.notification = {
          open: true,
          message: action.payload || 'Error emptying cart',
          severity: 'error'
        };
      });
  }
});

export const { closeCartNotification, showCartNotification } = cartSlice.actions;
export default cartSlice.reducer;
