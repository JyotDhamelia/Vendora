import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Category, Product, Shop } from '@vendora/shared';
import axiosClient from '../../api/axiosClient';

export interface SearchResultsPayload {
  products?: Product[];
  shops?: Shop[];
  categories?: Category[];
  results?: Array<Product | Shop | Category>;
}

export interface AppliedSearchFilters {
  minPrice?: number;
  maxPrice?: number;
  category?: string;
}

interface AISearchResponse {
  products: Product[];
  appliedFilters: AppliedSearchFilters;
  mode: 'ai' | 'keyword';
}

interface SearchState {
  searchQuery: string;
  searchResults: {
    products: Product[];
    shops: Shop[];
    categories: Category[];
  };
  aiEnabled: boolean;
  actualMode: 'ai' | 'keyword';
  appliedFilters: AppliedSearchFilters;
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
  aiEnabled: true,
  actualMode: 'keyword',
  appliedFilters: {},
  loading: false,
  error: null
};

export const performSearch = createAsyncThunk<
  {
    products: Product[];
    shops: Shop[];
    categories: Category[];
    actualMode: 'ai' | 'keyword';
    appliedFilters: AppliedSearchFilters;
  },
  {
    query: string;
    type?: string;
    useAI?: boolean;
    minPrice?: number;
    maxPrice?: number;
    category?: string;
  },
  { rejectValue: string }
>(
  'search/performSearch',
  async (
    { query, type = 'all', useAI = false, minPrice, maxPrice, category },
    { rejectWithValue }
  ) => {
    try {
      if (useAI && (type === 'all' || type === 'products')) {
        const [aiRes, keywordRes] = await Promise.all([
          axiosClient.get<AISearchResponse>('/api/ai/search', {
            params: {
              q: query,
              ...(minPrice !== undefined ? { minPrice } : {}),
              ...(maxPrice !== undefined ? { maxPrice } : {}),
              ...(category ? { category } : {})
            }
          }),
          type === 'all'
            ? axiosClient.get<SearchResultsPayload>('/api/search', { params: { q: query } })
            : Promise.resolve({ data: {} as SearchResultsPayload })
        ]);

        return {
          products: aiRes.data.products || [],
          shops: type === 'all' ? keywordRes.data.shops || [] : [],
          categories: type === 'all' ? keywordRes.data.categories || [] : [],
          actualMode: aiRes.data.mode || 'keyword',
          appliedFilters: aiRes.data.appliedFilters || {}
        };
      }

      const response = await axiosClient.get<SearchResultsPayload>('/api/search', {
        params: { q: query, ...(type !== 'all' ? { type } : {}) }
      });
      const data = response.data;
      if (type === 'products') {
        return {
          products: (data.results as Product[]) || [],
          shops: [],
          categories: [],
          actualMode: 'keyword',
          appliedFilters: {}
        };
      }
      if (type === 'shops') {
        return {
          products: [],
          shops: (data.results as Shop[]) || [],
          categories: [],
          actualMode: 'keyword',
          appliedFilters: {}
        };
      }
      if (type === 'categories') {
        return {
          products: [],
          shops: [],
          categories: (data.results as Category[]) || [],
          actualMode: 'keyword',
          appliedFilters: {}
        };
      }
      return {
        products: data.products || [],
        shops: data.shops || [],
        categories: data.categories || [],
        actualMode: 'keyword',
        appliedFilters: {}
      };
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
        'Search failed';
      return rejectWithValue(msg);
    }
  }
);

const searchSlice = createSlice({
  name: 'search',
  initialState,
  reducers: {
    setSearchQuery(state, action: PayloadAction<string>) {
      state.searchQuery = action.payload;
    },
    setAISearchEnabled(state, action: PayloadAction<boolean>) {
      state.aiEnabled = action.payload;
    },
    clearSearch(state) {
      state.searchQuery = '';
      state.searchResults = { products: [], shops: [], categories: [] };
      state.appliedFilters = {};
      state.actualMode = 'keyword';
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
        state.searchResults = {
          products: action.payload.products,
          shops: action.payload.shops,
          categories: action.payload.categories
        };
        state.actualMode = action.payload.actualMode;
        state.appliedFilters = action.payload.appliedFilters;
      })
      .addCase(performSearch.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Search failed';
      });
  }
});

export const { setSearchQuery, setAISearchEnabled, clearSearch } = searchSlice.actions;
export default searchSlice.reducer;
