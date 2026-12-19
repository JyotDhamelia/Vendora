import React, { useMemo } from 'react';
import { Container, Grid, Box, Alert, Chip } from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Category, Product } from '@vendora/shared';
import ProductCard from '../components/ProductCard';
import PageHeader, { BreadcrumbItem } from '../components/layout/PageHeader';
import { ProductGridSkeleton } from '../components/common/PageSkeletons';
import axiosClient from '../api/axiosClient';

const Products: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const searchParams = new URLSearchParams(location.search);
  const categoryId = searchParams.get('category');

  const { data: category = null } = useQuery({
    queryKey: ['category', categoryId],
    queryFn: async () => (await axiosClient.get<Category>(`/api/categories/${categoryId}`)).data,
    enabled: Boolean(categoryId),
    staleTime: 10 * 60 * 1000
  });

  const {
    data: rawProducts = [],
    isLoading,
    isError
  } = useQuery({
    queryKey: ['products', categoryId || 'all'],
    queryFn: async () => {
      const endpoint = categoryId ? `/api/products?category=${categoryId}` : '/api/products';
      return (await axiosClient.get<Product[]>(endpoint)).data;
    },
    placeholderData: keepPreviousData,
    staleTime: 2 * 60 * 1000
  });

  const products = useMemo(() => {
    if (!categoryId || !category) return rawProducts;
    const categoryName = category.name.toLowerCase();
    return rawProducts.filter((p) => p.category && p.category.toLowerCase() === categoryName);
  }, [rawProducts, categoryId, category]);

  const handleClearCategory = () => {
    navigate('/products');
  };

  const breadcrumbs: BreadcrumbItem[] = category
    ? [
        { label: 'Home', to: '/' },
        { label: 'Categories', to: '/categories' },
        { label: 'Products', to: '/products' },
        { label: category.name }
      ]
    : [{ label: 'Home', to: '/' }, { label: 'Products' }];

  return (
    <Box sx={{ bgcolor: '#F8FAFC', minHeight: '100vh' }}>
      <PageHeader
        title={category ? `${category.name} Products` : 'All Products'}
        subtitle={
          category
            ? `Explore curated ${category.name.toLowerCase()} products from verified vendors`
            : 'Discover curated products across all categories and independent shops'
        }
        breadcrumbs={breadcrumbs}
        maxWidth="xl"
        action={
          category ? (
            <Chip
              label={`Filter: ${category.name}`}
              color="primary"
              variant="outlined"
              onClick={handleClearCategory}
              onDelete={handleClearCategory}
            />
          ) : undefined
        }
      />

      <Container maxWidth="xl" sx={{ py: 3, px: { xs: 2, sm: 3, md: 4 } }}>
        {isError ? (
          <Alert severity="error">Failed to load products. Please try again later.</Alert>
        ) : isLoading ? (
          <ProductGridSkeleton count={8} />
        ) : products.length === 0 ? (
          <Alert severity="info" sx={{ my: 2 }}>
            {category
              ? `No products found in category "${category.name}". Please check back later or browse other categories.`
              : 'No products found. Please check back later.'}
          </Alert>
        ) : (
          <Grid container spacing={{ xs: 1.5, sm: 2.5 }}>
            {products.map((product) => (
              <Grid item key={product._id} xs={6} sm={4} md={3}>
                <ProductCard product={product} />
              </Grid>
            ))}
          </Grid>
        )}
      </Container>
    </Box>
  );
};

export default Products;
