import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';

export const fetchWishlist = createAsyncThunk('wishlist/fetch', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/wishlist');
    return data.products;
  } catch {
    return rejectWithValue([]);
  }
});

export const toggleWishlist = createAsyncThunk('wishlist/toggle', async (productId) => {
  const { data } = await api.post('/wishlist/toggle', { productId });
  return data.products;
});

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState: { products: [] },
  reducers: {
    clearWishlist: (state) => {
      state.products = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWishlist.fulfilled, (state, action) => {
        state.products = action.payload || [];
      })
      .addCase(toggleWishlist.fulfilled, (state, action) => {
        state.products = action.payload || [];
      });
  },
});

export const { clearWishlist } = wishlistSlice.actions;
export default wishlistSlice.reducer;
