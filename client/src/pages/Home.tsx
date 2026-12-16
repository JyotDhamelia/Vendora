import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Container, Typography, Grid, Box, CircularProgress, Button, styled } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { Category, Product } from '@vendora/shared';
import axiosClient from '../api/axiosClient';
import BannerSlider from '../components/BannerSlider';
import CategoryCard from '../components/CategoryCard';
import ProductCard from '../components/ProductCard';
import { banners } from '../data/banners';

interface CacheEntry<T> {
  data: T | null;
  timestamp: number | null;
  maxAge: number;
}

const apiCache: {
  products: CacheEntry<Product[]>;
  latestProducts: CacheEntry<Product[]>;
  categories: CacheEntry<Category[]>;
} = {
  products: { data: null, timestamp: null, maxAge: 5 * 60 * 1000 },
  latestProducts: { data: null, timestamp: null, maxAge: 2 * 60 * 1000 },
  categories: { data: null, timestamp: null, maxAge: 10 * 60 * 1000 }
};

const SectionTitle = styled(Typography)(({ theme }) => ({
  fontWeight: 600,
  color: theme.palette.text.primary,
  textAlign: 'center',
  marginBottom: theme.spacing(3),
  fontSize: '1.75rem',
  position: 'relative',
  '&::after': {
    content: '""',
    position: 'absolute',
    bottom: '-8px',
    left: '50%',
    transform: 'translateX(-50%)',
    width: '60px',
    height: '2px',
    background: theme.palette.primary.main,
    borderRadius: '2px'
  }
})) as typeof Typography;

const SectionContainer = styled(Box)(({ theme }) => ({
  marginBottom: theme.spacing(5)
}));

const LoadingContainer = styled(Box)({
  display: 'flex',
  justifyContent: 'center',
  padding: 24
});

const Home: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [latestProducts, setLatestProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [latestLoading, setLatestLoading] = useState(true);
  const [categoryLoading, setCategoryLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [latestError, setLatestError] = useState<string | null>(null);
  const [categoryError, setCategoryError] = useState<string | null>(null);

  const getFromCache = useCallback(
    <T,>(cacheKey: 'products' | 'latestProducts' | 'categories'): T | null => {
      const now = Date.now();
      const cache = apiCache[cacheKey];
      if (cache.data && cache.timestamp && now - cache.timestamp < cache.maxAge) {
        return cache.data as unknown as T;
      }
      return null;
    },
    []
  );

  const updateCache = useCallback(
    (cacheKey: 'products' | 'latestProducts' | 'categories', data: Product[] | Category[]) => {
      apiCache[cacheKey].data = data as never;
      apiCache[cacheKey].timestamp = Date.now();
    },
    []
  );

  const fetchCategories = useCallback(async () => {
    const cached = getFromCache<Category[]>('categories');
    if (cached) {
      setCategories(cached);
      setCategoryLoading(false);
      return;
    }
    try {
      setCategoryLoading(true);
      const response = await axiosClient.get<Category[]>('/api/categories');
      updateCache('categories', response.data);
      setCategories(response.data);
    } catch (err: unknown) {
      setCategoryError(err instanceof Error ? err.message : 'Failed to load categories');
    } finally {
      setCategoryLoading(false);
    }
  }, [getFromCache, updateCache]);

  const fetchProducts = useCallback(async () => {
    const cached = getFromCache<Product[]>('products');
    if (cached) {
      setProducts(cached);
      setLoading(false);
      return;
    }
    try {
      const response = await axiosClient.get<Product[]>('/api/products');
      updateCache('products', response.data);
      setProducts(response.data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load products');
    } finally {
      setLoading(false);
    }
  }, [getFromCache, updateCache]);

  const fetchLatestProducts = useCallback(async () => {
    const cached = getFromCache<Product[]>('latestProducts');
    if (cached) {
      setLatestProducts(cached);
      setLatestLoading(false);
      return;
    }
    try {
      setLatestLoading(true);
      const response = await axiosClient.get<Product[]>('/api/products/latest/products?limit=6');
      updateCache('latestProducts', response.data);
      setLatestProducts(response.data);
    } catch (err: unknown) {
      setLatestError(err instanceof Error ? err.message : 'Failed to load latest products');
    } finally {
      setLatestLoading(false);
    }
  }, [getFromCache, updateCache]);

  useEffect(() => {
    fetchProducts();
    fetchLatestProducts();
    fetchCategories();
  }, [fetchProducts, fetchLatestProducts, fetchCategories]);

  const featuredProducts = useMemo(() => (products.length ? products.slice(0, 8) : []), [products]);
  const featuredCategories = useMemo(
    () => (categories.length ? categories.slice(0, 4) : []),
    [categories]
  );

  const renderProductGrid = (
    productList: Product[],
    isLoading: boolean,
    errorMsg: string | null
  ) => {
    if (isLoading) {
      return (
        <LoadingContainer>
          <CircularProgress size={30} />
        </LoadingContainer>
      );
    }

    if (errorMsg) {
      return (
        <Typography color="error" align="center" variant="body2">
          {errorMsg}
        </Typography>
      );
    }

    if (!productList.length) {
      return (
        <Typography align="center" color="text.secondary" variant="body2">
          No products available
        </Typography>
      );
    }

    return (
      <Grid container spacing={2}>
        {productList.map((product) => (
          <Grid item xs={6} sm={4} md={3} key={product._id}>
            <ProductCard product={product} />
          </Grid>
        ))}
      </Grid>
    );
  };

  const renderCategoryGrid = () => {
    if (categoryLoading) {
      return (
        <LoadingContainer>
          <CircularProgress size={30} />
        </LoadingContainer>
      );
    }

    if (categoryError) {
      return (
        <Typography color="error" align="center" variant="body2">
          {categoryError}
        </Typography>
      );
    }

    if (!featuredCategories.length) {
      return (
        <Typography align="center" color="text.secondary" variant="body2">
          No categories available
        </Typography>
      );
    }

    return (
      <Grid container spacing={2}>
        {featuredCategories.map((category) => (
          <Grid item xs={6} sm={4} md={3} key={category._id}>
            <CategoryCard category={category} />
          </Grid>
        ))}
      </Grid>
    );
  };

  return (
    <Box sx={{ pb: 5 }}>
      <Box id="deals">
        <BannerSlider banners={banners} />
      </Box>

      <Container maxWidth="xl" sx={{ px: { xs: 1.5, sm: 3, md: 4 } }}>
        <SectionContainer id="categories">
          <SectionTitle variant="h2">Shop by Category</SectionTitle>
          {renderCategoryGrid()}
          {categories.length > 0 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
              <Button variant="outlined" component={RouterLink} to="/categories" size="small">
                View All Categories
              </Button>
            </Box>
          )}
        </SectionContainer>

        <SectionContainer id="latest-products">
          <SectionTitle variant="h2">New Arrivals</SectionTitle>
          {renderProductGrid(latestProducts, latestLoading, latestError)}
          {latestProducts.length > 0 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
              <Button variant="outlined" component={RouterLink} to="/products" size="small">
                View All Products
              </Button>
            </Box>
          )}
        </SectionContainer>

        <SectionContainer id="featured-products">
          <SectionTitle variant="h2">Featured Products</SectionTitle>
          {renderProductGrid(featuredProducts, loading, error)}
        </SectionContainer>
      </Container>
    </Box>
  );
};

export default Home;
