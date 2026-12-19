import React, { useMemo } from 'react';
import { Container, Typography, Grid, Box, Button, styled } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Category, Product } from '@vendora/shared';
import axiosClient from '../api/axiosClient';
import BannerSlider from '../components/BannerSlider';
import CategoryCard from '../components/CategoryCard';
import ProductCard from '../components/ProductCard';
import { CategoryGridSkeleton, ProductGridSkeleton } from '../components/common/PageSkeletons';
import { banners } from '../data/banners';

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

const Home: React.FC = () => {
  const {
    data: categories = [],
    isLoading: categoryLoading,
    error: categoryErr
  } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => (await axiosClient.get<Category[]>('/api/categories')).data,
    staleTime: 10 * 60 * 1000
  });

  const {
    data: products = [],
    isLoading: loading,
    error: productsErr
  } = useQuery({
    queryKey: ['products', 'all'],
    queryFn: async () => (await axiosClient.get<Product[]>('/api/products')).data,
    staleTime: 5 * 60 * 1000
  });

  const {
    data: latestProducts = [],
    isLoading: latestLoading,
    error: latestErr
  } = useQuery({
    queryKey: ['products', 'latest', 6],
    queryFn: async () =>
      (await axiosClient.get<Product[]>('/api/products/latest/products?limit=6')).data,
    staleTime: 2 * 60 * 1000
  });

  const featuredProducts = useMemo(() => products.slice(0, 8), [products]);
  const featuredCategories = useMemo(() => categories.slice(0, 4), [categories]);

  const renderProductGrid = (
    productList: Product[],
    isLoading: boolean,
    err: Error | null,
    skeletonCount = 8
  ) => {
    if (isLoading) {
      return <ProductGridSkeleton count={skeletonCount} />;
    }

    if (err) {
      return (
        <Typography color="error" align="center" variant="body2">
          {err.message || 'Failed to load products'}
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
      <Grid container spacing={{ xs: 1.5, sm: 2 }}>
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
      return <CategoryGridSkeleton count={4} />;
    }

    if (categoryErr) {
      return (
        <Typography color="error" align="center" variant="body2">
          {categoryErr instanceof Error ? categoryErr.message : 'Failed to load categories'}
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
      <Grid container spacing={{ xs: 1.5, sm: 2 }}>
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
          {renderProductGrid(latestProducts, latestLoading, latestErr as Error | null, 4)}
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
          {renderProductGrid(featuredProducts, loading, productsErr as Error | null, 8)}
        </SectionContainer>
      </Container>
    </Box>
  );
};

export default Home;
