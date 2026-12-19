import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';

export const fetchCart = createAsyncThunk('cart/fetchCart', async () => {
  const { data } = await api.get('/cart');
  return data.cart;
});

export const addToCart = createAsyncThunk(
  'cart/addToCart',
  async ({ productId, variantId = null, quantity = 1 }, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/cart/add', { productId, variantId, quantity });
      return data.cart;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Could not add to cart');
    }
  }
);

export const updateCartQty = createAsyncThunk(
  'cart/updateCartQty',
  async ({ itemId, quantity }, { rejectWithValue }) => {
    try {
      const { data } = await api.put('/cart/update', { itemId, quantity });
      return data.cart;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Could not update cart');
    }
  }
);

export const removeCartItem = createAsyncThunk('cart/removeCartItem', async (itemId) => {
  const { data } = await api.delete(`/cart/remove/${itemId}`);
  return data.cart;
});

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: [],
    isOpen: false,
    error: null,
  },
  reducers: {
    setCartOpen: (state, action) => {
      state.isOpen = action.payload;
    },
    clearCartLocal: (state) => {
      state.items = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCart.fulfilled, (state, action) => {
        state.items = action.payload?.items || [];
      })
      .addCase(addToCart.fulfilled, (state, action) => {
        state.items = action.payload?.items || [];
        state.isOpen = true;
        state.error = null;
      })
      .addCase(addToCart.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(updateCartQty.fulfilled, (state, action) => {
        state.items = action.payload?.items || [];
        state.error = null;
      })
      .addCase(removeCartItem.fulfilled, (state, action) => {
        state.items = action.payload?.items || [];
      });
  },
});

export const { setCartOpen, clearCartLocal } = cartSlice.actions;
export default cartSlice.reducer;
