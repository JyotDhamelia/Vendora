import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Category, Product, Shop } from '@vendora/shared';
import axiosClient from '../../api/axiosClient';

export interface SearchResultsPayload {
  products?: Product[];
  shops?: Shop[];
  categories?: Category[];
  results?: Array<Product | Shop | Category>;
}

interface SearchState {
  searchQuery: string;
  searchResults: {
    products: Product[];
    shops: Shop[];
    categories: Category[];
  };
  loading: boolean;
  error: string | null;
}

const initialState: SearchState = {
  searchQuery: '',
  searchResults: {
    products: [],
    shops: [],
    categories: []
  },
  loading: false,
  error: null
};

export const performSearch = createAsyncThunk<
  { products: Product[]; shops: Shop[]; categories: Category[] },
  { query: string; type?: string },
  { rejectValue: string }
>('search/performSearch', async ({ query, type = 'all' }, { rejectWithValue }) => {
  try {
    const response = await axiosClient.get<SearchResultsPayload>('/api/search', {
      params: { q: query, ...(type !== 'all' ? { type } : {}) }
    });
    const data = response.data;
    if (type === 'products') {
      return { products: (data.results as Product[]) || [], shops: [], categories: [] };
    }
    if (type === 'shops') {
      return { products: [], shops: (data.results as Shop[]) || [], categories: [] };
    }
    if (type === 'categories') {
      return { products: [], shops: [], categories: (data.results as Category[]) || [] };
    }
    return {
      products: data.products || [],
      shops: data.shops || [],
      categories: data.categories || []
    };
  } catch (err: unknown) {
    const msg =
      (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
      'Search failed';
    return rejectWithValue(msg);
  }
});

const searchSlice = createSlice({
  name: 'search',
  initialState,
  reducers: {
    setSearchQuery(state, action: PayloadAction<string>) {
      state.searchQuery = action.payload;
    },
    clearSearch(state) {
      state.searchQuery = '';
      state.searchResults = { products: [], shops: [], categories: [] };
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(performSearch.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(performSearch.fulfilled, (state, action) => {
        state.loading = false;
        state.searchResults = action.payload;
      })
      .addCase(performSearch.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Search failed';
      });
  }
});

export const { setSearchQuery, clearSearch } = searchSlice.actions;
export default searchSlice.reducer;
